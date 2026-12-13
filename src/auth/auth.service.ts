import { publicUser } from '../user/public-user';
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import { UserService } from '../user/user.service';
import { RoleService } from '../role/role.service';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { User } from '../user/user.entity';
import { RefreshToken } from './refresh_token/refresh-token.entity';
import { PasswordResetToken } from './password_reset_token/password-reset-token.entity';
import { ForgotPasswordDto } from './dtos/forgot-password.dto';
import { ResetPasswordDto } from './dtos/reset-password.dto';
import { EmailVerificationToken } from './verification_token/email_verification_tokens.entity';
import { MailService } from '../mail/mailer.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly roleService: RoleService,
    private readonly jwtService: JwtService,

    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,

    @InjectRepository(PasswordResetToken)
    private readonly passwordResetTokenRepository: Repository<PasswordResetToken>,

    @InjectRepository(EmailVerificationToken)
    private readonly emailVerificationTokenRepository: Repository<EmailVerificationToken>,

    private readonly mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    if (!dto.acceptedTerms) {
      throw new BadRequestException({ code: 'NO_TERMS_AND_CONDITIONS' });
    }

    if (dto.password !== dto.repeatPassword) {
      throw new BadRequestException({ code: 'PASSWORD_NOT_EQUAL' });
    }

    const existingUsername = await this.userService.findByUsername(
      dto.username,
    );

    if (existingUsername) {
      throw new BadRequestException({ code: 'NICKNAME_ALREADY_EXISTS' });
    }

    const existingEmail = await this.userService.findByEmail(dto.email);

    if (existingEmail) {
      throw new BadRequestException({ code: 'EMAIL_ALREADY_REGISTERED' });
    }

    const participantRole = await this.roleService.findOrCreate('participant');

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    const user = await this.userService.create({
      name: dto.name.trim(),
      surname: dto.surname.trim(),
      username: dto.username.trim(),
      email: dto.email.trim().toLowerCase(),
      password: hashedPassword,
      roles: [participantRole],
      isEmailVerified: false,
      isActive: true,
    });

    const token = randomBytes(32).toString('hex');

    const verificationToken = this.emailVerificationTokenRepository.create({
      token,
      user,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    await this.emailVerificationTokenRepository.save(verificationToken);

    await this.mailService.sendVerificationEmail(user.email, token);

    return {
      message: 'REGISTER_SUCCESS_VERIFY_EMAIL',
    };
  }

  async login(dto: LoginDto) {
    const user = await this.userService.findByUsername(dto.username);

    if (!user) {
      throw new UnauthorizedException({ code: 'NO_VALID_PASSWORD' });
    }

    if (!user.isEmailVerified) {
      throw new UnauthorizedException({ code: 'EMAIL_NOT_VERIFIED' });
    }

    if (!user.isActive) throw new UnauthorizedException();
    if (user.mustChangePassword) {
      throw new UnauthorizedException({ code: 'MUST_CHANGE_PASSWORD' });
    }

    if (!user.isActive) {
      throw new UnauthorizedException({ code: 'USER_DISABLED' });
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedException({ code: 'NO_VALID_PASSWORD' });
    }

    return this.buildAuthResponse(user, Boolean(dto.rememberMe));
  }

  async refresh(refreshToken: string) {
    const tokenHash = this.hashRefreshToken(refreshToken);

    const storedToken = await this.refreshTokenRepository.findOne({
      where: { tokenHash },
      relations: ['user', 'user.roles'],
    });

    if (!storedToken) {
      throw new UnauthorizedException({ code: 'NO_VALID_REFRESH_TOKEN' });
    }

    if (storedToken.revokedAt) {
      throw new UnauthorizedException({ code: 'REVOCATED_REFRESH_TOKEN' });
    }

    if (storedToken.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException({ code: 'EXPIRATED_REFRESH_TOKEN' });
    }

    const user = storedToken.user;

    if (!user.isActive) throw new UnauthorizedException();
    if (user.mustChangePassword) {
      throw new UnauthorizedException({ code: 'MUST_CHANGE_PASSWORD' });
    }

    const accessToken = this.generateAccessToken(user);

    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }

  async logout(refreshToken: string) {
    const tokenHash = this.hashRefreshToken(refreshToken);

    const storedToken = await this.refreshTokenRepository.findOne({
      where: { tokenHash },
    });

    if (storedToken && !storedToken.revokedAt) {
      storedToken.revokedAt = new Date();
      await this.refreshTokenRepository.save(storedToken);
    }

    return {
      message: 'Sesión cerrada correctamente',
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userService.findByEmail(
      dto.email.trim().toLowerCase(),
    );

    if (!user) {
      return { message: 'OK' };
    }

    const token = randomBytes(64).toString('hex');
    const tokenHash = this.hashRefreshToken(token);

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 30);

    const resetToken = this.passwordResetTokenRepository.create({
      user,
      tokenHash,
      expiresAt,
      usedAt: null,
    });

    await this.passwordResetTokenRepository.save(resetToken);

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

    await this.mailService.sendPasswordResetEmail(user.email, resetUrl);

    return { message: 'OK' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    if (dto.password !== dto.repeatPassword) {
      throw new BadRequestException({ code: 'PASSWORD_NOT_EQUAL' });
    }

    const tokenHash = this.hashRefreshToken(dto.token);

    const storedToken = await this.passwordResetTokenRepository.findOne({
      where: { tokenHash },
      relations: ['user'],
    });

    if (!storedToken) {
      throw new BadRequestException({ code: 'INVALID_RESET_TOKEN' });
    }

    if (storedToken.usedAt) {
      throw new BadRequestException({ code: 'USED_RESET_TOKEN' });
    }

    if (storedToken.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException({ code: 'EXPIRATED_RESET_TOKEN' });
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    storedToken.user.password = hashedPassword;
    storedToken.user.mustChangePassword = false;
    storedToken.usedAt = new Date();

    await this.userService.save(storedToken.user);
    await this.passwordResetTokenRepository.save(storedToken);

    return { message: 'PASSWORD_UPDATED' };
  }

  async verifyEmail(token: string) {
    const verificationToken =
      await this.emailVerificationTokenRepository.findOne({
        where: { token },
        relations: ['user'],
      });

    if (!verificationToken) {
      throw new BadRequestException({ code: 'INVALID_VERIFICATION_TOKEN' });
    }

    if (verificationToken.expiresAt < new Date()) {
      throw new BadRequestException({ code: 'VERIFICATION_TOKEN_EXPIRED' });
    }

    if (verificationToken.used && verificationToken.user.isEmailVerified) {
      return { message: 'EMAIL_ALREADY_VERIFIED' };
    }

    verificationToken.user.isEmailVerified = true;
    verificationToken.used = true;

    await this.emailVerificationTokenRepository.manager.transaction(
      async (manager) => {
        await manager.save(verificationToken.user);
        await manager.save(verificationToken);
      },
    );

    return { message: 'EMAIL_VERIFIED' };
  }

  private async buildAuthResponse(user: User, rememberMe: boolean) {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user, rememberMe);

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  private generateAccessToken(user: User) {
    const roles = user.roles?.map((role) => role.name) ?? [];

    const payload = {
      sub: user.id,
      username: user.username,
      roles,
    };

    return this.jwtService.sign(payload, {
      expiresIn: '15m',
    });
  }

  private async generateRefreshToken(user: User, rememberMe: boolean) {
    const refreshToken = randomBytes(64).toString('hex');
    const tokenHash = this.hashRefreshToken(refreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 14 : 1));

    const storedToken = this.refreshTokenRepository.create({
      user,
      tokenHash,
      expiresAt,
      revokedAt: null,
    });

    await this.refreshTokenRepository.save(storedToken);

    return refreshToken;
  }

  private hashRefreshToken(refreshToken: string) {
    return createHash('sha256').update(refreshToken).digest('hex');
  }

  private sanitizeUser(user: User) {
    const safeUser = publicUser(user);
    return safeUser;
  }
}

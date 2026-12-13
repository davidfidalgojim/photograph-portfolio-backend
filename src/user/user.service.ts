import { publicUser } from './public-user';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { User } from './user.entity';
import { createHash, randomBytes } from 'crypto';
import { PasswordResetToken } from '../auth/password_reset_token/password-reset-token.entity';
import { MailService } from '../mail/mailer.service';
import { CreateUserByStaffDto } from './dtos/create-user-by-staff.dto';
import {RoleService} from '../role/role.service'
import * as bcrypt from 'bcrypt';
import { UpdateUserProfileDto } from './dtos/update-user-profile.dto';
import { CompleteUpmProfileDto } from './dtos/complete-upm-profile.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(PasswordResetToken)
    private readonly passwordResetTokenRepository: Repository<PasswordResetToken>,

    private readonly mailService: MailService,

    private readonly roleService: RoleService,
  ) {}

  async findById(id: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { username },
      relations: ['roles'],
    });
  }

  async findByUsernameOrEmail(identifier: string): Promise<User | null> {
    const value = identifier.trim().toLowerCase();

    return this.userRepository.findOne({
      where: [{ username: identifier.trim() }, { email: value }],
      relations: ['roles'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email: email.trim().toLowerCase() },
      relations: ['roles'],
    });
  }

  async findByUpmId(upmId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { upmId },
      relations: ['roles'],
    });
  }

  async linkUpmAccount(
    userId: string,
    data: {
      upmId: string;
      upmEmail?: string;
    },
  ) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException('USER_NOT_FOUND_LINKING');
    }

    const existingUpmUser = await this.findByUpmId(data.upmId);

    if (existingUpmUser && existingUpmUser.id !== user.id) {
      throw new BadRequestException({ code: 'UPM_ACCOUNT_ALREADY_LINKED' });
    }

    user.isUpmLinked = true;
    user.upmId = data.upmId;
    user.upmEmail = data.upmEmail?.trim().toLowerCase() ?? null;
    user.isProfileCompleted = true;

    const savedUser = await this.userRepository.save(user);

    const safeUser = publicUser(savedUser);

    return {
      message: 'LINKED_ACCOUNT_CORRECTLY',
      user: safeUser,
    };
  }

  async createFromUpm(data: {
    upmId: string;
    upmEmail: string;
    name?: string;
    surname?: string;
    preferredUsername?: string;
  }) {
    const upmEmail = data.upmEmail.trim().toLowerCase();

    const existingUpmUser = await this.findByUpmId(data.upmId);

    if (existingUpmUser) {
      return existingUpmUser;
    }

    const existingEmailUser = await this.findByEmail(upmEmail);

    if (existingEmailUser && !existingEmailUser.isUpmLinked) {
      throw new BadRequestException({
        code: 'EMAIL_ALREADY_REGISTERED_LINK_REQUIRED',
      });
    }

    if (existingEmailUser?.isUpmLinked) {
      if (existingEmailUser.upmId && existingEmailUser.upmId !== data.upmId) {
        throw new BadRequestException({
          code: 'UPM_EMAIL_ALREADY_LINKED_TO_DIFFERENT_ACCOUNT',
        });
      }

      if (!existingEmailUser.upmId) {
        await this.linkUpmAccount(existingEmailUser.id, {
          upmId: data.upmId,
          upmEmail,
        });

        const linkedUser = await this.findByUpmId(data.upmId);

        if (linkedUser) {
          return linkedUser;
        }
      }

      return existingEmailUser;
    }

    const role = await this.roleService.findOrCreate('participant');

    const randomPassword = randomBytes(32).toString('hex');
    const hashedPassword = await bcrypt.hash(randomPassword, 12);

    const baseUsername =
      data.preferredUsername?.trim() ||
      upmEmail.split('@')[0] ||
      `upm_${Date.now()}`;

    const username = await this.generateAvailableUsername(baseUsername);

    const user = this.userRepository.create({
      name: data.name?.trim() || 'Usuario',
      surname: data.surname?.trim() || 'UPM',
      username,
      email: upmEmail,
      password: hashedPassword,
      roles: [role],

      isUpmLinked: true,
      upmId: data.upmId,
      upmEmail,

      isEmailVerified: true,
      isActive: true,
      mustChangePassword: false,
      isProfileCompleted: false,
    });

    return this.userRepository.save(user);
  }

  async completeUpmProfile(id: string, dto: CompleteUpmProfileDto) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!user.isUpmLinked) {
      throw new BadRequestException({ code: 'USER_IS_NOT_UPM_LINKED' });
    }

    const name = dto.name.trim();
    const surname = dto.surname.trim();
    const username = dto.username.trim();
    const email = dto.email.trim().toLowerCase();
    const upmEmail = dto.upmEmail.trim().toLowerCase();

    if (this.isUpmEmail(email)) {
      throw new BadRequestException({ code: 'EMAIL_CANNOT_BE_UPM' });
    }

    if (!this.isUpmEmail(upmEmail)) {
      throw new BadRequestException({ code: 'UPM_EMAIL_INVALID' });
    }

    const existingUsername = await this.findByUsername(username);

    if (existingUsername && existingUsername.id !== user.id) {
      throw new BadRequestException({ code: 'NICKNAME_ALREADY_EXISTS' });
    }

    const existingEmail = await this.findByEmail(email);

    if (existingEmail && existingEmail.id !== user.id) {
      throw new BadRequestException({ code: 'EMAIL_ALREADY_REGISTERED' });
    }

    const existingUpmEmail = await this.userRepository.findOne({
      where: { upmEmail },
    });

    if (existingUpmEmail && existingUpmEmail.id !== user.id) {
      throw new BadRequestException({ code: 'UPM_EMAIL_ALREADY_REGISTERED' });
    }

    user.name = name;
    user.surname = surname;
    user.username = username;
    user.email = email;
    user.upmEmail = upmEmail;
    user.isProfileCompleted = true;

    const savedUser = await this.userRepository.save(user);

    const safeUser = publicUser(savedUser);

    return {
      message: 'Perfil completado correctamente',
      user: safeUser,
    };
  }

  private isUpmEmail(email: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    const domain = normalizedEmail.split('@')[1];

    if (!domain) {
      return false;
    }

    return (
      domain === 'upm' ||
      domain.startsWith('upm.') ||
      domain === 'alumnos.upm' ||
      domain.startsWith('alumnos.upm.')
    );
  }

  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepository.create(data);
    return await this.userRepository.save(user);
  }

  async updateUserRoles(userId: string, roleIds: string[]) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    user.roles = await this.roleService.findByIds(roleIds);

    const savedUser = await this.userRepository.save(user);

    const safeUser = publicUser(savedUser);

    return {
      message: 'Roles actualizados correctamente',
      user: safeUser,
    };
  }

  async save(user: User): Promise<User> {
    return this.userRepository.save(user);
  }

  async findAllPaginated(page = 1, limit = 20) {
    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const [users, total] = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.roles', 'role')
      .select([
        'user.id',
        'user.name',
        'user.surname',
        'user.username',
        'user.email',
        'user.isUpmLinked',
        'user.upmId',
        'user.upmEmail',
        'user.createdAt',
        'user.updatedAt',
        'user.isEmailVerified',
        'user.isActive',
        'role.id',
        'role.name',
      ])
      .orderBy('user.createdAt', 'DESC')
      .skip((safePage - 1) * safeLimit)
      .take(safeLimit)
      .getManyAndCount();

    return {
      data: users.map((user) => ({ ...user })),
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async getUserViewStaffStats() {
    const [total, active, upmLinked] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({
        where: { isActive: true },
      }),
      this.userRepository.count({
        where: { isUpmLinked: true },
      }),
    ]);

    return {
      total,
      active,
      upmLinked,
    };
  }

  async resetPasswordByStaff(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    await this.passwordResetTokenRepository.update(
      {
        user: { id: user.id },
        usedAt: IsNull(),
      },
      {
        usedAt: new Date(),
      },
    );

    const token = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256').update(token).digest('hex');

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 30);

    const resetToken = this.passwordResetTokenRepository.create({
      tokenHash,
      expiresAt,
      usedAt: null,
      user,
    });

    await this.passwordResetTokenRepository.save(resetToken);

    user.mustChangePassword = true;
    await this.userRepository.save(user);

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

    await this.mailService.sendPasswordResetEmail(user.email, resetUrl);

    return {
      message: 'Se ha generado un enlace de recuperación para el usuario.',
      resetUrl,
    };
  }

  async toggleUserActive(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    user.isActive = !user.isActive;

    await this.userRepository.save(user);

    await this.mailService.sendAccountStatusChangedEmail(
      user.email,
      user.username,
      user.isActive,
    );

    return {
      message: user.isActive
        ? 'Usuario activado correctamente'
        : 'Usuario desactivado correctamente',
      isActive: user.isActive,
    };
  }

  async createUserByStaff(dto: CreateUserByStaffDto) {
    const username = dto.username.trim();
    const email = dto.email.trim().toLowerCase();

    const existingUsername = await this.findByUsername(username);

    if (existingUsername) {
      throw new BadRequestException({ code: 'NICKNAME_ALREADY_EXISTS' });
    }

    const existingEmail = await this.findByEmail(email);

    if (existingEmail) {
      throw new BadRequestException({ code: 'EMAIL_ALREADY_REGISTERED' });
    }

    const role = await this.roleService.findOrCreate(
      dto.roleName ?? 'participant',
    );

    const randomPassword = randomBytes(32).toString('hex');
    const hashedPassword = await bcrypt.hash(randomPassword, 12);

    const user = this.userRepository.create({
      name: dto.name.trim(),
      surname: dto.surname.trim(),
      username,
      email,
      password: hashedPassword,
      roles: [role],
      isEmailVerified: true,
      isActive: true,
      mustChangePassword: true,
      isProfileCompleted: true,
    });

    const savedUser = await this.userRepository.save(user);

    const token = randomBytes(64).toString('hex');

    const tokenHash = createHash('sha256').update(token).digest('hex');

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 30);

    const resetToken = this.passwordResetTokenRepository.create({
      user: savedUser,
      tokenHash,
      expiresAt,
      usedAt: null,
    });

    await this.passwordResetTokenRepository.save(resetToken);

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

    await this.mailService.sendUserCreatedByAdminEmail(
      savedUser.email,
      resetUrl,
      savedUser.username,
    );

    const safeUser = publicUser(savedUser);

    return {
      message:
        'Usuario creado correctamente. Se ha enviado un correo para establecer la contraseña.',
      user: safeUser,
    };
  }

  async updateProfile(
    id: string,
    dto: UpdateUserProfileDto,
    isStaffChange: boolean,
  ) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const oldEmail = user.email;

    const name = dto.name?.trim();
    const surname = dto.surname?.trim();
    const username = dto.username?.trim();
    const email = dto.email?.trim().toLowerCase();

    if (!name || !surname || !username || !email) {
      throw new BadRequestException({ code: 'PROFILE_FIELDS_REQUIRED' });
    }

    const existingUsername = await this.userRepository.findOne({
      where: { username },
    });

    if (existingUsername && existingUsername.id !== user.id) {
      throw new BadRequestException({ code: 'NICKNAME_ALREADY_EXISTS' });
    }

    const existingEmail = await this.userRepository.findOne({
      where: { email },
    });

    if (existingEmail && existingEmail.id !== user.id) {
      throw new BadRequestException({ code: 'EMAIL_ALREADY_REGISTERED' });
    }

    const changedFields: {
      label: string;
      oldValue: string;
      newValue: string;
    }[] = [];

    if (user.name !== name) {
      changedFields.push({
        label: 'Nombre',
        oldValue: user.name,
        newValue: name,
      });
    }

    if (user.surname !== surname) {
      changedFields.push({
        label: 'Apellidos',
        oldValue: user.surname,
        newValue: surname,
      });
    }

    if (user.username !== username) {
      changedFields.push({
        label: 'Nombre de usuario',
        oldValue: user.username,
        newValue: username,
      });
    }

    if (user.email !== email) {
      changedFields.push({
        label: 'Correo electrónico',
        oldValue: user.email,
        newValue: email,
      });
    }

    user.name = name;
    user.surname = surname;
    user.username = username;
    user.email = email;
    user.isProfileCompleted = true;

    const savedUser = await this.userRepository.save(user);

    if (changedFields.length > 0 && isStaffChange) {
      await this.mailService.sendUserProfileUpdatedByStaffEmail(
        email,
        username,
        changedFields,
        oldEmail !== email ? oldEmail : undefined,
      );
    }

    const safeUser = publicUser(savedUser);

    return {
      message: 'Perfil actualizado correctamente',
      user: safeUser,
    };
  }

  async unlinkUpmAccount(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException('USER_NOT_FOUND_UNLINKING_UPM');
    }

    if (!user.isUpmLinked) {
      throw new BadRequestException({ code: 'UPM_ACCOUNT_NOT_LINKED' });
    }

    user.isUpmLinked = false;
    user.upmId = null;
    user.upmEmail = null;

    const savedUser = await this.userRepository.save(user);

    const safeUser = publicUser(savedUser);

    return {
      message: 'UPM_ACCOUNT_UNLINKED_CORRECTLY',
      user: safeUser,
    };
  }

  private async generateAvailableUsername(
    baseUsername: string,
  ): Promise<string> {
    const cleanBase = baseUsername
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '')
      .slice(0, 40);

    let username = cleanBase || `upm_${Date.now()}`;
    let counter = 1;

    while (await this.findByUsername(username)) {
      username = `${cleanBase}_${counter}`;
      counter++;
    }

    return username;
  }
}

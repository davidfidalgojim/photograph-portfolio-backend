import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';
import { UserCleanupService } from './user-cleanup.service';
import { UserController } from './user.controller';
import { PasswordResetToken } from '../auth/password_reset_token/password-reset-token.entity';
import { MailModule } from '../mail/mail.module';
import { RoleModule } from '../role/role.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, PasswordResetToken]), MailModule, RoleModule],
  providers: [UserService, UserCleanupService],
  exports: [UserService],
  controllers: [UserController],
})
export class UserModule {}

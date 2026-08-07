import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { verificationEmailTemplate } from './templates/verification-email.template';
import { passwordResetEmailTemplate } from './templates/password-reset-email.template';
import { userCreatedByAdminEmailTemplate } from './templates/password-reset-by-staff';
import { accountStatusChangedTemplate } from './templates/account-status-change';
import {engTeamInvitationTemplate} from './templates/eng/eng-team-invitation.template';
import {espTeamInvitationTemplate } from './templates/esp/esp-team-invitation.template';
import { userProfileUpdatedByStaffTemplate } from './templates/user-profile-updated-by-staff.template';
import { ChangedProfileField } from '../../interfaces';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port: Number(this.configService.get<string>('MAIL_PORT')),
      secure: false,
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASSWORD'),
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  async sendVerificationEmail(email: string, token: string) {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');

    const verificationUrl = `${frontendUrl}/verify-email?token=${token}`;

    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM'),
      to: email,
      subject: 'Verifica tu cuenta en Challenger',
      html: verificationEmailTemplate(verificationUrl),
    });
  }

  async sendPasswordResetEmail(email: string, resetUrl: string) {
    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM'),
      to: email,
      subject: 'Restablece tu contraseña en Challenger',
      html: passwordResetEmailTemplate(resetUrl),
    });
  }

  async sendUserCreatedByAdminEmail(
    email: string,
    resetUrl: string,
    username: string,
  ) {
    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM'),
      to: email,
      subject: 'Tu cuenta de Challenger ha sido creada',
      html: userCreatedByAdminEmailTemplate(resetUrl, username),
    });
  }

  async sendAccountStatusChangedEmail(
    email: string,
    username: string,
    isActive: boolean,
  ) {
    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM'),
      to: email,
      subject: isActive
        ? 'Tu cuenta de Challenger ha sido activada'
        : 'Tu cuenta de Challenger ha sido desactivada',
      html: accountStatusChangedTemplate(username, isActive),
    });
  }

  async sendTeamInvitationEmail(
    email: string,
    teamName: string,
    invitedByName: string,
    invitationUrl: string,
    isEsp: boolean,
  ) {
    const subject = isEsp
      ? `Te han invitado al equipo ${teamName} en Challenger`
      : `You have been invited to join ${teamName} on Challenger`;

    const html = isEsp
      ? espTeamInvitationTemplate(teamName, invitedByName, invitationUrl)
      : engTeamInvitationTemplate(teamName, invitedByName, invitationUrl);

    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM'),
      to: email,
      subject,
      html,
    });
  }

  async sendUserProfileUpdatedByStaffEmail(
    email: string,
    username: string,
    changedFields: ChangedProfileField[],
    oldEmail?: string,
  ) {
    const recipients = Array.from(
      new Set([email, oldEmail].filter(Boolean)),
    ) as string[];

    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM'),
      to: recipients,
      subject: 'Tu perfil de Challenger ha sido actualizado',
      html: userProfileUpdatedByStaffTemplate(username, changedFields),
    });
  }
}

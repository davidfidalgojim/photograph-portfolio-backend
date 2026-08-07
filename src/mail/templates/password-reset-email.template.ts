import { emailLayout } from './email-layout';

export function passwordResetEmailTemplate(resetUrl: string) {
  return emailLayout({
    title: 'Restablecer contraseña',
    subtitle: 'Seguridad de la cuenta',
    content: `
      <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#4b5563;">
        Hemos recibido una solicitud para restablecer tu contraseña en <strong>Challenger</strong>.
      </p>

      <div style="text-align:center; margin:32px 0;">
        <a href="${resetUrl}"
           style="display:inline-block; background:#2563eb; color:#ffffff; text-decoration:none; padding:14px 26px; border-radius:12px; font-size:16px; font-weight:700;">
          Restablecer contraseña
        </a>
      </div>

      <p style="margin:0 0 12px; font-size:14px; line-height:1.6; color:#6b7280;">
        Este enlace caduca en <strong>30 minutos</strong>.
      </p>

      <p style="margin:0; font-size:14px; color:#6b7280;">
        Si no has solicitado este cambio, puedes ignorar este correo.
      </p>

      <p style="margin:12px 0 0; word-break:break-all; font-size:13px;">
        <a href="${resetUrl}" style="color:#2563eb;">
          ${resetUrl}
        </a>
      </p>
    `,
  });
}

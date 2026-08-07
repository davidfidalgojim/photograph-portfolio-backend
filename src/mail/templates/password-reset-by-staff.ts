import { emailLayout } from './email-layout';

export function userCreatedByAdminEmailTemplate(
  resetUrl: string,
  username: string,
) {
  return emailLayout({
    title: 'Tu cuenta ha sido creada',
    subtitle: 'Bienvenido a Challenger',
    content: `
      <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#4b5563;">
        Un administrador del sistema ha creado una cuenta para ti en <strong>Challenger</strong>.
      </p>

      <div style="margin:24px 0; padding:16px; background:#f3f4f6; border-radius:12px;">
        <p style="margin:0 0 8px; font-size:14px; color:#6b7280;">
          Nombre de usuario
        </p>

        <p style="margin:0; font-size:18px; font-weight:700; color:#111827;">
          ${username}
        </p>
      </div>

      <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#4b5563;">
        Para acceder a la plataforma, primero debes establecer tu contraseña.
      </p>

      <div style="text-align:center; margin:32px 0;">
        <a href="${resetUrl}"
           style="display:inline-block; background:#2563eb; color:#ffffff; text-decoration:none; padding:14px 26px; border-radius:12px; font-size:16px; font-weight:700;">
          Establecer contraseña
        </a>
      </div>

      <p style="margin:0 0 12px; font-size:14px; line-height:1.6; color:#6b7280;">
        Este enlace caduca en <strong>30 minutos</strong>.
      </p>

      <p style="margin:0; font-size:14px; color:#6b7280;">
        Si crees que esto es un error, puedes ignorar este correo.
      </p>

      <p style="margin:12px 0 0; word-break:break-all; font-size:13px;">
        <a href="${resetUrl}" style="color:#2563eb;">
          ${resetUrl}
        </a>
      </p>
    `,
  });
}

import { emailLayout } from './email-layout';

export function verificationEmailTemplate(verificationUrl: string) {
  return emailLayout({
    title: 'Verifica tu cuenta',
    subtitle: 'Verificación de cuenta',
    content: `
      <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#4b5563;">
        Gracias por registrarte en <strong>Challenger</strong>. Para activar tu cuenta, pulsa el botón de abajo.
      </p>

      <div style="text-align:center; margin:32px 0;">
        <a href="${verificationUrl}"
           style="display:inline-block; background:#2563eb; color:#ffffff; text-decoration:none; padding:14px 26px; border-radius:12px; font-size:16px; font-weight:700;">
          Verificar cuenta
        </a>
      </div>

      <p style="margin:0 0 12px; font-size:14px; line-height:1.6; color:#6b7280;">
        Este enlace caduca en <strong>24 horas</strong>.
      </p>

      <p style="margin:0; font-size:14px; line-height:1.6; color:#6b7280;">
        Si el botón no funciona, copia y pega este enlace en tu navegador:
      </p>

      <p style="margin:12px 0 0; word-break:break-all; font-size:13px; line-height:1.5;">
        <a href="${verificationUrl}" style="color:#2563eb;">
          ${verificationUrl}
        </a>
      </p>
    `,
  });
}

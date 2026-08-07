type EmailLayoutParams = {
  title: string;
  subtitle?: string;
  content: string;
};

export function emailLayout({ title, subtitle, content }: EmailLayoutParams) {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0; padding:0; background:#f4f7fb; font-family:Arial, Helvetica, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb; padding:32px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background:#ffffff; border-radius:18px; overflow:hidden; box-shadow:0 10px 30px rgba(15,23,42,0.08);">
          <tr>
            <td style="background:#2563eb; padding:28px 32px; text-align:center;">
              <h1 style="margin:0; color:#ffffff; font-size:28px;">Challenger</h1>
              ${subtitle ? `<p style="margin:8px 0 0; color:#dbeafe; font-size:15px;">${subtitle}</p>` : ''}
            </td>
          </tr>

          <tr>
            <td style="padding:36px 32px 28px; color:#1f2937;">
              <h2 style="margin:0 0 16px; font-size:24px; color:#111827;">
                ${title}
              </h2>

              ${content}
            </td>
          </tr>

          <tr>
            <td style="padding:22px 32px; background:#f9fafb; text-align:center; border-top:1px solid #e5e7eb;">
              <p style="margin:0; color:#9ca3af; font-size:13px; line-height:1.5;">
                Si no has solicitado este correo, puedes ignorarlo.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

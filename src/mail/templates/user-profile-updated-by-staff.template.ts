import { emailLayout } from './email-layout';

interface ChangedProfileField {
  label: string;
  oldValue: string;
  newValue: string;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function userProfileUpdatedByStaffTemplate(
  username: string,
  changedFields: ChangedProfileField[],
) {
  const changedFieldsHtml = changedFields
    .map(
      (field) => `
        <tr>
          <td style="padding:12px; border-bottom:1px solid #e5e7eb; font-size:14px; color:#374151; font-weight:700;">
            ${escapeHtml(field.label)}
          </td>

          <td style="padding:12px; border-bottom:1px solid #e5e7eb; font-size:14px; color:#6b7280;">
            ${escapeHtml(field.oldValue)}
          </td>

          <td style="padding:12px; border-bottom:1px solid #e5e7eb; font-size:14px; color:#111827; font-weight:700;">
            ${escapeHtml(field.newValue)}
          </td>
        </tr>
      `,
    )
    .join('');

  return emailLayout({
    title: 'Tu perfil ha sido actualizado',
    subtitle: 'Cambios realizados en tu cuenta de Challenger',
    content: `
      <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#4b5563;">
        Hola <strong>${escapeHtml(username)}</strong>,
      </p>

      <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#4b5563;">
        Te informamos de que un miembro del equipo de <strong>Challenger</strong>
        ha actualizado algunos datos de tu perfil.
      </p>

      <div style="margin:24px 0; overflow-x:auto;">
        <table style="width:100%; border-collapse:collapse; background:#f9fafb; border-radius:12px; overflow:hidden;">
          <thead>
            <tr>
              <th style="padding:12px; text-align:left; font-size:13px; color:#6b7280; background:#f3f4f6;">
                Campo
              </th>
              <th style="padding:12px; text-align:left; font-size:13px; color:#6b7280; background:#f3f4f6;">
                Valor anterior
              </th>
              <th style="padding:12px; text-align:left; font-size:13px; color:#6b7280; background:#f3f4f6;">
                Nuevo valor
              </th>
            </tr>
          </thead>

          <tbody>
            ${changedFieldsHtml}
          </tbody>
        </table>
      </div>

      <p style="margin:0 0 16px; font-size:16px; line-height:1.6; color:#4b5563;">
        Si reconoces este cambio, no tienes que hacer nada.
      </p>

      <p style="margin:0; font-size:14px; color:#6b7280;">
        Si no esperabas esta modificación, contacta con el soporte de Challenger.
      </p>
    `,
  });
}

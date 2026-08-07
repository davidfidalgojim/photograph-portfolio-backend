export function accountStatusChangedTemplate(
  username: string,
  isActive: boolean,
) {
  const statusText = isActive ? 'activada' : 'desactivada';

  const statusColor = isActive ? '#22c55e' : '#ef4444';

  const statusBackground = isActive ? '#dcfce7' : '#fee2e2';

  return `
    <div
      style="
        font-family: Arial, sans-serif;
        background-color: #f8fafc;
        padding: 40px 20px;
        color: #1e293b;
      "
    >
      <div
        style="
          max-width: 600px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
        "
      >
        <div
          style="
            background: #0072ce;
            padding: 32px 24px;
            text-align: center;
          "
        >
          <h1
            style="
              margin: 0;
              color: white;
              font-size: 28px;
            "
          >
            Challenger
          </h1>
        </div>

        <div style="padding: 32px 24px">
          <h2
            style="
              margin-top: 0;
              font-size: 24px;
              color: #0f172a;
            "
          >
            Estado de la cuenta actualizado
          </h2>

          <p
            style="
              font-size: 16px;
              line-height: 1.7;
              color: #475569;
            "
          >
            Hola <strong>${username}</strong>,
          </p>

          <p
            style="
              font-size: 16px;
              line-height: 1.7;
              color: #475569;
            "
          >
            Un administrador del sistema ha cambiado el estado de tu cuenta.
          </p>

          <div
            style="
              margin: 28px 0;
              padding: 18px;
              border-radius: 12px;
              background: ${statusBackground};
              border: 1px solid ${statusColor};
              text-align: center;
            "
          >
            <p
              style="
                margin: 0;
                font-size: 18px;
                font-weight: bold;
                color: ${statusColor};
              "
            >
              Tu cuenta ha sido ${statusText}
            </p>
          </div>

          ${
            isActive
              ? `
                <p
                  style="
                    font-size: 15px;
                    line-height: 1.7;
                    color: #475569;
                  "
                >
                  Ya puedes volver a iniciar sesión y utilizar la plataforma con normalidad.
                </p>
              `
              : `
                <p
                  style="
                    font-size: 15px;
                    line-height: 1.7;
                    color: #475569;
                  "
                >
                  El acceso a la plataforma ha sido restringido temporalmente.
                  Si consideras que esto es un error, contacta con el equipo administrador.
                </p>
              `
          }

          <p
            style="
              margin-top: 32px;
              font-size: 14px;
              color: #94a3b8;
            "
          >
            Este es un mensaje automático. Por favor, no respondas a este correo.
          </p>
        </div>
      </div>
    </div>
  `;
}

export function espTeamInvitationTemplate(
  teamName: string,
  invitedByName: string,
  invitationUrl: string,
) {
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
            Te han invitado a un equipo
          </h2>

          <p
            style="
              font-size: 16px;
              line-height: 1.7;
              color: #475569;
            "
          >
            Hola,
          </p>

          <p
            style="
              font-size: 16px;
              line-height: 1.7;
              color: #475569;
            "
          >
            <strong>${invitedByName}</strong> te ha invitado a unirte al equipo
            <strong>${teamName}</strong> en Challenger.
          </p>

          <div
            style="
              margin: 28px 0;
              padding: 20px;
              border-radius: 12px;
              background: #eff6ff;
              border: 1px solid #bfdbfe;
              text-align: center;
            "
          >
            <p
              style="
                margin: 0 0 18px;
                font-size: 15px;
                line-height: 1.6;
                color: #475569;
              "
            >
              Para aceptar la invitación, pulsa el siguiente botón:
            </p>

            <a
              href="${invitationUrl}"
              style="
                display: inline-block;
                background: #0072ce;
                color: #ffffff;
                text-decoration: none;
                padding: 12px 22px;
                border-radius: 10px;
                font-size: 15px;
                font-weight: bold;
              "
            >
              Aceptar invitación
            </a>
          </div>

          <p
            style="
              font-size: 14px;
              line-height: 1.7;
              color: #64748b;
            "
          >
            Si no esperabas esta invitación, puedes ignorar este correo.
          </p>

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

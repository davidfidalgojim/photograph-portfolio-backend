export function engTeamInvitationTemplate(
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
            You have been invited to join a team
          </h2>

          <p
            style="
              font-size: 16px;
              line-height: 1.7;
              color: #475569;
            "
          >
            Hello,
          </p>

          <p
            style="
              font-size: 16px;
              line-height: 1.7;
              color: #475569;
            "
          >
            <strong>${invitedByName}</strong> has invited you to join the team
            <strong>${teamName}</strong> on Challenger.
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
              To accept the invitation, click the button below:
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
              Accept invitation
            </a>
          </div>

          <p
            style="
              font-size: 14px;
              line-height: 1.7;
              color: #64748b;
            "
          >
            If you were not expecting this invitation, you can safely ignore this email.
          </p>

          <p
            style="
              margin-top: 32px;
              font-size: 14px;
              color: #94a3b8;
            "
          >
            This is an automated message. Please do not reply to this email.
          </p>
        </div>
      </div>
    </div>
  `;
}

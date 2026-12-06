export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const { type, message, email, userId } = req.body || {};

    if (!message || String(message).trim().length < 10) {
      return res.status(400).json({ error: "El mensaje debe tener al menos 10 caracteres." });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.FEEDBACK_TO_EMAIL;
    const fromEmail = process.env.FEEDBACK_FROM_EMAIL || "onboarding@resend.dev";

    if (!resendApiKey || !toEmail) {
      return res.status(500).json({
        error: "Faltan variables de entorno RESEND_API_KEY o FEEDBACK_TO_EMAIL en Vercel."
      });
    }

    const kindLabel = type === "suggestion" ? "Sugerencia de mejora" : "Reporte de problema";
    const subject = `[NutriScan AI] ${kindLabel}`;

    const htmlBody = `
      <h2>${kindLabel} - NutriScan AI</h2>
      <p><strong>Tipo:</strong> ${kindLabel}</p>
      <p><strong>Correo del usuario:</strong> ${email || "No autenticado / Anónimo"}</p>
      <p><strong>ID de usuario:</strong> ${userId || "N/A"}</p>
      <p><strong>Mensaje:</strong></p>
      <p>${String(message).replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>")}</p>
    `;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        html: htmlBody
      })
    });

    const resendData = await resendResponse.json().catch(() => ({}));

    if (!resendResponse.ok) {
      return res.status(resendResponse.status || 500).json({
        error: resendData.message || resendData.error || "Resend rechazó el envío del correo."
      });
    }

    return res.status(200).json({ ok: true, id: resendData.id });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Error interno al enviar el correo." });
  }
}

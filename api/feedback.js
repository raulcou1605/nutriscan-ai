import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const { type, message, email, userId } = req.body || {};
    const cleanType = type === "suggestion" ? "suggestion" : "bug";
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (cleanMessage.length < 10) {
      return res.status(400).json({ error: "Escribe al menos 10 caracteres." });
    }

    const toEmail = process.env.FEEDBACK_TO_EMAIL;
    const fromEmail = process.env.FEEDBACK_FROM_EMAIL || "NutriScan AI <onboarding@resend.dev>";

    if (!process.env.RESEND_API_KEY || !toEmail) {
      return res.status(500).json({
        error: "Falta configurar RESEND_API_KEY o FEEDBACK_TO_EMAIL en las variables de entorno."
      });
    }

    const label = cleanType === "bug" ? "Reporte de problema" : "Sugerencia de mejora";

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email || undefined,
      subject: `[NutriScan AI] ${label}`,
      text: [
        `Tipo: ${label}`,
        `Usuario ID: ${userId || "No autenticado"}`,
        `Correo del usuario: ${email || "No proporcionado"}`,
        `Fecha: ${new Date().toISOString()}`,
        "",
        "Mensaje:",
        cleanMessage
      ].join("\n")
    });

    if (error) {
      return res.status(500).json({ error: error.message || "Error al enviar correo." });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Error interno del servidor." });
  }
}

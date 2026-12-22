import { env } from "../config/env.js";
import { shouldAlert } from "../utils/alertThrottle.js";
import { sendEmail, setEmailFailureHandler } from "./email/emailService.js";

const ALERT_WINDOW_MS = 15 * 60 * 1000;

function alertRecipients(): string[] {
  return (env.ALERT_EMAIL ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
}

/** Lo usa el handler de fallo del mailer para no alertar de una alerta que no pudo enviarse. */
export function isAlertRecipient(email: string): boolean {
  return alertRecipients().includes(email.trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function errorDetail(error: unknown): string {
  if (error instanceof Error) return error.stack ?? `${error.name}: ${error.message}`;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

/**
 * Avisa por mail al técnico (`ALERT_EMAIL`, uno o varios separados por coma) de
 * un error crítico. Nunca lanza: un aviso que falla no debe tumbar el flujo que
 * lo disparó. Sin `ALERT_EMAIL` no hace nada. La misma `key` no vuelve a avisar
 * dentro de 15 minutos. Se llama con `void reportCriticalError(...)`.
 */
export async function reportCriticalError(
  key: string,
  title: string,
  error: unknown,
  context?: Record<string, string>,
): Promise<void> {
  try {
    const recipients = alertRecipients();
    if (recipients.length === 0) return;
    if (!shouldAlert(`error:${key}`, ALERT_WINDOW_MS)) return;

    const rows = context
      ? Object.entries(context)
          .map(
            ([label, value]) =>
              `<tr><td style="padding:2px 12px 2px 0;color:#6B6252;">${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`,
          )
          .join("")
      : "";
    const html = `
      <div style="font-family:Arial,sans-serif;color:#211E1A;">
        <h2 style="margin:0 0 12px;">${escapeHtml(title)}</h2>
        ${rows ? `<table style="margin-bottom:12px;">${rows}</table>` : ""}
        <pre style="white-space:pre-wrap;font-family:monospace;font-size:12px;background:#f5f0e4;padding:12px;border-radius:6px;">${escapeHtml(errorDetail(error))}</pre>
      </div>`;

    await Promise.all(
      recipients.map((to) => sendEmail({ to, subject: `[Amanda] Error: ${title}`, html })),
    );
  } catch (err) {
    console.error("[alerts] no se pudo enviar el aviso:", err);
  }
}

// Si un mail falla, se avisa al técnico, salvo que el que falló sea justamente
// un destinatario de avisos (evita el loop "la alerta de que la alerta falló").
setEmailFailureHandler((to, subject, error) => {
  if (isAlertRecipient(to)) return;
  void reportCriticalError(`email:${to}`, "No se pudo enviar un mail", error, { destinatario: to, asunto: subject });
});

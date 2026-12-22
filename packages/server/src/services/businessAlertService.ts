import { formatMoney } from "@amanda/shared";
import { env } from "../config/env.js";
import { Product } from "../models/Product.js";
import { escapeHtml } from "../utils/escapeHtml.js";
import { shouldAlert } from "../utils/alertThrottle.js";
import { sendEmail } from "./email/emailService.js";
import type { StockChange } from "./inventoryService.js";

/**
 * Avisos de negocio para la dueña de la tienda (`BUSINESS_ALERT_EMAIL`): pagos,
 * fallas del webhook de Mercado Pago y stock bajo. Los errores técnicos van al
 * técnico por `alertService.ts`. Mismas reglas: nunca lanzan, no bloquean el
 * flujo que los dispara y sin la variable no hacen nada. Se llaman con `void`.
 */

const WEBHOOK_ALERT_WINDOW_MS = 15 * 60 * 1000;

function recipients(): string[] {
  return (env.BUSINESS_ALERT_EMAIL ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
}

async function sendBusinessAlert(subject: string, bodyHtml: string): Promise<void> {
  const to = recipients();
  if (to.length === 0) return;
  const html = `<div style="font-family:Arial,sans-serif;color:#211E1A;">${bodyHtml}</div>`;
  await Promise.all(to.map((address) => sendEmail({ to: address, subject, html })));
}

export async function notifyPaymentApproved(order: { orderNumber: number; total: number }): Promise<void> {
  try {
    await sendBusinessAlert(
      `[Amanda] Pago acreditado: pedido #${order.orderNumber}`,
      `<h2 style="margin:0 0 12px;">Pago acreditado</h2>
       <p>Se acreditó el pago del pedido <strong>#${order.orderNumber}</strong> por <strong>${escapeHtml(formatMoney(order.total))}</strong>.</p>`,
    );
  } catch (err) {
    console.error("[business-alerts] no se pudo avisar del pago:", err);
  }
}

export async function notifyPaymentWebhookFailed(error: unknown, context: { paymentId?: string; merchantOrderId?: string } = {}): Promise<void> {
  try {
    if (recipients().length === 0) return;
    if (!shouldAlert(`business:webhook:${context.paymentId ?? context.merchantOrderId ?? "unknown"}`, WEBHOOK_ALERT_WINDOW_MS)) return;

    const detail = error instanceof Error ? error.message : String(error);
    await sendBusinessAlert(
      "[Amanda] Falló una notificación de Mercado Pago",
      `<h2 style="margin:0 0 12px;">Falló una notificación de Mercado Pago</h2>
       <p>No se pudo procesar la notificación de un pago${
         context.paymentId ? ` (<strong>${escapeHtml(context.paymentId)}</strong>)` : context.merchantOrderId ? ` (orden de Mercado Pago <strong>${escapeHtml(context.merchantOrderId)}</strong>)` : ""
       }. Conviene revisar que el pedido correspondiente figure como pagado.</p>
       <p style="color:#6B6252;">${escapeHtml(detail)}</p>`,
    );
  } catch (err) {
    console.error("[business-alerts] no se pudo avisar del webhook:", err);
  }
}

/**
 * Avisa de las variantes que, con estos cambios de stock, pasaron de estar por
 * encima de su umbral a quedar en el umbral o por debajo. Avisar solo al cruzar
 * evita repetir el mismo aviso en cada venta. Con umbral 0, quedarse sin stock
 * cuenta como stock bajo. Un solo mail por venta, con todas las variantes.
 */
export async function notifyLowStock(changes: StockChange[]): Promise<void> {
  try {
    if (recipients().length === 0 || changes.length === 0) return;

    const products = await Product.find({ _id: { $in: changes.map((c) => c.product) } });
    const lines: string[] = [];
    for (const change of changes) {
      const product = products.find((p) => p._id.toString() === change.product);
      const variant = product?.variants.find((v) => v.sku === change.variantSku);
      if (!product || !variant) continue;
      const crossed = change.previousStock > variant.lowStockThreshold && change.newStock <= variant.lowStockThreshold;
      if (!crossed) continue;
      lines.push(
        `<li><strong>${escapeHtml(product.name)}</strong> (${escapeHtml(variant.attributeName)}: ${escapeHtml(variant.attributeValue)}): quedan <strong>${change.newStock}</strong> (umbral ${variant.lowStockThreshold})</li>`,
      );
    }
    if (lines.length === 0) return;

    await sendBusinessAlert(
      "[Amanda] Stock bajo",
      `<h2 style="margin:0 0 12px;">Stock bajo</h2><p>Estas variantes llegaron al mínimo:</p><ul>${lines.join("")}</ul>`,
    );
  } catch (err) {
    console.error("[business-alerts] no se pudo avisar del stock bajo:", err);
  }
}

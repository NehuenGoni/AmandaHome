import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const sendEmail = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("./email/emailService.js", () => ({ sendEmail, setEmailFailureHandler: vi.fn() }));

const { env } = await import("../config/env.js");
const { notifyLowStock, notifyPaymentApproved, notifyPaymentWebhookFailed } = await import(
  "./businessAlertService.js"
);
const { Category } = await import("../models/Category.js");
const { Product } = await import("../models/Product.js");
const { clearTestDB, closeTestDB, connectTestDB } = await import("../test/dbTestUtils.js");

beforeAll(connectTestDB);
afterAll(closeTestDB);

beforeEach(() => {
  sendEmail.mockReset().mockResolvedValue(undefined);
  env.BUSINESS_ALERT_EMAIL = "duena@example.com";
});

afterEach(() => {
  vi.useRealTimers();
  env.BUSINESS_ALERT_EMAIL = undefined;
  return clearTestDB();
});

async function createProduct(variants: Array<{ sku: string; value: string; stock: number; threshold: number }>) {
  const category = await Category.create({ name: `Cat-${Math.random()}` });
  return Product.create({
    name: "Vela aromática",
    category,
    variants: variants.map((v) => ({
      sku: v.sku,
      attributeName: "Color",
      attributeValue: v.value,
      price: 250000,
      costPrice: 100000,
      stock: v.stock,
      lowStockThreshold: v.threshold,
    })),
  });
}

describe("notifyPaymentApproved", () => {
  it("avisa a cada destinatario con el número de pedido y el monto", async () => {
    env.BUSINESS_ALERT_EMAIL = "duena@example.com, socio@example.com";

    await notifyPaymentApproved({ orderNumber: 42, total: 1250000 });

    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(sendEmail.mock.calls.map(([params]) => params.to)).toEqual(["duena@example.com", "socio@example.com"]);
    const { subject, html } = sendEmail.mock.calls[0]![0];
    expect(subject).toContain("#42");
    expect(html).toContain("12.500");
  });

  it("no hace nada sin BUSINESS_ALERT_EMAIL", async () => {
    env.BUSINESS_ALERT_EMAIL = undefined;
    await notifyPaymentApproved({ orderNumber: 1, total: 100 });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("nunca lanza, aunque falle el envío", async () => {
    sendEmail.mockRejectedValue(new Error("resend caído"));
    await expect(notifyPaymentApproved({ orderNumber: 1, total: 100 })).resolves.toBeUndefined();
  });
});

describe("notifyPaymentWebhookFailed", () => {
  it("avisa del fallo con el detalle y el id de pago", async () => {
    await notifyPaymentWebhookFailed(new Error("MP no responde"), { paymentId: "pay-99" });

    expect(sendEmail).toHaveBeenCalledTimes(1);
    const { subject, html } = sendEmail.mock.calls[0]![0];
    expect(subject).toContain("Mercado Pago");
    expect(html).toContain("pay-99");
    expect(html).toContain("MP no responde");
  });

  it("no repite el aviso dentro de 15 minutos", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T10:00:00Z"));

    await notifyPaymentWebhookFailed(new Error("x"), { paymentId: "pay-throttle" });
    await notifyPaymentWebhookFailed(new Error("x"), { paymentId: "pay-throttle" });
    expect(sendEmail).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date(Date.now() + 15 * 60 * 1000 + 1));
    await notifyPaymentWebhookFailed(new Error("x"), { paymentId: "pay-throttle" });
    expect(sendEmail).toHaveBeenCalledTimes(2);
  });

  it("no hace nada sin BUSINESS_ALERT_EMAIL", async () => {
    env.BUSINESS_ALERT_EMAIL = undefined;
    await notifyPaymentWebhookFailed(new Error("x"), { paymentId: "pay-sin-destino" });
    expect(sendEmail).not.toHaveBeenCalled();
  });
});

describe("notifyLowStock", () => {
  it("avisa cuando una venta hace bajar una variante hasta su umbral", async () => {
    const product = await createProduct([{ sku: "VELA-V", value: "Verde", stock: 2, threshold: 2 }]);

    await notifyLowStock([
      { product: product._id.toString(), variantSku: "VELA-V", quantity: -3, previousStock: 5, newStock: 2 },
    ]);

    expect(sendEmail).toHaveBeenCalledTimes(1);
    const { subject, html } = sendEmail.mock.calls[0]![0];
    expect(subject).toContain("Stock bajo");
    expect(html).toContain("Vela aromática");
    expect(html).toContain("Verde");
  });

  it("no avisa si la variante sigue por encima del umbral", async () => {
    const product = await createProduct([{ sku: "VELA-V", value: "Verde", stock: 4, threshold: 2 }]);

    await notifyLowStock([
      { product: product._id.toString(), variantSku: "VELA-V", quantity: -1, previousStock: 5, newStock: 4 },
    ]);

    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("no vuelve a avisar si la variante ya estaba en el umbral o por debajo", async () => {
    const product = await createProduct([{ sku: "VELA-V", value: "Verde", stock: 1, threshold: 2 }]);

    await notifyLowStock([
      { product: product._id.toString(), variantSku: "VELA-V", quantity: -1, previousStock: 2, newStock: 1 },
    ]);

    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("con umbral 0, quedarse sin stock cuenta como stock bajo", async () => {
    const product = await createProduct([{ sku: "VELA-V", value: "Verde", stock: 0, threshold: 0 }]);

    await notifyLowStock([
      { product: product._id.toString(), variantSku: "VELA-V", quantity: -1, previousStock: 1, newStock: 0 },
    ]);

    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it("junta en un solo mail todas las variantes que cruzaron el umbral en la misma venta", async () => {
    const product = await createProduct([
      { sku: "VELA-V", value: "Verde", stock: 1, threshold: 2 },
      { sku: "VELA-R", value: "Rojo", stock: 0, threshold: 1 },
    ]);
    const id = product._id.toString();

    await notifyLowStock([
      { product: id, variantSku: "VELA-V", quantity: -4, previousStock: 5, newStock: 1 },
      { product: id, variantSku: "VELA-R", quantity: -3, previousStock: 3, newStock: 0 },
    ]);

    expect(sendEmail).toHaveBeenCalledTimes(1);
    const { html } = sendEmail.mock.calls[0]![0];
    expect(html).toContain("Verde");
    expect(html).toContain("Rojo");
  });

  it("no hace nada sin BUSINESS_ALERT_EMAIL ni consulta la base", async () => {
    env.BUSINESS_ALERT_EMAIL = undefined;
    await notifyLowStock([
      { product: "no-es-un-id", variantSku: "X", quantity: -1, previousStock: 1, newStock: 0 },
    ]);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("nunca lanza, aunque la consulta o el envío fallen", async () => {
    await expect(
      notifyLowStock([{ product: "no-es-un-id", variantSku: "X", quantity: -1, previousStock: 1, newStock: 0 }]),
    ).resolves.toBeUndefined();
  });
});

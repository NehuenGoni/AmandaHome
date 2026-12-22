import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../config/env.js";
import { sendEmail, setEmailFailureHandler } from "./email/emailService.js";
import { reportCriticalError } from "./alertService.js";

vi.mock("./email/emailService.js", () => ({
  sendEmail: vi.fn().mockResolvedValue(undefined),
  setEmailFailureHandler: vi.fn(),
}));

const FIFTEEN_MINUTES = 15 * 60 * 1000;

beforeEach(() => {
  vi.mocked(sendEmail).mockReset().mockResolvedValue(undefined);
  env.ALERT_EMAIL = "tecnico@example.com";
});

afterEach(() => {
  vi.useRealTimers();
  env.ALERT_EMAIL = undefined;
});

describe("reportCriticalError", () => {
  it("manda un mail a cada destinatario de ALERT_EMAIL con título, detalle y contexto", async () => {
    env.ALERT_EMAIL = "tecnico@example.com, otro@example.com";

    await reportCriticalError("test:envio", "Falló el despacho", new Error("boom 123"), { orden: "42" });

    expect(sendEmail).toHaveBeenCalledTimes(2);
    const recipients = vi.mocked(sendEmail).mock.calls.map(([params]) => params.to);
    expect(recipients).toEqual(["tecnico@example.com", "otro@example.com"]);
    const { subject, html } = vi.mocked(sendEmail).mock.calls[0]![0];
    expect(subject).toContain("Falló el despacho");
    expect(html).toContain("boom 123");
    expect(html).toContain("orden");
    expect(html).toContain("42");
  });

  it("no repite la misma clave dentro de 15 minutos, pero sí después", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T10:00:00Z"));

    await reportCriticalError("test:throttle", "Error repetido", new Error("x"));
    await reportCriticalError("test:throttle", "Error repetido", new Error("x"));
    expect(sendEmail).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date(Date.now() + FIFTEEN_MINUTES + 1));
    await reportCriticalError("test:throttle", "Error repetido", new Error("x"));
    expect(sendEmail).toHaveBeenCalledTimes(2);
  });

  it("claves distintas no se pisan entre sí", async () => {
    await reportCriticalError("test:clave-a", "A", new Error("a"));
    await reportCriticalError("test:clave-b", "B", new Error("b"));
    expect(sendEmail).toHaveBeenCalledTimes(2);
  });

  it("no hace nada sin ALERT_EMAIL", async () => {
    env.ALERT_EMAIL = undefined;
    await reportCriticalError("test:sin-destino", "Sin destino", new Error("x"));
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("nunca lanza, incluso si el envío falla", async () => {
    vi.mocked(sendEmail).mockRejectedValue(new Error("resend caído"));
    await expect(reportCriticalError("test:falla-envio", "Falla", new Error("x"))).resolves.toBeUndefined();
  });

  it("describe un error que no es una instancia de Error", async () => {
    await reportCriticalError("test:no-error", "Valor raro", "algo salió mal");
    expect(vi.mocked(sendEmail).mock.calls[0]![0].html).toContain("algo salió mal");
  });
});

describe("aviso cuando falla el envío de un mail", () => {
  // alertService registra su handler al cargarse; lo tomamos tal como lo recibió el mailer.
  const emailFailureHandler = () => vi.mocked(setEmailFailureHandler).mock.calls[0]![0];

  it("avisa al técnico cuando falla un mail a un cliente", async () => {
    emailFailureHandler()("cliente@example.com", "Tu pedido", new Error("resend 500"));
    await vi.waitFor(() => expect(sendEmail).toHaveBeenCalledTimes(1));
    const { to, subject, html } = vi.mocked(sendEmail).mock.calls[0]![0];
    expect(to).toBe("tecnico@example.com");
    expect(subject).toContain("No se pudo enviar un mail");
    expect(html).toContain("cliente@example.com");
  });

  it("no avisa cuando el mail que falló era para el propio técnico (evita el loop)", async () => {
    emailFailureHandler()("tecnico@example.com", "Aviso", new Error("resend 500"));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(sendEmail).not.toHaveBeenCalled();
  });
});

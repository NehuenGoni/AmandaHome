import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareButton } from "./ShareButton.js";

vi.mock("@/lib/siteUrl", () => ({
  absoluteUrl: (path: string) => `https://homedecoamanda.com${path}`,
}));

const props = { path: "/productos/vela", title: "Vela aromática" };
const URL_ESCAPED = encodeURIComponent("https://homedecoamanda.com/productos/vela");

function setDevice({ share, touch }: { share?: () => Promise<void>; touch: boolean }) {
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  // framer-motion también consulta matchMedia (movimiento reducido): hace falta una API completa.
  vi.spyOn(window, "matchMedia").mockImplementation(
    () =>
      ({
        matches: touch,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

describe("ShareButton", () => {
  afterEach(() => vi.restoreAllMocks());

  it("en el celular abre el menú para compartir del teléfono, con la URL pública del sitio", () => {
    const share = vi.fn().mockResolvedValue(undefined);
    setDevice({ share, touch: true });
    render(<ShareButton {...props} />);

    fireEvent.click(screen.getByRole("button", { name: /compartir/i }));

    expect(share).toHaveBeenCalledWith({
      title: "Vela aromática",
      text: "Vela aromática",
      url: "https://homedecoamanda.com/productos/vela",
    });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("si en el celular se cierra el menú sin elegir nada, no se muestra ningún error ni la lista", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("cancelado", "AbortError"));
    setDevice({ share, touch: true });
    render(<ShareButton {...props} />);

    fireEvent.click(screen.getByRole("button", { name: /compartir/i }));
    await vi.waitFor(() => expect(share).toHaveBeenCalled());

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("si el menú del teléfono falla de verdad, ofrece la lista de redes", async () => {
    const share = vi.fn().mockRejectedValue(new Error("no disponible"));
    setDevice({ share, touch: true });
    render(<ShareButton {...props} />);

    fireEvent.click(screen.getByRole("button", { name: /compartir/i }));

    expect(await screen.findByRole("link", { name: /whatsapp/i })).toBeInTheDocument();
  });

  it("en la compu ofrece WhatsApp, Facebook y X con links simples al sitio público", () => {
    setDevice({ touch: false });
    render(<ShareButton {...props} />);
    const button = screen.getByRole("button", { name: /compartir/i });
    expect(button).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /whatsapp/i })).toHaveAttribute(
      "href",
      `https://wa.me/?text=${encodeURIComponent("Vela aromática")}%20${URL_ESCAPED}`,
    );
    expect(screen.getByRole("link", { name: /facebook/i }).getAttribute("href")).toContain(URL_ESCAPED);
    expect(screen.getByRole("link", { name: /^x$/i }).getAttribute("href")).toContain(URL_ESCAPED);
    for (const link of screen.getAllByRole("link")) expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("copia el link y avisa", async () => {
    setDevice({ touch: false });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<ShareButton {...props} />);

    fireEvent.click(screen.getByRole("button", { name: /compartir/i }));
    fireEvent.click(screen.getByRole("button", { name: /copiar link/i }));

    expect(await screen.findByText(/link copiado/i)).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith("https://homedecoamanda.com/productos/vela");
  });

  it("se cierra con Escape y devuelve el foco al botón", () => {
    setDevice({ touch: false });
    render(<ShareButton {...props} />);
    const button = screen.getByRole("button", { name: /compartir/i });
    fireEvent.click(button);

    fireEvent.keyDown(screen.getByRole("link", { name: /whatsapp/i }), { key: "Escape" });

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it("se cierra al tocar afuera", () => {
    setDevice({ touch: false });
    render(
      <div>
        <p>Afuera</p>
        <ShareButton {...props} />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: /compartir/i }));

    fireEvent.pointerDown(screen.getByText("Afuera"));

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

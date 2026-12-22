import { Share2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { absoluteUrl } from "@/lib/siteUrl";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  /** Ruta a compartir, por ejemplo "/productos/vela-aromatica". */
  path: string;
  /** Qué se comparte: acompaña al link en el mensaje. */
  title: string;
  label?: string;
  /** Hacia dónde se abre la lista. "above" para los que están al final de la página. */
  menu?: "below" | "above";
}

const ITEM_CLASS =
  "block w-full rounded-xl px-4 py-3 text-left text-base font-medium text-text transition-colors hover:bg-surface-alt";

/**
 * Comparte por el menú del teléfono, que incluye Instagram y las demás apps, o
 * con una lista de redes donde ese menú no existe. Son links simples: ninguna
 * red carga scripts en la tienda.
 */
export function ShareButton({ path, title, label = "Compartir", menu = "below" }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // El sitio público, no window.location: desde una vista previa también se comparte el link bueno.
  const url = absoluteUrl(path);
  const text = encodeURIComponent(title);
  const link = encodeURIComponent(url);
  const networks = [
    { name: "WhatsApp", href: `https://wa.me/?text=${text}%20${link}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${link}` },
    { name: "X", href: `https://twitter.com/intent/tweet?text=${text}&url=${link}` },
  ];

  useEffect(() => {
    if (!open) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open]);

  async function handleClick() {
    setCopyMessage("");
    // En la compu también puede existir navigator.share, pero su menú no ofrece las redes.
    if (typeof navigator.share !== "function" || !window.matchMedia("(pointer: coarse)").matches) {
      setOpen((value) => !value);
      return;
    }
    try {
      await navigator.share({ title, text: title, url });
    } catch (err) {
      // Cerrar el menú del teléfono sin elegir nada no es una falla.
      if (!(err instanceof DOMException && err.name === "AbortError")) setOpen(true);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyMessage("Link copiado.");
    } catch {
      setCopyMessage("No pudimos copiarlo. Copialo desde la barra de direcciones.");
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative w-fit"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        buttonRef.current?.focus();
      }}
    >
      <Button
        ref={buttonRef}
        type="button"
        variant="secondary"
        size="sm"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => void handleClick()}
      >
        <Share2 aria-hidden="true" className="size-4" />
        {label}
      </Button>

      {open && (
        <div
          id={menuId}
          className={cn(
            "absolute left-0 z-50 min-w-52 rounded-2xl border border-border bg-surface p-1.5 shadow-lg",
            menu === "above" ? "bottom-full mb-2" : "top-full mt-2",
          )}
        >
          {networks.map(({ name, href }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={ITEM_CLASS}>
              {name}
            </a>
          ))}
          <button type="button" onClick={() => void handleCopy()} className={ITEM_CLASS}>
            Copiar link
          </button>
          <p role="status" className="px-4 text-sm text-text-muted">
            {copyMessage}
          </p>
        </div>
      )}
    </div>
  );
}

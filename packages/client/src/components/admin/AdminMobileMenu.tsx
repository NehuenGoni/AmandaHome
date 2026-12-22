import { LogOut, Store, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { AdminNav } from "./AdminNav";

interface AdminMobileMenuProps {
  email?: string;
  onClose: () => void;
  onLogout: () => void;
}

/**
 * Menú del panel para pantallas chicas: un panel lateral con todas las
 * secciones, "Ver tienda" y "Salir". Se cierra con Escape, tocando el fondo o
 * al elegir una sección.
 */
export function AdminMobileMenu({ email, onClose, onLogout }: AdminMobileMenuProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <>
      <div data-testid="admin-menu-backdrop" onClick={onClose} className="fixed inset-0 z-50 bg-text/50 sm:hidden" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menú del panel"
        className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col gap-4 overflow-y-auto bg-surface p-4 shadow-xl sm:hidden"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-base text-text-muted">{email}</span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="flex size-12 shrink-0 items-center justify-center rounded-full text-text transition-colors hover:bg-surface-alt"
          >
            <X className="size-6" />
          </button>
        </div>

        <AdminNav onNavigate={onClose} className="flex" />

        <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
          <Link
            to="/"
            onClick={onClose}
            className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-lg font-medium text-text transition-colors hover:bg-surface-alt"
          >
            <Store className="size-6" /> Ver tienda
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-lg font-medium text-accent2-deep transition-colors hover:bg-surface-alt"
          >
            <LogOut className="size-6" /> Salir
          </button>
        </div>
      </div>
    </>
  );
}

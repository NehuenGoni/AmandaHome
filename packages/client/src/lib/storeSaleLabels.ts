import { STORE_PAYMENT_METHODS, type StorePaymentMethod, type StoreSaleStatus } from "@amanda/shared";
import { sortAlphabetically } from "./sortOptions";

export const PAYMENT_METHOD_LABELS: Record<StorePaymentMethod, string> = {
  cash: "Efectivo",
  debit: "Débito",
  credit: "Crédito",
  transfer: "Transferencia / QR",
};

/** Medios de pago en orden alfabético por su etiqueta, para mostrar en dropdowns. */
export const SORTED_PAYMENT_METHODS: StorePaymentMethod[] = sortAlphabetically(
  STORE_PAYMENT_METHODS,
  (method) => PAYMENT_METHOD_LABELS[method],
);

export const STORE_SALE_STATUS_LABELS: Record<StoreSaleStatus, string> = {
  completed: "Completada",
  partially_returned: "Devolución parcial",
  returned: "Devuelta",
  voided: "Anulada",
};

export const STORE_SALE_STATUS_TONES: Record<
  StoreSaleStatus,
  "support" | "warning" | "neutral" | "danger"
> = {
  completed: "support",
  partially_returned: "warning",
  returned: "neutral",
  voided: "danger",
};

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

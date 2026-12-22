/**
 * Pone en mayúscula la primera letra de un texto para mostrarlo (títulos, nombres).
 * Solo es presentación: lo guardado en la base no cambia. No toca el resto del texto.
 */
export function capitalizeFirst(text: string | null | undefined): string {
  if (!text) return "";
  return text.replace(/\S/, (letter) => letter.toLocaleUpperCase("es-AR"));
}

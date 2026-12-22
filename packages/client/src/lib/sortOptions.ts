// "base": ignora tildes y mayúsculas, pero la ñ sigue siendo una letra propia (después de la n).
const collator = new Intl.Collator("es-AR", { sensitivity: "base" });

interface SortAlphabeticallyOptions<T> {
  /** Opciones que quedan primeras, en su orden original (por ejemplo "Todos" o "Ninguna"). */
  pinFirst?: (item: T) => boolean;
}

/**
 * Ordena las opciones de un dropdown A–Z por su etiqueta visible, según el español
 * de Argentina. No modifica la lista recibida; las etiquetas equivalentes conservan
 * su orden original. Es solo para listas de datos: los dropdowns con un orden lógico
 * propio (estados de un pedido, por ejemplo) no se ordenan.
 */
export function sortAlphabetically<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  { pinFirst }: SortAlphabeticallyOptions<T> = {},
): T[] {
  const pinned = pinFirst ? items.filter(pinFirst) : [];
  const rest = pinFirst ? items.filter((item) => !pinFirst(item)) : [...items];
  return [...pinned, ...rest.sort((a, b) => collator.compare(getLabel(a), getLabel(b)))];
}

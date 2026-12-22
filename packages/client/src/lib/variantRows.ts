import { sortAlphabetically } from "./sortOptions";
import { capitalizeFirst } from "./text";

interface ProductLike {
  name: string;
  variants: readonly { attributeName: string; attributeValue: string }[];
}

export interface VariantRow<P extends ProductLike> {
  product: P;
  variant: P["variants"][number];
}

/**
 * Una fila por variante, ordenadas A–Z por producto (con el nombre tal como se
 * muestra) y, dentro de cada producto, por la etiqueta de la variante. Es solo el
 * orden de la lista: lo que se elige y se guarda no cambia.
 */
export function sortedVariantRows<P extends ProductLike>(products: readonly P[]): Array<VariantRow<P>> {
  return sortAlphabetically(products, (product) => capitalizeFirst(product.name)).flatMap((product) =>
    sortAlphabetically(product.variants, (variant) => `${variant.attributeName}: ${variant.attributeValue}`).map(
      (variant) => ({ product, variant }),
    ),
  );
}

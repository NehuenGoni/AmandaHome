import type { PublicProduct } from "@amanda/shared";
import { motion } from "framer-motion";
import { ImageOff } from "lucide-react";
import { Link } from "react-router-dom";
import { PriceTag } from "@/components/ui/PriceTag";
import { cloudinaryUrl } from "@/lib/cloudinaryUrl";
import { getMinPrice, getTotalStock, hasPriceRange } from "@/lib/productPricing";
import { capitalizeFirst } from "@/lib/text";

export function ProductCard({ product }: { product: PublicProduct }) {
  const image = product.images[0];
  const outOfStock = getTotalStock(product) <= 0;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
      <Link
        to={`/productos/${product.slug}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
      >
        <div className="relative aspect-square overflow-hidden bg-surface-alt">
          {image ? (
            <img
              src={cloudinaryUrl(image.url, { width: 600 })}
              alt={image.alt ?? product.name}
              width={600}
              height={600}
              loading="lazy"
              className="size-full object-cover object-center"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-text-muted">
              <ImageOff className="size-8" />
            </div>
          )}
          {outOfStock && (
            <span className="absolute left-3 top-3 rounded-full bg-text px-3 py-1 text-sm font-medium text-bg">
              Sin stock
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-5">
          <p className="font-display text-xl leading-snug text-text">{capitalizeFirst(product.name)}</p>
          <p className="text-lg font-semibold text-accent-deep">
            {hasPriceRange(product) && <span className="text-text-muted">Desde </span>}
            <PriceTag cents={getMinPrice(product)} />
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

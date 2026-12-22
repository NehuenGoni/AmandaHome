import type { PublicProduct } from "@amanda/shared";
import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { useProduct } from "@/hooks/useProduct";
import ProductDetail from "./ProductDetail.js";

vi.mock("@/hooks/useProduct");
vi.mock("@/hooks/useCategories", () => ({ useCategories: () => ({ categories: [] }) }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ addItem: vi.fn() }) }));
vi.mock("@/lib/analytics", () => ({ trackAddToCart: vi.fn(), trackViewItem: vi.fn() }));

const product: PublicProduct = {
  _id: "1",
  name: "vela aromática",
  slug: "vela-aromatica",
  category: "cat-1",
  tags: [],
  isActive: true,
  isFeatured: false,
  images: [],
  variants: [
    { sku: "VELA-1", attributeName: "Color", attributeValue: "Verde", price: 250000, stock: 5, lowStockThreshold: 1 },
  ],
  createdAt: "",
  updatedAt: "",
};

describe("ProductDetail", () => {
  it("muestra el título con mayúscula inicial aunque el nombre esté guardado en minúscula", () => {
    vi.mocked(useProduct).mockReturnValue({ product, isLoading: false, error: null } as ReturnType<typeof useProduct>);
    render(
      <HelmetProvider>
        <MemoryRouter>
          <ProductDetail />
        </MemoryRouter>
      </HelmetProvider>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Vela aromática" })).toBeInTheDocument();
  });

  it("ofrece compartir el producto", () => {
    vi.mocked(useProduct).mockReturnValue({ product, isLoading: false, error: null } as ReturnType<typeof useProduct>);
    render(
      <HelmetProvider>
        <MemoryRouter>
          <ProductDetail />
        </MemoryRouter>
      </HelmetProvider>,
    );
    expect(screen.getByRole("button", { name: /compartir/i })).toBeInTheDocument();
  });
});

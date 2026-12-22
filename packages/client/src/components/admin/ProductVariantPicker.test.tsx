import type { Product } from "@amanda/shared";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProductVariantPicker } from "./ProductVariantPicker.js";

const variant = (sku: string, attributeValue: string) => ({
  sku,
  attributeName: "Color",
  attributeValue,
  price: 250000,
  stock: 3,
  lowStockThreshold: 1,
});

const products = [
  { _id: "1", name: "velas aromáticas", variants: [variant("V-VERDE", "Verde"), variant("V-AZUL", "azul")] },
  { _id: "2", name: "Almohadones", variants: [variant("A-ROJO", "Rojo")] },
] as unknown as Product[];

vi.mock("@/hooks/admin/useAdminProducts", () => ({
  useAdminProducts: () => ({ data: { items: products } }),
}));

describe("ProductVariantPicker", () => {
  it("lista los resultados en orden alfabético por producto y, dentro de cada uno, por variante", async () => {
    const user = userEvent.setup();
    render(<ProductVariantPicker value={null} onChange={vi.fn()} onClear={vi.fn()} />);

    await user.type(screen.getByPlaceholderText("Buscar producto…"), "a");

    const rows = screen.getAllByRole("button").map((b) => b.textContent ?? "");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain("Almohadones");
    expect(rows[1]).toContain("Velas aromáticas");
    expect(rows[1]).toContain("azul");
    expect(rows[2]).toContain("Velas aromáticas");
    expect(rows[2]).toContain("Verde");
  });

  it("al elegir una fila devuelve ese producto y esa variante, sin importar el orden mostrado", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ProductVariantPicker value={null} onChange={onChange} onClear={vi.fn()} />);
    await user.type(screen.getByPlaceholderText("Buscar producto…"), "a");

    await user.click(screen.getAllByRole("button")[0]!);

    expect(onChange).toHaveBeenCalledWith({ product: products[1], variant: products[1]!.variants[0] });
  });
});

import type { Product } from "@amanda/shared";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PosProductSearch } from "./PosProductSearch.js";

const variant = (sku: string, attributeValue: string) => ({
  sku,
  attributeName: "Color",
  attributeValue,
  price: 250000,
  stock: 3,
  lowStockThreshold: 1,
});

const products = [
  { _id: "1", name: "velas aromáticas", images: [], variants: [variant("V-VERDE", "Verde"), variant("V-AZUL", "Azul")] },
  { _id: "2", name: "Almohadones", images: [], variants: [variant("A-ROJO", "Rojo")] },
] as unknown as Product[];

vi.mock("@/hooks/admin/useAdminProducts", () => ({
  useAdminProducts: () => ({ data: { items: products } }),
}));

describe("PosProductSearch", () => {
  it("lista los resultados en orden alfabético por producto y, dentro de cada uno, por variante", async () => {
    const user = userEvent.setup();
    render(<PosProductSearch onSelect={vi.fn()} />);

    await user.type(screen.getByLabelText("Escanear código o buscar producto"), "a");

    const rows = await screen.findAllByRole("button");
    const texts = rows.map((b) => b.textContent ?? "");
    expect(texts).toHaveLength(3);
    expect(texts[0]).toContain("Almohadones");
    expect(texts[1]).toContain("Azul");
    expect(texts[2]).toContain("Verde");
  });

  it("al elegir una fila agrega esa variante, sin importar el orden mostrado", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<PosProductSearch onSelect={onSelect} />);
    await user.type(screen.getByLabelText("Escanear código o buscar producto"), "a");

    await user.click((await screen.findAllByRole("button"))[0]!);

    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ productId: "2", variantSku: "A-ROJO" }));
  });
});

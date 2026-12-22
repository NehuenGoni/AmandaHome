import type { Category } from "@amanda/shared";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProductForm } from "./ProductForm.js";

function optionLabels(name: string | RegExp): string[] {
  return within(screen.getByRole("combobox", { name })).getAllByRole("option").map((o) => o.textContent ?? "");
}

const category = (_id: string, name: string): Category => ({
  _id,
  name,
  slug: _id,
  parent: null,
  order: 0,
  isActive: true,
  createdAt: "",
  updatedAt: "",
});

vi.mock("@/hooks/admin/useAdminCategories", () => ({
  useAdminCategories: () => ({
    categories: [category("1", "velas"), category("2", "Textiles"), category("3", "cerámica")],
  }),
}));

describe("ProductForm", () => {
  it("ofrece las categorías en orden alfabético después de 'Seleccionar…'", () => {
    render(<ProductForm onSubmit={vi.fn()} />);

    expect(optionLabels("Categoría")).toEqual(["Seleccionar…", "Cerámica", "Textiles", "Velas"]);
  });
});

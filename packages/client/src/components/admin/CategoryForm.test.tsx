import type { Category } from "@amanda/shared";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CategoryForm } from "./CategoryForm.js";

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

describe("CategoryForm", () => {
  it("ofrece las categorías padre en orden alfabético, con 'Ninguna' primero y sin la propia", () => {
    const categories = [category("1", "textiles"), category("2", "Almohadones"), category("3", "ñandú"), category("4", "Velas")];
    render(
      <CategoryForm categories={categories} initialValue={categories[3]} onSubmit={vi.fn()} onCancel={vi.fn()} />,
    );

    expect(optionLabels(/categoría padre/i)).toEqual(["Ninguna", "Almohadones", "Ñandú", "Textiles"]);
  });
});

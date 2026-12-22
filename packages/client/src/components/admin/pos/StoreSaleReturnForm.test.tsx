import type { StoreSale } from "@amanda/shared";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StoreSaleReturnForm } from "./StoreSaleReturnForm.js";

function optionLabels(name: string | RegExp): string[] {
  return within(screen.getByRole("combobox", { name })).getAllByRole("option").map((o) => o.textContent ?? "");
}

const sale = {
  _id: "s1",
  saleNumber: 1,
  paymentMethod: "cash",
  status: "completed",
  returns: [],
  items: [
    {
      product: "p1",
      productName: "Vela",
      variantSku: "VELA-1",
      attributeName: "Color",
      attributeValue: "Verde",
      unitPrice: 250000,
      quantity: 2,
      discount: 0,
      subtotal: 500000,
    },
  ],
} as unknown as StoreSale;

describe("StoreSaleReturnForm", () => {
  it("ofrece los medios de reintegro en orden alfabético", () => {
    render(<StoreSaleReturnForm sale={sale} onReturned={vi.fn()} />);

    expect(optionLabels("Reintegrar por")).toEqual(["Crédito", "Débito", "Efectivo", "Transferencia / QR"]);
  });
});

import type { Order } from "@amanda/shared";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OrderStatusForm } from "./OrderStatusForm.js";

function optionLabels(name: string | RegExp): string[] {
  return within(screen.getByRole("combobox", { name })).getAllByRole("option").map((o) => o.textContent ?? "");
}

describe("OrderStatusForm", () => {
  it("mantiene los estados en su orden lógico del flujo del pedido, no alfabético", () => {
    render(<OrderStatusForm order={{ status: "pending" } as Order} onSubmit={vi.fn()} />);

    expect(optionLabels("Estado")).toEqual([
      "Pendiente de pago",
      "Confirmado",
      "En preparación",
      "Enviado",
      "Entregado",
      "Cancelado",
    ]);
  });
});

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AddressForm } from "./AddressForm.js";

function optionLabels(name: string | RegExp): string[] {
  return within(screen.getByRole("combobox", { name })).getAllByRole("option").map((o) => o.textContent ?? "");
}

describe("AddressForm", () => {
  it("ofrece las provincias en orden alfabético después del texto inicial", () => {
    render(<AddressForm onSubmit={vi.fn()} onCancel={vi.fn()} />);

    const labels = optionLabels("Provincia");

    expect(labels[0]).toBe("Elegí una provincia");
    const provinces = labels.slice(1);
    expect(provinces).toEqual([...provinces].sort((a, b) => a.localeCompare(b, "es-AR", { sensitivity: "base" })));
    expect(provinces.slice(0, 3)).toEqual(["Buenos Aires", "Catamarca", "Chaco"]);
    expect(provinces).toHaveLength(24);
  });
});

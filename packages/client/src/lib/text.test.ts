import { describe, expect, it } from "vitest";
import { capitalizeFirst } from "./text";

describe("capitalizeFirst", () => {
  it("pone en mayúscula solo la primera letra", () => {
    expect(capitalizeFirst("maceta de barro")).toBe("Maceta de barro");
  });

  it("deja igual un texto que ya empieza con mayúscula, sin tocar el resto", () => {
    expect(capitalizeFirst("Almohadón de LINO")).toBe("Almohadón de LINO");
  });

  it("maneja letras con tilde y la ñ", () => {
    expect(capitalizeFirst("ñandú decorativo")).toBe("Ñandú decorativo");
    expect(capitalizeFirst("árbol de mesa")).toBe("Árbol de mesa");
  });

  it("ignora los espacios al inicio al decidir la primera letra", () => {
    expect(capitalizeFirst("  vela aromática")).toBe("  Vela aromática");
  });

  it("devuelve vacío para vacío, null o undefined", () => {
    expect(capitalizeFirst("")).toBe("");
    expect(capitalizeFirst(null)).toBe("");
    expect(capitalizeFirst(undefined)).toBe("");
  });
});

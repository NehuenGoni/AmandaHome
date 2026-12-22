import { describe, expect, it } from "vitest";
import { sortAlphabetically } from "./sortOptions";

const label = (item: { name: string }) => item.name;
const names = (items: Array<{ name: string }>) => items.map((i) => i.name);
const named = (...values: string[]) => values.map((name) => ({ name }));

describe("sortAlphabetically", () => {
  it("ordena A–Z por la etiqueta visible", () => {
    const sorted = sortAlphabetically(named("Tucumán", "Salta", "Mendoza"), label);
    expect(names(sorted)).toEqual(["Mendoza", "Salta", "Tucumán"]);
  });

  it("ignora tildes y mayúsculas al comparar", () => {
    const sorted = sortAlphabetically(named("Buenos Aires", "Ávila", "córdoba", "Chaco"), label);
    expect(names(sorted)).toEqual(["Ávila", "Buenos Aires", "Chaco", "córdoba"]);
  });

  it("compara letra por letra: Córdoba va antes que Corrientes", () => {
    const sorted = sortAlphabetically(named("Corrientes", "Córdoba"), label);
    expect(names(sorted)).toEqual(["Córdoba", "Corrientes"]);
  });

  it("ubica la ñ después de la n", () => {
    const sorted = sortAlphabetically(named("Ñandú", "Olla", "Nube", "Zapato"), label);
    expect(names(sorted)).toEqual(["Nube", "Ñandú", "Olla", "Zapato"]);
  });

  it("deja primeras las opciones fijadas, en su orden original, y ordena el resto", () => {
    const items = named("Todos", "Transferencia", "Débito", "Efectivo", "Crédito");
    const sorted = sortAlphabetically(items, label, { pinFirst: (i) => i.name === "Todos" });
    expect(names(sorted)).toEqual(["Todos", "Crédito", "Débito", "Efectivo", "Transferencia"]);
  });

  it("mantiene entre sí el orden original de las opciones fijadas", () => {
    const items = named("Ninguna", "Beta", "Todos", "Alfa");
    const sorted = sortAlphabetically(items, label, { pinFirst: (i) => i.name === "Ninguna" || i.name === "Todos" });
    expect(names(sorted)).toEqual(["Ninguna", "Todos", "Alfa", "Beta"]);
  });

  it("no modifica el arreglo recibido", () => {
    const items = named("B", "A");
    const copy = [...items];
    sortAlphabetically(items, label);
    expect(items).toEqual(copy);
  });

  it("devuelve una lista vacía para una lista vacía", () => {
    expect(sortAlphabetically([], label)).toEqual([]);
  });

  it("conserva el orden original entre etiquetas equivalentes", () => {
    const items = [
      { name: "vela", id: 1 },
      { name: "Vela", id: 2 },
    ];
    expect(sortAlphabetically(items, label).map((i) => i.id)).toEqual([1, 2]);
  });
});

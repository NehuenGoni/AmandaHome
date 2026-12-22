import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AdminLayout } from "./AdminLayout.js";

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { role: "admin", email: "admin@example.com" },
    isAuthenticated: true,
    isLoading: false,
    logout: vi.fn(),
  }),
}));
vi.mock("@/components/ui/ThemeToggle", () => ({ ThemeToggle: () => null }));

const SECCIONES = [
  "Dashboard",
  "Punto de venta",
  "Caja",
  "Ventas del local",
  "Productos",
  "Categorías",
  "Pedidos",
  "Inventario",
  "Envíos",
  "Compras a proveedores",
  "Administradores",
];

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<p>Contenido del dashboard</p>} />
          <Route path="productos" element={<p>Contenido de productos</p>} />
        </Route>
        <Route path="/" element={<p>Tienda</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("AdminLayout en pantallas chicas", () => {
  it("el menú está cerrado al entrar y el botón avisa que está colapsado", () => {
    renderAdmin();
    const boton = screen.getByRole("button", { name: "Abrir menú" });
    expect(boton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog", { name: "Menú del panel" })).not.toBeInTheDocument();
  });

  it("al abrirlo muestra todas las secciones, Ver tienda, Salir y el mail", async () => {
    const user = userEvent.setup();
    renderAdmin();

    await user.click(screen.getByRole("button", { name: "Abrir menú" }));

    const menu = screen.getByRole("dialog", { name: "Menú del panel" });
    for (const seccion of SECCIONES) {
      expect(within(menu).getByRole("link", { name: seccion })).toBeInTheDocument();
    }
    expect(within(menu).getByRole("link", { name: "Ver tienda" })).toBeInTheDocument();
    expect(within(menu).getByRole("button", { name: "Salir" })).toBeInTheDocument();
    expect(within(menu).getByText("admin@example.com")).toBeInTheDocument();
  });

  it("elegir una sección navega y cierra el menú", async () => {
    const user = userEvent.setup();
    renderAdmin();
    await user.click(screen.getByRole("button", { name: "Abrir menú" }));

    await user.click(within(screen.getByRole("dialog", { name: "Menú del panel" })).getByRole("link", { name: "Productos" }));

    expect(screen.getByText("Contenido de productos")).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Menú del panel" })).not.toBeInTheDocument();
  });

  it("Escape cierra el menú y devuelve el foco al botón", async () => {
    const user = userEvent.setup();
    renderAdmin();
    const boton = screen.getByRole("button", { name: "Abrir menú" });
    await user.click(boton);

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog", { name: "Menú del panel" })).not.toBeInTheDocument();
    expect(boton).toHaveFocus();
  });

  it("tocar afuera (el fondo) cierra el menú", async () => {
    const user = userEvent.setup();
    renderAdmin();
    await user.click(screen.getByRole("button", { name: "Abrir menú" }));

    await user.click(screen.getByTestId("admin-menu-backdrop"));

    expect(screen.queryByRole("dialog", { name: "Menú del panel" })).not.toBeInTheDocument();
  });
});

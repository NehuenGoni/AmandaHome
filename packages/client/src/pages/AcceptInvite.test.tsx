import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@/contexts/AuthContext";
import * as authApi from "@/lib/authApi";
import AcceptInvite from "./AcceptInvite.js";

vi.mock("@/lib/authApi");

describe("AcceptInvite", () => {
  it("ofrece mostrar la contraseña", () => {
    vi.mocked(authApi.refresh).mockRejectedValue(new Error("sin sesión"));
    render(
      <MemoryRouter initialEntries={["/accept-invite?token=abc"]}>
        <AuthProvider>
          <AcceptInvite />
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Mostrar contraseña" })).toBeInTheDocument();
  });
});

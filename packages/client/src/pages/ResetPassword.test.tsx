import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import ResetPassword from "./ResetPassword.js";

describe("ResetPassword", () => {
  it("ofrece mostrar la contraseña", () => {
    render(
      <MemoryRouter initialEntries={["/reset-password?token=abc"]}>
        <ResetPassword />
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Mostrar contraseña" })).toBeInTheDocument();
  });
});

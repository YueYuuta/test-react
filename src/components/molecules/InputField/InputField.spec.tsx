import { render, screen } from "@testing-library/react";
import { InputField } from "./InputField";

describe("InputField", () => {
  test("renderiza Label y asocia con el input", () => {
    render(<InputField label="Nombre" placeholder="Tu nombre" />);
    const input = screen.getByLabelText("Nombre");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("placeholder", "Tu nombre");
  });

  test("muestra ErrorMessage y marca aria-invalid cuando hay error", () => {
    render(<InputField label="Email" error="Formato inválido" />);
    const input = screen.getByLabelText("Email");
    const msg = screen.getByText("Formato inválido");
    expect(input).toHaveAttribute("aria-invalid", "true");
    // chequea el enlace accesible
    const describedBy = input.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(msg).toHaveAttribute("id", describedBy!);
  });

  test("acepta props nativas (type, required, disabled)", () => {
    render(<InputField label="Clave" type="password" required disabled />);
    const input = screen.getByLabelText("Clave") as HTMLInputElement;
    expect(input.type).toBe("password");
    expect(input).toBeRequired();
    expect(input).toBeDisabled();
  });
});

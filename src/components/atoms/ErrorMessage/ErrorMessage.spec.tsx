import { render, screen } from "@testing-library/react";
import { ErrorMessage } from "./ErrorMessage";

describe("ErrorMessage", () => {
  test("renderiza el texto del error", () => {
    render(<ErrorMessage>Campo obligatorio</ErrorMessage>);
    expect(screen.getByText("Campo obligatorio")).toBeInTheDocument();
  });

  test("expone role=alert y aria-live=polite (accesibilidad)", () => {
    render(<ErrorMessage>Ups</ErrorMessage>);
    const msg = screen.getByText("Ups");
    expect(msg).toHaveAttribute("role", "alert");
    expect(msg).toHaveAttribute("aria-live", "polite");
  });

  test("puede enlazarse con un input mediante aria-describedby", () => {
    render(
      <>
        <label htmlFor="email">Email</label>
        <input id="email" aria-describedby="email__msg" />
        <ErrorMessage id="email__msg">Formato inválido</ErrorMessage>
      </>
    );

    const input = screen.getByLabelText(/email/i);
    expect(input).toHaveAttribute("aria-describedby", "email__msg");
    expect(screen.getByText("Formato inválido")).toBeInTheDocument();
  });
});

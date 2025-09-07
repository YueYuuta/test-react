import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  test("renderiza el texto", () => {
    render(<Button variant="secondary">Cancelar</Button>);
    expect(screen.getByRole("button", { name: /cancelar/i })).toBeInTheDocument();
  });

  test("aplica disabled y evita clicks", () => {
    const onClick = jest.fn();
    render(<Button variant="primary" disabled onClick={onClick}>Confirmar</Button>);
    const btn = screen.getByRole("button", { name: /confirmar/i });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  test("dispara onClick cuando está habilitado", () => {
    const onClick = jest.fn();
    render(<Button variant="secondary" onClick={onClick}>Cancelar</Button>);
    fireEvent.click(screen.getByRole("button", { name: /cancelar/i }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

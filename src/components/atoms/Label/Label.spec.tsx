import { render, screen } from "@testing-library/react";
import { LabelCustom } from "./Label";

describe("LabelCustom", () => {
  test("renderiza el texto del label", () => {
    render(<LabelCustom>Nombre</LabelCustom>);
    expect(screen.getByText("Nombre")).toBeInTheDocument();
  });

  test("muestra el asterisco cuando requiredMark es true", () => {
    render(<LabelCustom requiredMark>Nombre</LabelCustom>);
    // El asterisco es aria-hidden; validamos que existe visualmente
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  test("se asocia correctamente al input mediante htmlFor", () => {
    render(
      <>
        <LabelCustom htmlFor="nombre">Nombre</LabelCustom>
        <input id="nombre" />
      </>
    );
    // getByLabelCustomText usa la asociación label[for] -> input#id
    const input = screen.getByLabelText("Nombre");
    expect(input).toBeInTheDocument();
    expect(input.tagName.toLowerCase()).toBe("input");
  });

  test("acepta className adicional y lo combina", () => {
    const { container } = render(<LabelCustom className="u-test">Campo</LabelCustom>);
    const label = container.querySelector("label");
    expect(label).toHaveClass("c-label");
    expect(label).toHaveClass("u-test");
  });

  test("propaga atributos extra del label (por ejemplo, title)", () => {
    const { container } = render(<LabelCustom title="ayuda">Campo</LabelCustom>);
    const label = container.querySelector("label");
    expect(label).toHaveAttribute("title", "ayuda");
  });
});

// src/components/organisms/RegistrationForm/RegistrationForm.spec.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { RegistrationForm } from "./RegistrationForm";
import type { RegistrationFormValues } from "./RegistrationForm";

describe("RegistrationForm (organism)", () => {
  test("renderiza campos y botones básicos", () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    // textboxes (no date)
    expect(screen.getByRole("textbox", { name: /^id$/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /^nombre$/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /^descripción$/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /logo/i })).toBeInTheDocument();

    // date por label (regex tolerante al acento)
    expect(screen.getByLabelText(/fecha liberaci[óo]n/i)).toBeInTheDocument();

    const review = screen.getByLabelText(/fecha revisi[óo]n/i);
    expect(review).toBeInTheDocument();
    expect(review).toBeDisabled();

    // botones
    expect(screen.getByRole("button", { name: /reiniciar/i })).toBeInTheDocument();
    const submitBtn = screen.getByRole("button", { name: /enviar/i });
    expect(submitBtn).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();
  });

  test("muestra error reactivo cuando el ID no cumple el patrón", async () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    const id = screen.getByRole("textbox", { name: /^id$/i });
    fireEvent.change(id, { target: { value: "abc" } });

    expect(await screen.findByText(/id no válido/i)).toBeInTheDocument();
  });

  test("habilita 'Enviar' cuando todo es válido y llama onSubmit con los valores", async () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    // completar válidos (textboxes)
    fireEvent.change(screen.getByRole("textbox", { name: /^id$/i }), {
      target: { value: "123" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /^nombre$/i }), {
      target: { value: "Tarjeta Crédito" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /^descripción$/i }), {
      target: { value: "Producto de prueba" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /logo/i }), {
      target: { value: "https://ejemplo.com/logo.png" },
    });

    // fecha liberación (date) por label tolerante
    const release = "2023-02-22";
    const releaseInput = screen.getByLabelText(/fecha liberaci[óo]n/i);
    fireEvent.change(releaseInput, { target: { value: release } });

    // esperar cálculo de fecha revisión (+1 año)
    const expectedReview = (() => {
      const d = new Date(release);
      d.setFullYear(d.getFullYear() + 1);
      return d.toISOString().slice(0, 10);
    })();

    await waitFor(() => {
      const review = screen.getByLabelText(/fecha revisi[óo]n/i) as HTMLInputElement;
      expect(review.value).toBe(expectedReview);
    });

    // enviar habilitado
    const submitBtn = screen.getByRole("button", { name: /enviar/i });
    await waitFor(() => expect(submitBtn).not.toBeDisabled());

    fireEvent.click(submitBtn);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));

    const sent = onSubmit.mock.calls[0][0] as RegistrationFormValues;
    expect(sent).toMatchObject({
      id: "123",
      name: "Tarjeta Crédito",
      description: "Producto de prueba",
      logo: "https://ejemplo.com/logo.png",
      releaseDate: release,
      reviewDate: expectedReview,
    });
  });

  test("el botón Reiniciar limpia los campos", async () => {
    const onSubmit = jest.fn();
    render(<RegistrationForm onSubmit={onSubmit} />);

    const nameInput = screen.getByRole("textbox", { name: /^nombre$/i }) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "ABC" } });
    expect(nameInput.value).toBe("ABC");

    fireEvent.click(screen.getByRole("button", { name: /reiniciar/i }));
    await waitFor(() => expect(nameInput.value).toBe(""));
  });
});

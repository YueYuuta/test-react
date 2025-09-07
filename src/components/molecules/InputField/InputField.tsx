import React, { forwardRef } from "react";
import { LabelCustom as Label } from "../../atoms/Label/Label";
import { ErrorMessage } from "../../atoms/ErrorMessage/ErrorMessage";
import "./InputField.scss";

export type InputFieldStatus = "loading" | "success" | "error" | undefined;

export type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  requiredMark?: boolean;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  status?: InputFieldStatus; // ← NUEVO
};

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  function InputField(
    {
      label,
      error,
      requiredMark,
      size = "md",
      fullWidth = true,
      status,
      id,
      className,
      ...rest
    },
    ref
  ) {
    const inputId = id ?? `if-«${Math.random().toString(36).slice(2, 6)}»`;
    const errorId = error ? `${inputId}-err` : undefined;

    const classes = [
      "c-input-field",
      fullWidth && "is-fullwidth",
      `c-input-field--${size}`,
      error && "c-input-field--invalid",
      rest.disabled && "c-input-field--disabled",
      status && "c-input-field--has-status", // ← NUEVO
      className,
    ]
      .filter(Boolean)
      .join(" ");

    // Íconos inline (sin dependencias)
    const Spinner = () => <span className="c-input-field__spinner" aria-hidden />;
    const Check = () => (
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
        <path d="M7.5 13.5l-3-3 1.4-1.4 1.6 1.6 6-6 1.4 1.4-7.4 7.4z" fill="currentColor" />
      </svg>
    );
    const Cross = () => (
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
        <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );

    return (
      <div className={classes} data-status={status}>
        <Label className="c-input-field__label" htmlFor={inputId} requiredMark={requiredMark}>
          {label}
        </Label>

        <div className="c-input-field__controlWrap">
          <input
            id={inputId}
            ref={ref}
            className="c-input-field__control"
            aria-invalid={Boolean(error)}
            aria-errormessage={errorId}
            aria-busy={status === "loading" ? true : undefined}
            disabled={status === "loading" || rest.disabled}
            {...rest}
          />

          {status === "loading" && (
            <span className="c-input-field__status" title="Verificando">
              <Spinner />
            </span>
          )}
          {status === "success" && (
            <span className="c-input-field__status c-input-field__status--success" title="Disponible">
              <Check />
            </span>
          )}
          {status === "error" && (
            <span className="c-input-field__status c-input-field__status--error" title="No disponible">
              <Cross />
            </span>
          )}
        </div>

        {error && <ErrorMessage id={errorId}>{error}</ErrorMessage>}
      </div>
    );
  }
);

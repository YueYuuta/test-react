import "./ErrorMessage.scss";

export interface ErrorMessageProps
  extends React.HTMLAttributes<HTMLParagraphElement> {
  /** id para enlazar con aria-describedby del input */
  id?: string;
}

/**
 * Átomo: ErrorMessage
 * - Responsabilidad única: mostrar un mensaje de error accesible
 * - A11y: role="alert" + aria-live="polite" para anunciar cambios
 */
export function ErrorMessage({
  className,
  children,
  ...rest
}: ErrorMessageProps) {
  const classes = ["c-error-message", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <p
      className={classes}
      role="alert"
      aria-live="polite"
      {...rest}
    >
      {children}
    </p>
  );
}

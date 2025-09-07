import "./Button.scss";

export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  disabled,
  loading = false,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = [
    "c-btn",
    `c-btn--${variant}`,
    `c-btn--${size}`,
    fullWidth && "is-fullwidth",
    loading && "is-loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && (
        <span className="c-btn__spinner" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 2a6 6 0 110 12 6 6 0 010-12z" opacity="0.3"/>
            <path d="M10 2a8 8 0 018 8h-2a6 6 0 00-6-6V2z">
              <animateTransform
                attributeName="transform"
                type="rotate"
                dur="1s"
                repeatCount="indefinite"
                values="0 10 10;360 10 10"
              />
            </path>
          </svg>
        </span>
      )}
      <span className="c-btn__label">{children}</span>
    </button>
  );
}

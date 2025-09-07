import "./Label.scss";

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  requiredMark?: boolean;
};

export function LabelCustom({ requiredMark, className, children, ...rest }: LabelProps) {
  const classes = ["c-label", className ?? ""].filter(Boolean).join(" ");
  return (
    <label className={classes} {...rest}>
      <span className="c-label__text">{children}</span>
      {requiredMark && <span className="c-label__required" aria-hidden>*</span>}
    </label>
  );
}

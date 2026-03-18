export function PrimaryCTA({
  label = "Get Ingredients",
  onClick,
  disabled = false,
  className = "",
}) {
  const mergedClassName = ["primary-cta", className].filter(Boolean).join(" ");

  return (
    <button
      type="button"
      className={mergedClassName}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}

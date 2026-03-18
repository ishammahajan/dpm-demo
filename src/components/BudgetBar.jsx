import { theme } from "../styles/theme";

function clampPercentage(value) {
  if (Number.isNaN(value)) {
    return 0;
  }

  if (value < 0) {
    return 0;
  }

  if (value > 100) {
    return 100;
  }

  return value;
}

export function BudgetBar({
  spent = 0,
  limit = 1,
  currency = "Rs ",
  label = "Monthly Grocery Budget",
  className = "",
}) {
  const safeLimit = limit > 0 ? limit : 1;
  const progressValue = clampPercentage((spent / safeLimit) * 100);
  const mergedClassName = ["budget-bar", className].filter(Boolean).join(" ");

  return (
    <section className={mergedClassName} aria-label={label}>
      <div className="budget-row">
        <p className="budget-label">{label}</p>
        <p className="budget-value">
          {currency}
          {spent.toLocaleString("en-IN")} / {currency}
          {safeLimit.toLocaleString("en-IN")}
        </p>
      </div>

      <div
        className="budget-track"
        role="progressbar"
        aria-valuenow={progressValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="budget-fill"
          style={{
            width: `${progressValue}%`,
            background: theme.gradients.budgetFill,
          }}
        />
      </div>
    </section>
  );
}

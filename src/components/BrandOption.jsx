function getFormattedPrice(price, currency) {
  if (!Number.isFinite(price) || price < 0) {
    return "N/A";
  }

  return `${currency}${price.toLocaleString("en-IN")}`;
}

export function BrandOption({
  brandName,
  brandQty,
  price,
  currency = "₹",
  isSelected = false,
  isCheapest = false,
  onSelect = () => {},
}) {
  const resolvedBrandName =
    typeof brandName === "string" && brandName.trim()
      ? brandName.trim()
      : "Brand";
  const resolvedBrandQty =
    typeof brandQty === "string" && brandQty.trim() ? brandQty.trim() : "";
  const isPriceSelectable = Number.isFinite(price) && price >= 0;
  const classNames = [
    "brand-option-chip",
    isSelected ? "is-selected" : "",
    isCheapest ? "is-cheapest" : "",
    !isPriceSelectable ? "is-disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classNames}
      onClick={onSelect}
      disabled={!isPriceSelectable}
      aria-pressed={isSelected}
      aria-label={`${resolvedBrandName} ${resolvedBrandQty} ${getFormattedPrice(price, currency)}`.trim()}
    >
      <span className="brand-option-copy">
        <span className="brand-option-name">
          {resolvedBrandName}
        </span>
        {resolvedBrandQty ? (
          <span className="brand-option-qty">{resolvedBrandQty}</span>
        ) : null}

        <span className="brand-option-badges">
          {isCheapest ? (
            <span className="brand-option-badge brand-best-price-pill is-cheapest">
              Best Price
            </span>
          ) : null}
          {isSelected ? (
            <span className="brand-option-badge is-selected">
              Selected
            </span>
          ) : null}
        </span>
      </span>
      <span className="brand-option-value">
        {getFormattedPrice(price, currency)}
      </span>
    </button>
  );
}

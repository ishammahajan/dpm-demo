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
    "platform-price-chip",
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
      <span className="brand-option-copy platform-price-copy">
        <span className="brand-option-name platform-price-name">
          {resolvedBrandName}
        </span>
        {resolvedBrandQty ? (
          <span className="brand-option-qty">{resolvedBrandQty}</span>
        ) : null}

        <span className="brand-option-badges platform-price-badges">
          {isCheapest ? (
            <span className="brand-option-badge is-cheapest platform-price-badge">
              Best Price
            </span>
          ) : null}
          {isSelected ? (
            <span className="brand-option-badge is-selected platform-price-badge">
              Selected
            </span>
          ) : null}
        </span>
      </span>
      <span className="brand-option-value platform-price-value">
        {getFormattedPrice(price, currency)}
      </span>
    </button>
  );
}

export function PlatformPrice({
  platform,
  price,
  currency = "₹",
  isSelected = false,
  isCheapest = false,
  onSelect = () => {},
}) {
  return (
    <BrandOption
      brandName={platform}
      brandQty=""
      price={price}
      currency={currency}
      isSelected={isSelected}
      isCheapest={isCheapest}
      onSelect={() => onSelect(platform)}
    />
  );
}

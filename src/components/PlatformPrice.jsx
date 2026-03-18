import { platformDisplayNames } from "../data/constants";

function getFormattedPrice(price, currency) {
  if (!Number.isFinite(price) || price < 0) {
    return "N/A";
  }

  return `${currency}${price.toLocaleString("en-IN")}`;
}

export function PlatformPrice({
  platform,
  price,
  currency = "₹",
  isSelected = false,
  isCheapest = false,
  onSelect = () => {},
}) {
  const displayName = platformDisplayNames?.[platform] || platform;
  const isPriceSelectable = Number.isFinite(price) && price >= 0;
  const classNames = [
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
      onClick={() => onSelect(platform)}
      disabled={!isPriceSelectable}
      aria-pressed={isSelected}
      aria-label={`${displayName} ${getFormattedPrice(price, currency)}`}
    >
      <span className="platform-price-copy">
        <span className="platform-price-name">{displayName}</span>
        <span className="platform-price-badges">
          {isCheapest ? (
            <span className="platform-price-badge is-cheapest">Cheapest</span>
          ) : null}
          {isSelected ? (
            <span className="platform-price-badge is-selected">Selected</span>
          ) : null}
        </span>
      </span>
      <span className="platform-price-value">
        {getFormattedPrice(price, currency)}
      </span>
    </button>
  );
}

function getFormattedPrice(price, currency) {
  if (!Number.isFinite(price) || price < 0) {
    return "N/A";
  }

  return `${currency}${price.toLocaleString("en-IN")}`;
}

function getCheapestPrice(prices) {
  const safePrices =
    prices && typeof prices === "object" ? Object.values(prices) : [];

  return safePrices.reduce((lowestPrice, currentPrice) => {
    if (!Number.isFinite(currentPrice) || currentPrice < 0) {
      return lowestPrice;
    }

    if (lowestPrice === null || currentPrice < lowestPrice) {
      return currentPrice;
    }

    return lowestPrice;
  }, null);
}

export function SwapCard({
  ingredientName = "Ingredient",
  ingredientQty = "",
  swap = null,
  currency = "₹",
  isAccepted = false,
  onAccept = () => {},
  onReject = () => {},
}) {
  if (!swap || typeof swap !== "object") {
    return null;
  }

  const swapCheapestPrice = getCheapestPrice(swap.prices);
  const savingsAmount = Number.isFinite(swap.savings) ? swap.savings : 0;

  return (
    <article className={`swap-card ${isAccepted ? "is-accepted" : ""}`}>
      <div className="swap-card-heading-row">
        <p className="swap-card-title">Smart Swap Suggestion</p>
        {isAccepted ? (
          <span className="swap-saved-badge">{`Saved ${currency}${savingsAmount.toLocaleString("en-IN")}`}</span>
        ) : null}
      </div>

      <p className="swap-card-copy">
        <span className="swap-card-source">{`${ingredientName}${ingredientQty ? ` (${ingredientQty})` : ""}`}</span>
        <span className="swap-card-arrow" aria-hidden="true">
          {"->"}
        </span>
        <span className="swap-card-target">{`${swap.name}${swap.qty ? ` (${swap.qty})` : ""}`}</span>
      </p>

      <p className="swap-card-reason">{swap.reason}</p>

      <p className="swap-card-price-line">
        {`Swap price from ${getFormattedPrice(swapCheapestPrice, currency)} across platforms.`}
      </p>

      <div
        className="swap-card-actions"
        role="group"
        aria-label="Swap decision"
      >
        <button
          type="button"
          className={`swap-action-button is-accept ${isAccepted ? "is-active" : ""}`}
          onClick={onAccept}
          aria-pressed={isAccepted}
        >
          Accept Swap
        </button>
        <button
          type="button"
          className={`swap-action-button is-reject ${!isAccepted ? "is-active" : ""}`}
          onClick={onReject}
          aria-pressed={!isAccepted}
        >
          Keep Original
        </button>
      </div>
    </article>
  );
}

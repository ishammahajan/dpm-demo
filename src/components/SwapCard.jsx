function getFormattedPrice(price, currency) {
  if (!Number.isFinite(price) || price < 0) {
    return "N/A";
  }

  return `${currency}${price.toLocaleString("en-IN")}`;
}

function getCheapestBrand(brands) {
  if (!Array.isArray(brands)) {
    return null;
  }

  return brands.reduce((lowestBrand, brand) => {
    const brandPrice = brand?.price;

    if (!Number.isFinite(brandPrice) || brandPrice < 0) {
      return lowestBrand;
    }

    if (!lowestBrand || brandPrice < lowestBrand.price) {
      return {
        name: typeof brand?.name === "string" ? brand.name : "Brand",
        price: brandPrice,
      };
    }

    return lowestBrand;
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

  const cheapestSwapBrand = getCheapestBrand(swap.brands);
  const swapCheapestPrice = cheapestSwapBrand?.price;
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
        {cheapestSwapBrand
          ? `Lowest brand price: ${cheapestSwapBrand.name} at ${getFormattedPrice(
              swapCheapestPrice,
              currency,
            )}.`
          : `Lowest brand price: ${getFormattedPrice(swapCheapestPrice, currency)}.`}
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

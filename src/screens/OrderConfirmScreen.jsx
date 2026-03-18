import { ArrowLeft, CircleCheck, Flame, LoaderCircle, Truck } from "lucide-react";
import { motion as Motion } from "motion/react";
import { BudgetBar } from "../components/BudgetBar";
import { ConfettiOverlay } from "../components/ConfettiOverlay";
import { PrimaryCTA } from "../components/PrimaryCTA";
import { RiaBubble } from "../components/RiaBubble";
import {
  platformDisplayNames,
  platforms,
  userBudget,
} from "../data/constants";

function getSafeLineItems(confirmedCartSummary) {
  if (!Array.isArray(confirmedCartSummary?.lineItems)) {
    return [];
  }

  return confirmedCartSummary.lineItems;
}

function getSafeCartTotal(confirmedCartSummary, lineItems) {
  if (
    Number.isFinite(confirmedCartSummary?.cartTotal) &&
    confirmedCartSummary.cartTotal >= 0
  ) {
    return confirmedCartSummary.cartTotal;
  }

  return lineItems.reduce((runningTotal, lineItem) => {
    const selectedPrice = lineItem?.selectedPrice;

    if (!Number.isFinite(selectedPrice) || selectedPrice < 0) {
      return runningTotal;
    }

    return runningTotal + selectedPrice;
  }, 0);
}

function getSafeTotalSavings(confirmedCartSummary) {
  if (
    Number.isFinite(confirmedCartSummary?.totalSavings) &&
    confirmedCartSummary.totalSavings > 0
  ) {
    return confirmedCartSummary.totalSavings;
  }

  return 0;
}

function getPlatformStats(platformSelectionStats, lineItems) {
  if (platformSelectionStats && typeof platformSelectionStats === "object") {
    return platformSelectionStats;
  }

  return lineItems.reduce((selectionStats, lineItem) => {
    const selectedPlatform = lineItem?.selectedPlatform;
    const selectedPrice =
      Number.isFinite(lineItem?.selectedPrice) && lineItem.selectedPrice >= 0
        ? lineItem.selectedPrice
        : 0;

    if (!selectedPlatform || typeof selectedPlatform !== "string") {
      return selectionStats;
    }

    const previousStats = selectionStats[selectedPlatform] ?? {
      itemCount: 0,
      totalPrice: 0,
    };

    selectionStats[selectedPlatform] = {
      itemCount: previousStats.itemCount + 1,
      totalPrice: previousStats.totalPrice + selectedPrice,
    };

    return selectionStats;
  }, {});
}

function getRecommendedCheckoutPlatform(confirmedCartSummary, lineItems) {
  const defaultPlatform = platforms[0] ?? "blinkit";
  const platformStats = getPlatformStats(
    confirmedCartSummary?.platformSelectionStats,
    lineItems,
  );

  const recommendedPlatform = platforms.reduce(
    (bestPlatform, platform) => {
      const currentStats = platformStats?.[platform] ?? {
        itemCount: 0,
        totalPrice: Number.POSITIVE_INFINITY,
      };

      if (currentStats.itemCount <= 0) {
        return bestPlatform;
      }

      if (!bestPlatform) {
        return {
          platform,
          itemCount: currentStats.itemCount,
          totalPrice: currentStats.totalPrice,
        };
      }

      if (currentStats.itemCount > bestPlatform.itemCount) {
        return {
          platform,
          itemCount: currentStats.itemCount,
          totalPrice: currentStats.totalPrice,
        };
      }

      if (
        currentStats.itemCount === bestPlatform.itemCount &&
        currentStats.totalPrice < bestPlatform.totalPrice
      ) {
        return {
          platform,
          itemCount: currentStats.itemCount,
          totalPrice: currentStats.totalPrice,
        };
      }

      return bestPlatform;
    },
    null,
  );

  return recommendedPlatform?.platform ?? defaultPlatform;
}

function getPlatformLabel(platform) {
  if (typeof platform !== "string") {
    return "Platform";
  }

  return platformDisplayNames[platform] ?? platform;
}

function getOrderLifecycleLabel(orderLifecycleState) {
  if (orderLifecycleState?.isPlacingOrder) {
    return "Placing order";
  }

  if (orderLifecycleState?.isOrderComplete) {
    return "Order completed";
  }

  return "Awaiting place-order action";
}

function getOrderConfirmationMessage(mealData) {
  const message = mealData?.riaMessages?.orderConfirmation;

  if (typeof message === "string" && message.trim().length > 0) {
    return message;
  }

  return "Order placed. Your nutrition log has been updated.";
}

function getDeliveryEtaMinutes(itemCount) {
  const safeItemCount = Number.isFinite(itemCount) && itemCount > 0 ? itemCount : 1;
  return Math.min(25, 8 + safeItemCount * 2);
}

function getHealthyStreakCount(itemCount) {
  const safeItemCount = Number.isFinite(itemCount) && itemCount > 0 ? itemCount : 1;
  return Math.max(2, Math.min(14, Math.ceil(safeItemCount / 2) + 2));
}

export function OrderConfirmScreen({
  mealData = {},
  confirmedCartSummary = null,
  orderLifecycleState = {},
  onBack = () => {},
  onBackToPlan = () => {},
  onPlaceOrder = () => {},
}) {
  const mealName = mealData?.meal?.name || "your meal";
  const lineItems = getSafeLineItems(confirmedCartSummary);
  const cartTotal = getSafeCartTotal(confirmedCartSummary, lineItems);
  const totalSavings = getSafeTotalSavings(confirmedCartSummary);
  const itemCount =
    Number.isFinite(confirmedCartSummary?.itemCount) &&
    confirmedCartSummary.itemCount >= 0
      ? confirmedCartSummary.itemCount
      : lineItems.length;
  const projectedMonthlySpend = userBudget.spentSoFar + cartTotal;
  const recommendedPlatform = getRecommendedCheckoutPlatform(
    confirmedCartSummary,
    lineItems,
  );
  const recommendedPlatformLabel = getPlatformLabel(recommendedPlatform);
  const isPlacingOrder = Boolean(orderLifecycleState?.isPlacingOrder);
  const isOrderComplete = Boolean(orderLifecycleState?.isOrderComplete);
  const isConfettiVisible = Boolean(orderLifecycleState?.isConfettiVisible);
  const shouldShowOrderConfirmation = isOrderComplete && !isConfettiVisible;
  const orderConfirmationMessage = getOrderConfirmationMessage(mealData);
  const deliveryEtaMinutes = getDeliveryEtaMinutes(itemCount);
  const healthyStreakCount = getHealthyStreakCount(itemCount);
  const checkoutCtaLabel = isPlacingOrder
    ? "Placing Order..."
    : isOrderComplete
      ? "Order Placed"
      : `Place Order on ${recommendedPlatformLabel}`;

  return (
    <section
      className={`meal-screen order-confirm-screen${isOrderComplete ? " is-order-complete" : ""}`}
    >
      <ConfettiOverlay isVisible={isConfettiVisible} />

      <div className="meal-screen-content">
        <div className="pantry-header-row">
          <button type="button" className="pantry-back-button" onClick={onBack}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back
          </button>
        </div>

        <BudgetBar
          className="order-confirm-budget"
          spent={projectedMonthlySpend}
          limit={userBudget.monthlyLimit}
          currency={userBudget.currency}
          label="Projected Monthly Grocery Spend"
        />

        <div className="section-title-wrap">
          <div>
            <p className="screen-kicker">Screen 4</p>
            <h1 className="screen-title">Order Confirmation</h1>
            <p className="screen-note">
              {`Review your final ${mealName} cart before placing the order.`}
            </p>
          </div>
        </div>

        <p className="order-confirm-summary-text" aria-live="polite">
          {`${itemCount} items confirmed | Total ${userBudget.currency}${cartTotal.toLocaleString("en-IN")}`}
        </p>

        {isPlacingOrder ? (
          <p className="order-loading-state" aria-live="polite">
            <LoaderCircle size={14} className="order-loading-icon" aria-hidden="true" />
            Securing your checkout slot...
          </p>
        ) : null}

        {lineItems.length === 0 ? (
          <p className="pantry-empty-state">
            No confirmed cart items available. Go back to price compare and
            confirm your cart.
          </p>
        ) : (
          <ul className="order-confirm-list" aria-label="Final cart items">
            {lineItems.map((lineItem, index) => {
              const ingredientId = lineItem?.ingredientId;
              const selectedPlatform = lineItem?.selectedPlatform;
              const itemPrice =
                Number.isFinite(lineItem?.selectedPrice) &&
                lineItem.selectedPrice >= 0
                  ? lineItem.selectedPrice
                  : 0;

              return (
                <Motion.li
                  key={ingredientId ?? `line-item-${index}`}
                  className="order-confirm-list-item"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.22,
                    ease: [0.22, 1, 0.36, 1],
                    delay: index * 0.03,
                  }}
                >
                  <article className="order-confirm-card">
                    <div className="order-confirm-card-head">
                      <div>
                        <h2 className="order-item-name">
                          {lineItem?.ingredientName || "Ingredient"}
                        </h2>
                        <p className="order-item-qty">
                          {lineItem?.ingredientQty || "Qty not available"}
                        </p>
                      </div>
                      <p className="order-item-price">
                        {`${userBudget.currency}${itemPrice.toLocaleString("en-IN")}`}
                      </p>
                    </div>

                    <div className="order-confirm-card-meta">
                      <span className="order-platform-pill">
                        {`Platform: ${getPlatformLabel(selectedPlatform)}`}
                      </span>
                      {lineItem?.isSwapApplied ? (
                        <span className="order-swap-pill">Swap Applied</span>
                      ) : null}
                    </div>
                  </article>
                </Motion.li>
              );
            })}
          </ul>
        )}

        <article className="order-confirm-total-card" aria-live="polite">
          <div className="order-total-row">
            <p className="order-total-label">Final Cart Total</p>
            <p className="order-total-value">
              {`${userBudget.currency}${cartTotal.toLocaleString("en-IN")}`}
            </p>
          </div>
          <div className="order-total-row">
            <p className="order-total-label">Total Savings</p>
            <p className="order-total-savings">
              {`${userBudget.currency}${totalSavings.toLocaleString("en-IN")}`}
            </p>
          </div>
          <p className="order-platform-recommendation">
            {`Recommended checkout platform: ${recommendedPlatformLabel}`}
          </p>
          <p className="order-lifecycle-note">
            {`Order lifecycle state: ${getOrderLifecycleLabel(orderLifecycleState)}`}
          </p>
        </article>

        {isOrderComplete ? (
          <div className="order-completion-wrap" aria-live="polite">
            <Motion.article
              className="order-status-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="order-status-icon-wrap is-delivery" aria-hidden="true">
                <Truck size={14} />
              </div>
              <div>
                <p className="order-status-title">Delivery In Progress</p>
                <p className="order-status-note">
                  {`Estimated arrival in about ${deliveryEtaMinutes} mins.`}
                </p>
              </div>
            </Motion.article>

            <Motion.article
              className="order-status-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
            >
              <div className="order-status-icon-wrap is-streak" aria-hidden="true">
                <Flame size={14} />
              </div>
              <div>
                <p className="order-status-title">Healthy Streak Active</p>
                <p className="order-status-note">
                  {`${healthyStreakCount}-meal streak unlocked with ${mealName} logged.`}
                </p>
              </div>
            </Motion.article>

            {shouldShowOrderConfirmation ? (
              <Motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              >
                <RiaBubble
                  className="order-confirm-ria-bubble"
                  title="Ria"
                  message={orderConfirmationMessage}
                  timestamp="Auto-logged now"
                />
              </Motion.div>
            ) : null}

            <p className="order-complete-banner">
              <CircleCheck size={14} aria-hidden="true" />
              Order completed successfully.
            </p>
          </div>
        ) : null}
      </div>

      <div className="sticky-cta-wrap order-confirm-footer">
        <PrimaryCTA
          label={checkoutCtaLabel}
          disabled={lineItems.length === 0 || isPlacingOrder || isOrderComplete}
          onClick={() => onPlaceOrder(recommendedPlatform)}
        />
        <button
          type="button"
          className="order-back-to-plan-button"
          onClick={onBackToPlan}
        >
          Back to Plan
        </button>
      </div>
    </section>
  );
}
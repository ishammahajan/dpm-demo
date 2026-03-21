import { useState } from "react";
import {
	ArrowLeft,
	CircleCheck,
	Flame,
	LoaderCircle,
	Truck,
	Wallet,
	X,
} from "lucide-react";
import { motion as Motion } from "motion/react";
import { BudgetBar } from "../components/BudgetBar";
import { ConfettiOverlay } from "../components/ConfettiOverlay";
import { PrimaryCTA } from "../components/PrimaryCTA";
import { RiaBubble } from "../components/RiaBubble";
import {
	budgetDefaults,
	deliveryPartner,
	defaultMonthlyBudgetLimit,
} from "../data/constants";
import { getReadablePlanLabel } from "../utils/planLabel";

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

const ADD_MONEY_PRESETS = [500, 1000, 2000];

export function OrderConfirmScreen({
	mealData = {},
	budget = {},
	walletBalance = 1500,
	confirmedCartSummary = null,
	orderLifecycleState = {},
	onBack = () => { },
	onBackToPlan = () => { },
	onPlaceOrder = () => { },
	onAddMoney = () => { },
}) {
	const [isAddMoneyModalOpen, setIsAddMoneyModalOpen] = useState(false);
	const [addMoneyAmount, setAddMoneyAmount] = useState(null);
	const planLabel = getReadablePlanLabel(mealData);
	const lineItems = getSafeLineItems(confirmedCartSummary);
	const cartTotal = getSafeCartTotal(confirmedCartSummary, lineItems);
	const totalSavings = getSafeTotalSavings(confirmedCartSummary);
	const safeWalletBalance =
		Number.isFinite(walletBalance) && walletBalance >= 0 ? walletBalance : 0;
	const hasEnoughBalance = safeWalletBalance >= cartTotal;
	const shortfall = Math.max(0, cartTotal - safeWalletBalance);
	const hasAddMoneyHandler = typeof onAddMoney === "function";
	const budgetLimit =
		Number.isFinite(budget?.limit) && budget.limit > 0
			? budget.limit
			: defaultMonthlyBudgetLimit;
	const budgetSpentSoFar =
		Number.isFinite(budget?.spentSoFar) && budget.spentSoFar >= 0
			? budget.spentSoFar
			: budgetDefaults.spentSoFar;
	const budgetCurrency =
		typeof budget?.currency === "string" && budget.currency.trim().length > 0
			? budget.currency
			: budgetDefaults.currency;
	const itemCount =
		Number.isFinite(confirmedCartSummary?.itemCount) &&
			confirmedCartSummary.itemCount >= 0
			? confirmedCartSummary.itemCount
			: lineItems.length;
	const isPlacingOrder = Boolean(orderLifecycleState?.isPlacingOrder);
	const isOrderComplete = Boolean(orderLifecycleState?.isOrderComplete);
	const isConfettiVisible = Boolean(orderLifecycleState?.isConfettiVisible);
	const shouldShowOrderConfirmation = isOrderComplete && !isConfettiVisible;
	const remainingWalletBalance = isOrderComplete
		? safeWalletBalance
		: Math.max(0, safeWalletBalance - cartTotal);
	const walletPaymentConfirmationMessage = `Paid ₹${cartTotal.toLocaleString("en-IN")} from your wallet. Remaining balance: ₹${remainingWalletBalance.toLocaleString("en-IN")}.`;
	const orderConfirmationMessage = getOrderConfirmationMessage(mealData);
	const deliveryEtaMinutes = getDeliveryEtaMinutes(itemCount);
	const healthyStreakCount = getHealthyStreakCount(itemCount);
	const isCheckoutDisabled =
		lineItems.length === 0 || isPlacingOrder || isOrderComplete;
	const checkoutCtaLabel = isPlacingOrder
		? "Placing Order..."
		: isOrderComplete
			? "Paid from Wallet"
			: hasEnoughBalance
				? `Pay ₹${cartTotal.toLocaleString("en-IN")} from Wallet`
				: `Insufficient Balance - Add ₹${shortfall.toLocaleString("en-IN")}`;
	const checkoutCtaClassName = hasEnoughBalance
		? "order-wallet-cta"
		: "order-wallet-cta is-warning";
	const isAddMoneySelectionValid = Number.isFinite(addMoneyAmount) && addMoneyAmount > 0;

	function closeAddMoneyModal() {
		setAddMoneyAmount(null);
		setIsAddMoneyModalOpen(false);
	}

	function handleAddMoneyConfirm() {
		if (!isAddMoneySelectionValid) {
			return;
		}

		onAddMoney(addMoneyAmount);
		closeAddMoneyModal();
	}

	function handleCheckoutCtaClick() {
		if (isCheckoutDisabled) {
			return;
		}

		if (hasEnoughBalance) {
			onPlaceOrder(undefined, { cartTotal });
			return;
		}

		if (hasAddMoneyHandler) {
			setAddMoneyAmount(null);
			setIsAddMoneyModalOpen(true);
		}
	}

	return (
		<section
			className={`meal-screen order-confirm-screen${isOrderComplete ? " is-order-complete" : ""}${isAddMoneyModalOpen ? " is-add-money-modal-open" : ""}`}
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
					spent={budgetSpentSoFar}
					limit={budgetLimit}
					currency={budgetCurrency}
					label="Projected Monthly Grocery Spend"
				/>

				<div className="section-title-wrap">
					<div>
						<p className="screen-kicker">Screen 4</p>
						<h1 className="screen-title">Order Confirmation</h1>
						<p className="screen-note">
							{`Review your final cart for ${planLabel} before placing the order.`}
						</p>
					</div>
				</div>

				<p className="order-confirm-summary-text" aria-live="polite">
					{`${itemCount} items confirmed | Total ${budgetCurrency}${cartTotal.toLocaleString("en-IN")}`}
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
							const selectedBrandName =
								typeof lineItem?.selectedBrandName === "string" &&
									lineItem.selectedBrandName.trim().length > 0
									? lineItem.selectedBrandName
									: "Selected brand";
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
												{`${budgetCurrency}${itemPrice.toLocaleString("en-IN")}`}
											</p>
										</div>

										<div className="order-confirm-card-meta">
											<span className="order-platform-pill">
												{`Brand: ${selectedBrandName}`}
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
							{`${budgetCurrency}${cartTotal.toLocaleString("en-IN")}`}
						</p>
					</div>
					<div className="order-total-row">
						<p className="order-total-label">Total Savings</p>
						<p className="order-total-savings">
							{`${budgetCurrency}${totalSavings.toLocaleString("en-IN")}`}
						</p>
					</div>
					<p className="order-platform-recommendation">
						{`Delivering via: ${deliveryPartner.name}`}
					</p>
					<p className="order-lifecycle-note">
						{`Order lifecycle state: ${getOrderLifecycleLabel(orderLifecycleState)}`}
					</p>
				</article>

				<article
					className={`wallet-payment-card${isOrderComplete ? " is-paid" : hasEnoughBalance ? " is-sufficient" : " is-insufficient"}`}
					aria-live="polite"
				>
					<div className="wallet-payment-head">
						<div className="wallet-payment-icon" aria-hidden="true">
							<Wallet size={16} />
						</div>
						<div>
							<p className="wallet-payment-title">Pay via HealthifyMe Wallet</p>
							<p className="wallet-payment-note">
								{isOrderComplete
									? "Wallet payment complete. Your order is confirmed."
									: hasEnoughBalance
										? "Wallet balance is sufficient for this order."
										: `You need ₹${shortfall.toLocaleString("en-IN")} more to pay from wallet.`}
							</p>
						</div>
					</div>
					{isOrderComplete ? (
						<p className="wallet-payment-status">
							<CircleCheck size={13} aria-hidden="true" />
							Paid from wallet
						</p>
					) : null}
					<p className="wallet-payment-balance">
						{isOrderComplete
							? `Remaining Balance: ₹${remainingWalletBalance.toLocaleString("en-IN")}`
							: `Wallet Balance: ₹${safeWalletBalance.toLocaleString("en-IN")}`}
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
									{`${healthyStreakCount}-meal streak unlocked with ${planLabel} logged.`}
								</p>
							</div>
						</Motion.article>

						{shouldShowOrderConfirmation ? (
							<>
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

								<Motion.div
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
								>
									<RiaBubble
										className="order-confirm-ria-bubble order-wallet-ria-bubble"
										title="Ria"
										message={walletPaymentConfirmationMessage}
										timestamp="Just now"
									/>
								</Motion.div>
							</>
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
					className={checkoutCtaClassName}
					disabled={isCheckoutDisabled}
					onClick={handleCheckoutCtaClick}
				/>
				<button
					type="button"
					className="order-back-to-plan-button"
					onClick={onBackToPlan}
				>
					Back to Plan
				</button>
			</div>

			{isAddMoneyModalOpen ? (
				<Motion.div
					className="add-money-overlay"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
					onClick={closeAddMoneyModal}
				>
					<Motion.div
						className="add-money-modal"
						initial={{ opacity: 0, y: 20, scale: 0.98 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
						onClick={(event) => event.stopPropagation()}
						role="dialog"
						aria-modal="true"
						aria-labelledby="add-money-modal-title"
					>
						<button
							type="button"
							className="add-money-modal-close"
							onClick={closeAddMoneyModal}
							aria-label="Close add money modal"
						>
							<X size={16} aria-hidden="true" />
						</button>

						<h2 id="add-money-modal-title" className="add-money-title">
							Add Money to Wallet
						</h2>
						<p className="add-money-balance">
							{`Current balance: ₹${safeWalletBalance.toLocaleString("en-IN")}`}
						</p>

						<div className="add-money-presets" role="group" aria-label="Add money amount options">
							{ADD_MONEY_PRESETS.map((presetAmount) => {
								const isSelected = addMoneyAmount === presetAmount;

								return (
									<button
										key={presetAmount}
										type="button"
										className={`add-money-chip${isSelected ? " is-selected" : ""}`}
										onClick={() => setAddMoneyAmount(presetAmount)}
									>
										{`₹${presetAmount.toLocaleString("en-IN")}`}
									</button>
								);
							})}
						</div>

						<button
							type="button"
							className="add-money-confirm-button"
							disabled={!isAddMoneySelectionValid}
							onClick={handleAddMoneyConfirm}
						>
							{isAddMoneySelectionValid
								? `Add ₹${addMoneyAmount.toLocaleString("en-IN")}`
								: "Select an amount"}
						</button>
					</Motion.div>
				</Motion.div>
			) : null}
		</section>
	);
}
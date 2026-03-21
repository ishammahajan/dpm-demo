import { BrandOption } from "./BrandOption";

export function PlatformPrice({
  platform,
  price,
  currency = "₹",
  isSelected = false,
  isCheapest = false,
  onSelect = () => { },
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

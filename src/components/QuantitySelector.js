'use client';

export default function QuantitySelector({
  quantity,
  productName,
  onIncrement,
  onDecrement,
  onQuantityChange,
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onDecrement}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${productName}`}
        className="h-8 w-8 rounded border border-gray-300 text-lg font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <input
        type="number"
        min="1"
        step="1"
        inputMode="numeric"
        aria-label={`Quantity for ${productName}`}
        value={quantity}
        onChange={(event) => {
          const nextQuantity = event.target.valueAsNumber;
          if (Number.isInteger(nextQuantity) && nextQuantity >= 1) {
            onQuantityChange(nextQuantity);
          }
        }}
        className="h-8 w-14 rounded border border-gray-300 text-center text-sm"
      />
      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Increase quantity of ${productName}`}
        className="h-8 w-8 rounded border border-gray-300 text-lg font-semibold text-gray-700 transition hover:bg-gray-100"
      >
        +
      </button>
    </div>
  );
}

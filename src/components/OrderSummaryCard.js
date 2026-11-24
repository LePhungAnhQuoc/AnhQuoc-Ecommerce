function formatOrderDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export default function OrderSummaryCard({ order }) {
  return (
    <section className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-slate-900">Order {order.orderNumber}</h2>
          <p className="mt-1 text-sm text-slate-500">{formatOrderDate(order.createdAt)}</p>
        </div>
        <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold capitalize text-blue-700">
          {order.status}
        </span>
      </div>

      <ul className="divide-y divide-slate-100">
        {order.items.map((item) => (
          <li key={item.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-3 text-sm">
            <span className="min-w-0 break-words text-slate-700">
              {item.title} <span className="text-slate-500">× {item.quantity}</span>
            </span>
            <span className="whitespace-nowrap font-medium text-slate-900">
              ${(item.price * item.quantity).toFixed(2)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2 space-y-2 border-t border-slate-100 pt-4 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>${order.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Shipping</span>
          <span>${order.shippingFee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-slate-900">
          <span>Total</span>
          <span>${order.total.toFixed(2)}</span>
        </div>
      </div>
    </section>
  );
}

import { OrderStatus } from '../app/Enum';
import { formatCurrency, formatDateTime, formatStatus } from '../app/Utilities';

const statusStyles = {
  [OrderStatus.PLACED]: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  [OrderStatus.CONFIRMED]: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  [OrderStatus.PROCESSING]: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  [OrderStatus.SHIPPED]: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20',
  [OrderStatus.DELIVERED]: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  [OrderStatus.CANCELLED]: 'bg-red-50 text-red-700 ring-red-600/20',
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[status] || 'bg-slate-100 text-slate-700 ring-slate-600/20'}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {formatStatus(status)}
    </span>
  );
}

export default function OrdersTable({ filteredOrders, onOpenOrder }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold">Order</th>
            <th className="px-5 py-3 font-semibold">Customer</th>
            <th className="px-5 py-3 font-semibold">Date</th>
            <th className="px-5 py-3 font-semibold">Items</th>
            <th className="px-5 py-3 font-semibold">Total</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredOrders.map((order) => (
            <tr key={order.id} className="transition hover:bg-slate-50/80">
              <td className="px-5 py-4 font-semibold text-slate-900">{order.orderNumber}</td>
              <td className="px-5 py-4">
                <p className="font-medium text-slate-800">{order.customer?.fullName || 'Customer'}</p>
                <p className="mt-0.5 text-xs text-slate-500">{order.customer?.email || 'No email'}</p>
              </td>
              <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDateTime(order.createdAt)}</td>
              <td className="px-5 py-4 text-slate-600">
                {order.items.reduce((sum, item) => sum + item.quantity, 0)}
              </td>
              <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">{formatCurrency(order.total)}</td>
              <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
              <td className="px-5 py-4 text-right">
                <button
                  type="button"
                  onClick={() => onOpenOrder(order)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                >
                  View details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

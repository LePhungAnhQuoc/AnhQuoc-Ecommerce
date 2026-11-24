'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import InformationCard from '../../../components/InformationCard';
import OrdersTable from '../../../components/OrdersTable';
import { OrderStatus } from '../../Enum';
import { ADMIN_EMAIL, formatDate, formatCurrency, formatStatus } from '../../Utilities';

const statuses = Object.values(OrderStatus);

function calculateTotalRevenue(orders) {
  return orders
    .filter((order) => order.status !== OrderStatus.CANCELLED)
    .reduce((sum, order) => sum + (Number(order.total) || 0), 0);
}

export default function AdminOrdersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [draftStatus, setDraftStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState('');

  const loadOrders = useCallback(async (signal) => {
    const response = await fetch('/api/admin/orders', {
      cache: 'no-store',
      signal,
    });
    const data = await response.json();

    if (!response.ok || !data?.success || !Array.isArray(data.orders)) {
      throw new Error(data?.error || 'Unable to load orders.');
    }

    return data.orders;
  }, []);

  const reloadOrders = () => {
    setIsLoading(true);
    setError('');
    setNotice('');
    loadOrders()
      .then(setOrders)
      .catch((loadError) => setError(loadError.message || 'Unable to refresh orders.'))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    if (authLoading) return undefined;
    if (user?.email !== ADMIN_EMAIL) return undefined;

    const controller = new AbortController();
    loadOrders(controller.signal)
      .then(setOrders)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') {
          setError(loadError.message || 'Unable to load orders.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [authLoading, loadOrders, user]);

  const selectedOrder = orders.find((order) => order.id === selectedOrderId);
  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesQuery = !normalizedQuery || [
        order.orderNumber,
        order.customer?.fullName,
        order.customer?.email,
      ].some((value) => String(value || '').toLowerCase().includes(normalizedQuery));

      return matchesStatus && matchesQuery;
    });
  }, [orders, query, statusFilter]);

  const openOrder = (order) => {
    setSelectedOrderId(order.id);
    setDraftStatus(order.status);
    setNotice('');
  };

  const saveStatus = async (event) => {
    event.preventDefault();
    if (!selectedOrder || draftStatus === selectedOrder.status) return;

    setUpdating(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedOrder.id, status: draftStatus }),
      });
      const data = await response.json();
      if (!response.ok || !data?.success || !data.order) {
        throw new Error(data?.error || 'Unable to update order status.');
      }

      setOrders((current) => current.map((order) => (
        order.id === data.order.id ? data.order : order
      )));
      setNotice('Order status updated.');
    } catch (saveError) {
      setError(saveError.message || 'Unable to update order status.');
    } finally {
      setUpdating(false);
    }
  };

  const totalRevenue = calculateTotalRevenue(orders);
  const needsAttention = orders.filter((order) => (
    order.status === OrderStatus.PLACED
  )).length;

  if (authLoading || (user?.email === ADMIN_EMAIL && isLoading)) {
    return <p className="py-16 text-center text-slate-600">Loading orders...</p>;
  }

  if (!user || user.email !== ADMIN_EMAIL) {
    return (
      <main className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">Admin access required</h1>
        <p className="mt-2 text-slate-600">Sign in with the store admin account to manage orders.</p>
        <Link href="/login" className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
          Sign in
        </Link>
      </main>
    );
  }

  return (
    <main className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Store admin</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Orders</h1>
          <p className="mt-2 text-slate-600">Review purchases and keep fulfillment moving.</p>
        </div>
        <button
          type="button"
          onClick={reloadOrders}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 7v5h-5M4 17v-5h5" />
            <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
          </svg>
          Refresh orders
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <section aria-label="Order summary" className="grid gap-4 sm:grid-cols-3">
        <InformationCard label="All orders" value={orders.length} hint="Across every order status" />
        <InformationCard label="Needs attention" value={needsAttention} valueClassName="text-amber-600" hint="Newly placed orders" />
        <InformationCard label="Order value" value={formatCurrency(totalRevenue)} hint="Excludes cancelled orders" />
      </section>

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Order list</h2>
            <p className="mt-1 text-sm text-slate-500">{filteredOrders.length} of {orders.length} orders</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(14rem,1fr)_12rem]">
            <label className="relative block">
              <span className="sr-only">Search orders</span>
              <svg aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search order or customer"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label>
              <span className="sr-only">Filter by order status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>{formatStatus(status)}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">
            Unable to load orders. Please refresh the page to try again.
          </p>
        ) : orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h4" />
              </svg>
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">No orders yet</h3>
            <p className="mt-1 text-sm text-slate-500">Orders will appear here after customers check out.</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">No orders match your search.</p>
        ) : (
          <OrdersTable filteredOrders={filteredOrders} onOpenOrder={openOrder} />
        )}
      </section>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedOrderId(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Order details</p>
                <h2 id="order-details-title" className="mt-1 text-xl font-bold text-slate-900">{selectedOrder.orderNumber}</h2>
                <p className="mt-1 text-sm text-slate-500">{formatDate(selectedOrder.createdAt)}</p>
              </div>
              <button
                type="button"
                aria-label="Close order details"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5 sm:p-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Customer</h3>
                  <p className="mt-2 text-sm text-slate-700">{selectedOrder.customer?.fullName || 'Customer'}</p>
                  <p className="mt-1 break-all text-sm text-slate-500">{selectedOrder.customer?.email}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Shipping address</h3>
                  <p className="mt-2 text-sm text-slate-700">
                    {selectedOrder.customer?.address}<br />
                    {selectedOrder.customer?.city}, {selectedOrder.customer?.postalCode}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">Items</h3>
                <ul className="mt-3 divide-y divide-slate-100 border-y border-slate-100">
                  {selectedOrder.items.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                      <span className="text-slate-700">{item.title} <span className="text-slate-500">× {item.quantity}</span></span>
                      <span className="whitespace-nowrap font-medium text-slate-900">{formatCurrency(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="ml-auto mt-4 max-w-xs space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600"><dt>Subtotal</dt><dd>{formatCurrency(selectedOrder.subtotal)}</dd></div>
                  <div className="flex justify-between text-slate-600"><dt>Shipping</dt><dd>{formatCurrency(selectedOrder.shippingFee)}</dd></div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900"><dt>Total</dt><dd>{formatCurrency(selectedOrder.total)}</dd></div>
                </dl>
              </div>

              <form onSubmit={saveStatus} className="rounded-xl bg-slate-50 p-4">
                <label htmlFor="order-status" className="block text-sm font-semibold text-slate-800">Update order status</label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <select
                    id="order-status"
                    value={draftStatus}
                    onChange={(event) => setDraftStatus(event.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{formatStatus(status)}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={updating || draftStatus === selectedOrder.status}
                    className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updating ? 'Saving...' : 'Save status'}
                  </button>
                </div>
                {notice && <p role="status" className="mt-3 text-sm font-medium text-emerald-700">{notice}</p>}
                {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
              </form>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

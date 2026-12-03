'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../../context/AuthContext';
import OrderSummaryCard from '../../../../components/OrderSummaryCard';
import ShippingAddressCard from '../../../../components/ShippingAddressCard';

export default function OrderConfirmationPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    const controller = new AbortController();
    async function loadOrder() {
      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(id)}?email=${encodeURIComponent(user.email)}`,
          { cache: 'no-store', signal: controller.signal }
        );
        const data = await response.json();
        if (!response.ok || !data?.success || !data.order) {
          throw new Error(data?.error || 'Unable to load this order.');
        }
        setOrder(data.order);
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setError(loadError.message || 'Unable to load this order.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadOrder();
    return () => controller.abort();
  }, [id, isAuthLoading, router, user]);

  if (isAuthLoading || isLoading || !user) {
    return <p className="p-12 text-center text-lg">Loading your order...</p>;
  }

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      {error || !order ? (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Order unavailable</h1>
          <p role="alert" className="mt-3 text-red-700">
            {error || 'We could not find this order.'}
          </p>
          <Link href="/orders" className="mt-6 inline-block font-semibold text-blue-700 hover:underline">
            View your orders
          </Link>
        </section>
      ) : (
        <>
          <section className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-6 text-center sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-700">
              Order confirmed
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Thank you, {order.customer.fullName}!
            </h1>
            <p className="mt-3 text-slate-700">
              Your order <span className="font-semibold">{order.orderNumber}</span> has been placed.
            </p>
          </section>

          <OrderSummaryCard order={order} />

          <ShippingAddressCard customer={order.customer} />

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/orders"
              className="rounded-lg border border-slate-300 px-5 py-3 text-center font-semibold text-slate-700 hover:bg-slate-50"
            >
              View all orders
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white hover:bg-blue-700"
            >
              Continue shopping
            </Link>
          </div>
        </>
      )}
    </main>
  );
}

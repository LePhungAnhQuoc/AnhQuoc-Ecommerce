'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_EMAIL } from '../Utilities';
import OrderSummaryCard from '../../components/OrderSummaryCard';

export default function OrdersPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.email === ADMIN_EMAIL) {
      router.replace('/admin');
      return;
    }

    const controller = new AbortController();
    async function loadOrders() {
      try {
        const response = await fetch(`/api/orders?email=${encodeURIComponent(user.email)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok || !data?.success || !Array.isArray(data.orders)) {
          throw new Error(data?.error || 'Unable to load your orders.');
        }
        setOrders(data.orders);
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setError(loadError.message || 'Unable to load your orders.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();
    return () => controller.abort();
  }, [isAuthLoading, router, user]);

  if (isAuthLoading || isLoading || !user || user.email === ADMIN_EMAIL) {
    return <p className="p-12 text-center text-lg">Loading your orders...</p>;
  }

  return (
    <main className="mx-auto w-full max-w-5xl min-w-0 p-4 sm:p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">My orders</h1>
        <p className="mt-2 text-slate-600">View the orders placed with your account.</p>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </p>
      ) : orders.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="text-xl font-semibold text-slate-900">No orders yet</h2>
          <p className="mt-2 text-slate-600">Your completed orders will appear here.</p>
          <Link href="/" className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
            Browse products
          </Link>
        </section>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <OrderSummaryCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </main>
  );
}

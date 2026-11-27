'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_EMAIL } from '../Utilities';

export function useAdminOrders() {
  const { user, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async (signal) => {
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

  const reloadOrders = useCallback(() => {
    setIsLoading(true);
    setError('');
    fetchOrders()
      .then(setOrders)
      .catch((loadError) => setError(loadError.message || 'Unable to refresh orders.'))
      .finally(() => setIsLoading(false));
  }, [fetchOrders]);

  useEffect(() => {
    if (authLoading) return undefined;
    if (user?.email !== ADMIN_EMAIL) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError('');

    fetchOrders(controller.signal)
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
  }, [authLoading, fetchOrders, user]);

  return {
    orders,
    setOrders,
    isLoading,
    error,
    setError,
    reloadOrders,
  };
}
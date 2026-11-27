'use client';

import { useAdminOrders } from '../hooks/useAdminOrders';

export default function AdminOrdersLoader({ children }) {
  const ordersState = useAdminOrders();
  return children(ordersState);
}
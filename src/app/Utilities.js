import { OrderStatus } from "../app/Enum";

// Global variable
export const ADMIN_URL = '/admin';
export const SHIPPING_FEE = 8;
export const CREATE_HMAC_ALGORITHM = 'sha256';
export const USER_ROLES = ['USER', 'ADMIN', 'MODERATOR'];
export const USER_STATUSES = ['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED'];

export const getFilteredData = (data, searchQuery) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return data.filter((item) => {
    if (!normalizedQuery) return true;

    const searchableText = getAllValuesOfObject(item)
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export const getAllValuesOfObject = (obj) => {
  const values = [];
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      values.push(obj[key]);
    }
  }
  return values;
};

export const getProductThumbnail = (product) => {
  if (!product) return '/placeholder.png';
  return product.thumbnail || product.images?.[0] || product.image || '/placeholder.png';
}

export const getProductName = (product) => {
  if (!product) return 'Untitled product';
  return product.title || product.name || 'Untitled product';
}

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function getFieldValueOfAURL(request, fieldName) {
  return new URL(request.url).searchParams.get(fieldName)?.trim().toLowerCase();
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value) || 0);
}

export function formatDelta(pct) {
  if (typeof pct !== "number") return "—";
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}% vs prior period`;
}

export function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(date);
}

export function formatStatus(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getEscapeEmail(email) {
  return email.replace(/[^a-zA-Z0-9]/g, '_');
}

// period: The duration is calculated in days
export function calculateTotalRevenueByPeriod(orders, period) {
  // Filter orders based on the specified period
  let startDate = getDateDaysAgo(period);
  let endDate = new Date();

  return calculateTotalRevenueWithinDate(orders, startDate, endDate);
}

export function calculateTotalRevenueWithinDate(orders, startDate, endDate) {
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();

  let filteredOrders = orders.filter((order) => {
    const createdMs = new Date(order.createdAt).getTime();
    return !Number.isNaN(createdMs) && createdMs >= startMs && createdMs <= endMs;
  });

  return calculateTotalRevenue(filteredOrders);
}

export function calculateTotalRevenue(orders) {
  // Filter orders based on the specified status
  let filteredOrders = orders.filter(order => order.status === OrderStatus.DELIVERED);
  return filteredOrders.reduce((total, order) => total + (order.total || 0), 0);
}

export function calculatePercentChange(current, previous) {
  if (!previous || previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

export function buildSalesKpis({ currentRevenue, currentOrders, previousRevenue, previousOrders }) {
  const totalRevenue = Number(currentRevenue) || 0;
  const totalOrders = Number(currentOrders.length) || 0;
  const prevRevenue = Number(previousRevenue) || 0;
  const prevOrders = Number(previousOrders.length) || 0;

  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const prevAvgOrderValue = prevOrders > 0 ? Math.round(prevRevenue / prevOrders) : 0;

  return {
    totalRevenue,
    revenueChangePct: calculatePercentChange(totalRevenue, prevRevenue),
    totalOrders,
    ordersChangePct: calculatePercentChange(totalOrders, prevOrders),
    avgOrderValue,
    aovChangePct: calculatePercentChange(avgOrderValue, prevAvgOrderValue),
  };
}

export function getDateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

export function convertStringToNumber(input) {
  return Number.parseInt(input, 10);
}

export function getOrdersByPeriod(orders, periodByDays) {
  let startDate = getDateDaysAgo(periodByDays);
  let endDate = new Date();

  return getOrdersWithinDate(orders, startDate, endDate);
}

export function getOrdersWithinDate(orders, startDate, endDate) {
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();

  let filteredOrders = orders.filter((order) => {
    const createdMs = new Date(order.createdAt).getTime();
    return !Number.isNaN(createdMs) && createdMs >= startMs && createdMs <= endMs;
  });

  return filteredOrders;
}
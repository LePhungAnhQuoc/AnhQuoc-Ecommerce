import { randomUUID } from 'node:crypto';
import { getProducts } from './products';
import { SHIPPING_FEE, validateEmail, getProductName } from '../app/Utilities.js';
import { OrderStatus } from '../app/Enum.js';
import { getEscapeEmail } from '../app/Utilities.js';
import { db } from '../prisma/db';
import 'server-only';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class OrderValidationError extends Error {}

function generateOrderNumber() {
  const id = randomUUID();
  return `AQ-${id.slice(0, 8).toUpperCase()}`;
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function invalidOrder(message) {
  throw new OrderValidationError(message);
}

function formatOrder(record) {
  return {
    id: record.id,
    orderNumber: record.orderNumber,
    status: record.status,
    createdAt: new Date(record.createdAt).toISOString(),
    customer: {
      fullName: record.customerFullName,
      email: record.customerEmail,
      address: record.shippingAddress,
      city: record.shippingCity,
      postalCode: record.shippingPostalCode,
    },
    items: record.items,
    subtotal: Number(record.subtotal),
    shippingFee: Number(record.shippingFee),
    total: Number(record.total),
  };
}

function validateCustomer(customer) {
  const requiredFields = ['fullName', 'email', 'address', 'city', 'postalCode'];
  if (!customer || typeof customer !== 'object') {
    invalidOrder('Please provide your shipping information.');
  }

  const normalizedCustomer = Object.fromEntries(
    requiredFields.map((field) => [field, String(customer[field] || '').trim()])
  );
  const missingField = requiredFields.find((field) => !normalizedCustomer[field]);

  if (missingField) {
    invalidOrder('Please complete your shipping information.');
  }
  if (!validateEmail(normalizedCustomer.email)) {
    invalidOrder('Please enter a valid email address.');
  }

  return normalizedCustomer;
}

export async function createOrder({ items, customer }) {
  if (!Array.isArray(items) || items.length === 0) {
    invalidOrder('Your cart is empty.');
  }

  const normalizedCustomer = validateCustomer(customer);
  const catalog = await getProducts();
  const orderItems = [];

  for (const item of items) {
    const product = catalog.find((catalogItem) => String(catalogItem.id) === String(item?.id));
    const quantity = Number(item?.quantity);

    if (!product) {
      invalidOrder('One or more products in your cart are no longer available.');
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      invalidOrder('Each product must have a valid quantity.');
    }

    const price = Number(product.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error('A product in your cart has an invalid price.');
    }

    const existingItem = orderItems.find((orderItem) => orderItem.id === product.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      orderItems.push({
        id: product.id,
        title: getProductName(product),
        price,
        quantity,
      });
    }
  }

  const subtotal = calculateTotal(orderItems);
  if (!Number.isFinite(subtotal)) {
    throw new Error('Unable to calculate the order total.');
  }

  const roundedSubtotal = Number(subtotal.toFixed(2));
  const total = Number((roundedSubtotal + SHIPPING_FEE).toFixed(2));
  const record = await db.orm.public.Order.create({
    orderNumber: generateOrderNumber(),
    status: OrderStatus.PLACED,
    customerFullName: normalizedCustomer.fullName,
    customerEmail: normalizedCustomer.email,
    shippingAddress: normalizedCustomer.address,
    shippingCity: normalizedCustomer.city,
    shippingPostalCode: normalizedCustomer.postalCode,
    items: orderItems,
    subtotal: roundedSubtotal.toFixed(2),
    shippingFee: SHIPPING_FEE.toFixed(2),
    total: total.toFixed(2),
  });

  return formatOrder(record);
}

export async function getOrders() {
  const records = await db.orm.public.Order
    .orderBy((order) => order.createdAt.desc())
    .all();

  return records.map(formatOrder);
}

export async function getOrdersForCustomer(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const escapedEmail = getEscapeEmail(normalizedEmail);
  const records = await db.orm.public.Order
    .where((order) => order.customerEmail.ilike(escapedEmail))
    .orderBy((order) => order.createdAt.desc())
    .all();

  return records.map(formatOrder);
}

export async function getOrderForCustomer(id, email) {
  const orders = await getOrdersForCustomer(email);
  return orders.find((order) => order.id === id) || null;
}

export async function updateOrderStatus(id, status) {
  if (!UUID_PATTERN.test(id)) return null;

  await db.orm.public.Order.where({ id }).update({ status });
  const record = await db.orm.public.Order.first({ id });
  return record ? formatOrder(record) : null;
}

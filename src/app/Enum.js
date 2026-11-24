export const OrderStatus = Object.freeze({
  PLACED: 'placed',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

// Remember to update the OrderStatus enum in the database as well if you add new statuses here.
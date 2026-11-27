import 'server-only'
import { db } from '../../../src/prisma/db'
import { OrderStatus } from '../../app/Enum';

/**
 * Fetches delivered orders within a date range, ordered chronologically.
 *
 * @param {object} params
 * @param {Date | string} params.startDate
 * @param {Date | string} params.endDate
 * @param {object} [params.client] - Optional ORM wrapper (defaults to imported `db`)
 */
export async function getDeliveredOrdersInRange({
  startDate,
  endDate,
  client = db,
}) {
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return null;
  }

  return client.orm.public.Order
    .where({ status: OrderStatus.DELIVERED })
    .where((o) => o.createdAt.gte(startDate))
    .where((o) => o.createdAt.lte(endDate))
    .select("createdAt", "total")
    .orderBy((o) => o.createdAt.asc())
    .all();
}
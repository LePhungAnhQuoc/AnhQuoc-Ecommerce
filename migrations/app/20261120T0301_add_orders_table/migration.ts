#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3c439e187e64d3969721ccb8913d2d048c673eb5ffccd20be3ff562a51ac7ade/contract';
import endContract from '../../snapshots/3c439e187e64d3969721ccb8913d2d048c673eb5ffccd20be3ff562a51ac7ade/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ff182ac239264ad5c8539c19c350b32d6f1e18e785875e42a0301cde744f70e3/contract';
import startContract from '../../snapshots/ff182ac239264ad5c8539c19c350b32d6f1e18e785875e42a0301cde744f70e3/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'orders',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('customer_email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('customer_full_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('items', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('order_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shipping_address', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shipping_city', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shipping_fee', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('shipping_postal_code', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('placed'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('subtotal', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('total', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('orders_items_array_036c2b58', sql`jsonb_typeof(items) = 'array'`),
          checkExpression('orders_shipping_fee_nonnegative_634af45e', sql`shipping_fee >= 0`),
          checkExpression(
            'orders_status_check_396637f3',
            sql`"status" IN ('placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')`,
          ),
          checkExpression('orders_subtotal_nonnegative_3ccfff9f', sql`subtotal >= 0`),
          checkExpression('orders_total_matches_1165e145', sql`total = subtotal + shipping_fee`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'orders',
        constraint: 'orders_order_number_key',
        columns: ['order_number'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

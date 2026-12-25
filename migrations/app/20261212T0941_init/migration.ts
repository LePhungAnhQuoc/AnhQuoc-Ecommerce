#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/79c7d0760efc1305db5a07bbfe6e2054930141c538c8b9d4b0505506beb0e747/contract';
import endContract from '../../snapshots/79c7d0760efc1305db5a07bbfe6e2054930141c538c8b9d4b0505506beb0e747/contract.json' with { type: 'json' };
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

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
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
      this.createTable({
        schema: 'public',
        table: 'products',
        columns: [
          col('brand', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('discount_percentage', 'numeric(5,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 5, scale: 2 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('images', 'text[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('price', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('rating', 'numeric(3,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 3, scale: 2 } },
          }),
          col('stock', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('thumbnail', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'products_discount_range_778f9eb7',
            sql`discount_percentage >= 0 AND discount_percentage <= 100`,
          ),
          checkExpression(
            'products_images_elem_not_null_2f12556f',
            sql`array_position("images", NULL) IS NULL`,
          ),
          checkExpression('products_price_nonnegative_faabb23d', sql`price >= 0`),
          checkExpression('products_rating_range_4dac77a4', sql`rating >= 0 AND rating <= 5`),
          checkExpression('products_stock_nonnegative_fd296d5d', sql`stock >= 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('avatar_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('deleted_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email_verified', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('last_login_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('password_hash', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', {
            notNull: true,
            default: lit('USER'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING_VERIFICATION'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'users_role_check_e7d7eb9e',
            sql`"role" IN ('USER', 'ADMIN', 'MODERATOR')`,
          ),
          checkExpression(
            'users_status_check_50333e84',
            sql`"status" IN ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'orders',
        constraint: 'orders_order_number_key',
        columns: ['order_number'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1e1e4b1946e6b3cf5b06816cf2db2eb49e192a9962f2b70229e1cbfcd1d6eaa6/contract';
import endContract from '../../snapshots/1e1e4b1946e6b3cf5b06816cf2db2eb49e192a9962f2b70229e1cbfcd1d6eaa6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/3c439e187e64d3969721ccb8913d2d048c673eb5ffccd20be3ff562a51ac7ade/contract';
import startContract from '../../snapshots/3c439e187e64d3969721ccb8913d2d048c673eb5ffccd20be3ff562a51ac7ade/contract.json' with { type: 'json' };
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
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

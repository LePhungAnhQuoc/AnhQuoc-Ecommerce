#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/79c7d0760efc1305db5a07bbfe6e2054930141c538c8b9d4b0505506beb0e747/contract';
import startContract from '../../snapshots/79c7d0760efc1305db5a07bbfe6e2054930141c538c8b9d4b0505506beb0e747/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c8da2e47f32154bc49a4d46fb86c4c95a1999ec2ec4e9c9e5d2d8f673bb4f0e2/contract';
import endContract from '../../snapshots/c8da2e47f32154bc49a4d46fb86c4c95a1999ec2ec4e9c9e5d2d8f673bb4f0e2/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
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
        table: 'carts',
        columns: [
          col('items', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['user_id']),
          checkExpression('carts_items_array_036c2b58', sql`jsonb_typeof(items) = 'array'`),
        ],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'carts',
        foreignKey: {
          name: 'carts_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

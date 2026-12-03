#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/79c7d0760efc1305db5a07bbfe6e2054930141c538c8b9d4b0505506beb0e747/contract';
import endContract from '../../snapshots/79c7d0760efc1305db5a07bbfe6e2054930141c538c8b9d4b0505506beb0e747/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c8da2e47f32154bc49a4d46fb86c4c95a1999ec2ec4e9c9e5d2d8f673bb4f0e2/contract';
import startContract from '../../snapshots/c8da2e47f32154bc49a4d46fb86c4c95a1999ec2ec4e9c9e5d2d8f673bb4f0e2/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropTable({ schema: 'public', table: 'carts' })];
  }
}

MigrationCLI.run(import.meta.url, M);

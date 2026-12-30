#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/155ad371345e8b251f6724fb1c0717dcd74a124d9cc48c2ccaabf704ef178e0c/contract';
import endContract from '../../snapshots/155ad371345e8b251f6724fb1c0717dcd74a124d9cc48c2ccaabf704ef178e0c/contract.json' with { type: 'json' };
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
        table: 'contactos',
        columns: [
          col('empresaId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('telefone', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'empresas',
        columns: [
          col('descricao', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('localidade', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('nome', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'mensagens',
        columns: [
          col('assunto', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('mensagem', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'requisitos',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('requisito', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('vagaId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'usuarios',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nome', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('senha', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('usuarios_role_check_cd0f9874', sql`"role" IN ('ADMIN', 'MANAGER')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'vagas',
        columns: [
          col('descricao', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('empresaId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('prompt', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('DISPONIVEL'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('titulo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'vagas_status_check_81b94c60',
            sql`"status" IN ('DISPONIVEL', 'PREENCHIDA')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'contactos',
        constraint: 'contactos_telefone_key',
        columns: ['telefone'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'empresas',
        constraint: 'empresas_nome_key',
        columns: ['nome'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'usuarios',
        constraint: 'usuarios_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'contactos',
        index: 'contactos_empresaId_idx_2ace4994',
        columns: ['empresaId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'requisitos',
        index: 'requisitos_vagaId_idx_ec197b4f',
        columns: ['vagaId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'vagas',
        index: 'vagas_empresaId_idx_2ace4994',
        columns: ['empresaId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'contactos',
        foreignKey: {
          name: 'contactos_empresaId_fkey',
          columns: ['empresaId'],
          references: { schema: 'public', table: 'empresas', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'requisitos',
        foreignKey: {
          name: 'requisitos_vagaId_fkey',
          columns: ['vagaId'],
          references: { schema: 'public', table: 'vagas', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'vagas',
        foreignKey: {
          name: 'vagas_empresaId_fkey',
          columns: ['empresaId'],
          references: { schema: 'public', table: 'empresas', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

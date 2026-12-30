#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/155ad371345e8b251f6724fb1c0717dcd74a124d9cc48c2ccaabf704ef178e0c/contract';
import startContract from '../../snapshots/155ad371345e8b251f6724fb1c0717dcd74a124d9cc48c2ccaabf704ef178e0c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7ab1312c37bb557ec56c5a847047ebaf971ed5813b6ff516f0d7cb04f2a221cd/contract';
import endContract from '../../snapshots/7ab1312c37bb557ec56c5a847047ebaf971ed5813b6ff516f0d7cb04f2a221cd/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, lit, sql } from '@prisma/orm-postgres/migration';

/**
 * Junta instruções de dados à operação de esquema que criou a coluna.
 * Empresas e contactos que já existiam antes da verificação passam a verificados
 * para não desaparecerem da área pública; os novos continuam a nascer por verificar.
 * As mensagens antigas deixam de mencionar a marca anterior.
 */
function comDados<T extends { execute: readonly { description: string; sql: string }[] }>(
  operacao: Promise<T>,
  ...instrucoes: string[]
): Promise<T> {
  return operacao.then((op) => ({
    ...op,
    execute: [
      ...op.execute,
      ...instrucoes.map((sql) => ({ description: 'Atualizar dados existentes', sql })),
    ],
  }));
}

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'contactos',
        column: col('vagaId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      comDados(
        this.addColumn({
          schema: 'public',
          table: 'contactos',
          column: col('verificado', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        }),
        'UPDATE "public"."contactos" SET "verificado" = true',
      ),
      comDados(
        this.addColumn({
          schema: 'public',
          table: 'empresas',
          column: col('verificada', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        }),
        'UPDATE "public"."empresas" SET "verificada" = true',
      ),
      this.addColumn({
        schema: 'public',
        table: 'vagas',
        column: col('categoria', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'vagas',
        column: col('confirmadaEm', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      comDados(
        this.addColumn({
          schema: 'public',
          table: 'vagas',
          column: col('dataPublicacao', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        }),
        `UPDATE "public"."vagas" SET "prompt" = replace("prompt", 'Find My Job', 'Minha Vaga') WHERE "prompt" LIKE '%Find My Job%'`,
      ),
      this.addColumn({
        schema: 'public',
        table: 'vagas',
        column: col('dataValidade', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'vagas',
        column: col('informacoesAdicionais', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'vagas',
        column: col('responsabilidades', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'vagas',
        column: col('tipo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'contactos',
        index: 'contactos_vagaId_idx_ec197b4f',
        columns: ['vagaId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'contactos',
        foreignKey: {
          name: 'contactos_vagaId_fkey',
          columns: ['vagaId'],
          references: { schema: 'public', table: 'vagas', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

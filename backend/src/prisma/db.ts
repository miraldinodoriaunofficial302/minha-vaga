import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  // O pooler do Neon recusa parâmetros que o Prisma 8 envia ao ligar: em produção usa-se o endereço direto.
  url: (process.env['DATABASE_URL_UNPOOLED'] || process.env['DATABASE_URL'])!,
  // Em serverless as instâncias adormecem: não guardar ligações paradas que o Neon entretanto fecha.
  ...(process.env['VERCEL'] ? { poolOptions: { idleTimeoutMillis: 5_000, connectionTimeoutMillis: 10_000 } } : {}),
});

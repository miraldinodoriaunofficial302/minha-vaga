// Ferramenta temporária de apoio ao deploy: copia os dados locais para o PostgreSQL de produção.
import fs from 'node:fs';
import pg from 'pg';

const localUrl = (() => {
  const line = fs.readFileSync(new URL('./.env', import.meta.url), 'utf8').split(/\r?\n/).find((l) => l.startsWith('DATABASE_URL='));
  return line.slice('DATABASE_URL='.length).trim().replace(/^['"]|['"]$/g, '');
})();

const targetUrl = process.env.TARGET_DATABASE_URL;
const cmd = process.argv[2] ?? 'counts';
const tables = ['usuarios', 'empresas', 'vagas', 'contactos', 'requisitos', 'mensagens'];

async function counts(client, label) {
  const out = { label };
  for (const t of tables) {
    const r = await client.query(`select count(*)::int as n from public.${t}`);
    out[t] = r.rows[0].n;
  }
  console.log(JSON.stringify(out));
}

if (cmd === 'counts') {
  const c = new pg.Client({ connectionString: localUrl });
  await c.connect();
  await counts(c, 'local');
  await c.end();
} else if (cmd === 'count-target') {
  if (!targetUrl) throw new Error('Falta TARGET_DATABASE_URL');
  const c = new pg.Client({ connectionString: targetUrl });
  await c.connect();
  await counts(c, 'target');
  await c.end();
} else if (cmd === 'copy') {
  if (!targetUrl) throw new Error('Falta TARGET_DATABASE_URL');
  const src = new pg.Client({ connectionString: localUrl });
  const dst = new pg.Client({ connectionString: targetUrl });
  await src.connect();
  await dst.connect();
  try {
    await dst.query('BEGIN');
    // Desliga as constraints por ordem segura: filhos primeiro.
    const order = [...tables].reverse();
    for (const t of order) await dst.query(`delete from public.${t}`);
    for (const t of tables) {
      const cols = (await src.query(
        `select column_name from information_schema.columns where table_schema='public' and table_name=$1 order by ordinal_position`,
        [t],
      )).rows.map((r) => r.column_name);
      const data = await src.query(`select * from public.${t} order by id`);
      const colSql = cols.map((c) => `"${c}"`).join(', ');
      for (const row of data.rows) {
        const vals = cols.map((c) => row[c]);
        const params = cols.map((_, i) => `$${i + 1}`).join(', ');
        await dst.query(`insert into public.${t} (${colSql}) values (${params})`, vals);
      }
      if (cols.includes('id')) {
        await dst.query(
          `select setval(pg_get_serial_sequence('public.${t}', 'id'), coalesce(max(id), 1), max(id) is not null) from public.${t}`,
        );
      }
      console.log(`copiadas ${data.rowCount} linhas de ${t}`);
    }
    await dst.query('COMMIT');
    await counts(dst, 'target-after-copy');
  } catch (e) {
    await dst.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    await src.end();
    await dst.end();
  }
} else {
  throw new Error('Comando desconhecido: ' + cmd);
}

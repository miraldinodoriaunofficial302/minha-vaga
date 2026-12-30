// Compila o backend para a Vercel (Build Output API): um único ficheiro com todo o código.
// Sem isto a função falha ao arrancar, porque o Node não resolve imports sem extensão ("./utils/cors").
import { build } from "esbuild";
import { cp, mkdir, writeFile } from "node:fs/promises";

const saida = ".vercel/output";
const func = `${saida}/functions/index.func`;

await mkdir(func, { recursive: true });

await build({
  entryPoints: ["src/index.ts"],
  outfile: `${func}/index.mjs`,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  // bcrypt tem um binário nativo: vai como pasta e não dentro do ficheiro.
  external: ["bcrypt", "pg-native"],
  // Dependências CommonJS dentro de um ficheiro ESM precisam destes nomes.
  banner: {
    js: 'import { createRequire as __cr } from "node:module"; import { fileURLToPath as __fu } from "node:url"; const require = __cr(import.meta.url); const __filename = __fu(import.meta.url); const __dirname = __fu(new URL(".", import.meta.url));',
  },
  logLevel: "warning",
});

for (const pacote of ["bcrypt", "node-gyp-build"]) {
  await cp(`node_modules/${pacote}`, `${func}/node_modules/${pacote}`, { recursive: true, dereference: true });
}

const json = (ficheiro, dados) => writeFile(ficheiro, JSON.stringify(dados, null, 2));
await json(`${func}/package.json`, { type: "module" });
await json(`${func}/.vc-config.json`, {
  runtime: "nodejs26.x",
  handler: "index.mjs",
  launcherType: "Nodejs",
  shouldAddHelpers: false,
  supportsResponseStreaming: true,
  // A análise de currículos pode esperar 75 s pela IA.
  maxDuration: 120,
});
await json(`${saida}/config.json`, { version: 3, routes: [{ src: "/(.*)", dest: "/index" }] });
console.log("Backend compilado para a Vercel.");

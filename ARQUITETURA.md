# Minha Vaga — Arquitetura do produto

> **A oportunidade é nossa. A candidatura é tua.**
>
> Plataforma de oportunidades de emprego em Angola. O candidato explora vagas sem conta, prepara a mensagem de candidatura e contacta diretamente a empresa por WhatsApp ou e-mail. A Minha Vaga não recebe currículos, não envia candidaturas e não cobra pela descoberta ou pelo contacto.

## 1. Estado atual

A aplicação foi evoluída a partir do “Find My Job”, mantendo a base técnica e os módulos que já funcionavam:

- **Backend:** Express 5 + TypeScript + Prisma 8 (contrato) + PostgreSQL + JWT (cookie `HttpOnly` no login) + bcrypt + Helmet + rate limiting + Zod + Gemini. Corre na porta `5000`.
- **Frontend:** TanStack Start + React 19 + TanStack Router + TanStack Query + Tailwind CSS v4 + shadcn/ui + Vite 8. Em desenvolvimento corre na porta `3001`.
- **Comunicação:** o browser fala com o servidor do frontend (server functions); este fala com o backend usando `API_URL` (por omissão `http://localhost:5000`). O token de sessão fica num cookie `fmj_session` do frontend e é enviado ao backend como `Authorization: Bearer`.

A marca pública é **Minha Vaga** em títulos, metadados, logo, favicon, rodapé e textos. Identificadores internos (`prompt`, `vagas`, `empresas`, `contactos`, etc.) e rotas da API foram mantidos para não quebrar contratos.

## 2. Mapa de páginas

### Área pública

| Rota | Função |
| --- | --- |
| `/` | Landing: hero, pesquisa por palavra-chave e localização, oportunidades recentes, destaques, como funciona, empresas, perguntas frequentes e missão. |
| `/vagas` | Listagem com pesquisa por função/empresa/palavra-chave/categoria/requisito, filtro por localidade e por área/categoria. |
| `/vagas/$id` | Detalhe: estado real, data de publicação/validade, descrição, responsabilidades, requisitos, informações adicionais, “Como candidatar-se”, mensagem de candidatura e contacto revelado só após clique. |
| `/empresas` | Empresas verificadas. |
| `/empresas/$id` | Perfil institucional, vagas abertas e contacto geral revelado só após clique. |
| `/login` | Entrada da equipa de gestão (ADMIN/MANAGER). “Sou uma empresa” conduz aqui: não existe auto-registo público de empresas. |

### Painel de gestão (autenticado)

| Rota | Acesso | Função |
| --- | --- | --- |
| `/admin` | ADMIN, MANAGER | Dashboard com indicadores reais, vagas por empresa, vagas por zona, últimas publicações e lista “A precisar de atenção”. |
| `/admin/vagas` | ADMIN, MANAGER | Publicar/editar/eliminar vagas, atualizar mensagem de candidatura, gerir requisitos e contactos específicos da vaga, confirmar validade, marcar como preenchida/reabrir. |
| `/admin/empresas` | ADMIN, MANAGER | Registar/editar empresas, e-mail institucional, contactos telefónicos gerais, verificação de empresas e de contactos. |
| `/admin/requisitos` | ADMIN, MANAGER | Vista transversal de requisitos por vaga; adicionar e remover. |
| `/admin/curriculos` | ADMIN, MANAGER | **Currículos & IA** — módulo separado e experimental de análise de PDF com Gemini. Não é obrigatório para o candidato nem bloqueia a candidatura direta. |
| `/admin/utilizadores` | Apenas ADMIN | Gestão de utilizadores do painel (mantida como estava). |

## 3. Fluxos principais

### Candidato

1. Pesquisa e filtra vagas em `/vagas` ou na landing, sem conta.
2. Abre o detalhe e lê toda a informação da oportunidade.
3. Personaliza a **Mensagem de candidatura** no campo editável (a versão original da vaga não é alterada) e copia-a.
4. Clica em **Mostrar contacto**; o pedido é feito por `POST` e o backend só devolve contactos se a vaga estiver disponível, dentro do prazo e de empresa verificada.
5. Escolhe telefone (ligar/WhatsApp) e/ou e-mail:
   - WhatsApp: `https://wa.me/244<telefone>?text=<mensagem codificada>`;
   - e-mail: `mailto:<email>?subject=<assunto>&body=<mensagem com CRLF>`;
   - alternativa manual: copiar telefone/e-mail/mensagem.
6. Anexa o currículo (PDF) e envia a candidatura na própria conversa/e-mail. A plataforma não simula nem executa envios.

### Empresa / equipa de gestão

1. A equipa regista a empresa em `/admin/empresas` (nasce `verificada = false`) e adiciona telefones e e-mail.
2. Confirma os dados e verifica a empresa e cada contacto telefónico. Só então aparecem na área pública.
3. Publica a vaga em `/admin/vagas` com descrição, área/categoria, tipo, responsabilidades, requisitos, informações adicionais, validade e mensagem de candidatura (gerada com IA ou escrita à mão).
4. Pode associar contactos específicos à vaga, para além dos contactos gerais da empresa.
5. Confirma periodicamente a validade (“Ainda válida”), atualiza a data-limite ou marca como preenchida. Vagas preenchidas ou expiradas deixam de aparecer na listagem e os seus contactos deixam de ser revelados; o detalhe continua acessível com o estado real.

## 4. Modelo de dados

Base de dados PostgreSQL `findmyjob` (o nome da base é herança técnica e não afeta a marca). Tabelas em `public`:

- **`usuarios`** — `id`, `nome`, `email` (único), `senha` (bcrypt), `role` (`ADMIN` | `MANAGER`), `token`, `createdAt`.
- **`empresas`** — `id`, `nome` (único), `localidade`, `descricao`, `email`, `verificada` (novo, `false` por omissão).
- **`contactos`** — `id`, `telefone` (único, 9 dígitos iniciados por 9), `empresaId`, `vagaId` (novo, opcional; quando preenchido é um contacto só dessa vaga), `verificado` (novo, `false` por omissão).
- **`vagas`** — `id`, `titulo`, `empresaId`, `descricao`, `prompt` (mensagem de candidatura), `responsabilidades`, `informacoesAdicionais`, `categoria`, `tipo`, `dataPublicacao` (novo, preenchida automaticamente), `dataValidade`, `confirmadaEm`, `status` (`DISPONIVEL` | `PREENCHIDA`).
- **`requisitos`** — `id`, `requisito`, `vagaId`.
- **`mensagens`** — tabela legada de mensagens de contacto, mantida sem alterações e sem uso nos fluxos atuais.

Relações com `onDelete: Cascade` em `vagas → requisitos/contactos` e `empresas → vagas/contactos` (apagar uma empresa remove as suas vagas e contactos; apagar uma vaga remove requisitos e contactos específicos).

### Regras de visibilidade

- **Empresa pública:** só `verificada = true`; caso contrário, `GET /empresas/:id` e `GET /empresas/:id/contactos` devolvem `404`.
- **Vaga em listagem pública:** `status = DISPONIVEL`, não expirada (`dataValidade` nula ou futura) e empresa verificada.
- **Detalhe público de vaga:** existe para vaga de empresa verificada, mesmo preenchida ou expirada; inclui `expirada` e o estado real, mas nunca contactos.
- **Contactos de vaga:** apenas se a vaga estiver disponível, não expirada e a empresa verificada. Incluem contactos gerais verificados da empresa e contactos verificados específicos da vaga, sem duplicar telefones. O e-mail da empresa é devolvido na revelação.
- **Listagens e detalhe público:** nunca expõem telefones, e-mail nem a lista de contactos; apenas `temContacto` e `temTelefone`.

## 5. API do backend

Prefixo base `http://localhost:5000`. Autenticação por cookie `accessToken` ou `Authorization: Bearer <jwt>`.

### Público

| Método e rota | Descrição |
| --- | --- |
| `GET /` | Saúde da API. |
| `GET /vagas` | Lista pública filtrada (404 se vazia; o frontend trata como lista vazia). |
| `GET /vagas/:id` | Detalhe público com `expirada`, `empresa.temContacto` e `empresa.temTelefone`. |
| `GET /vagas/:id/contactos` | Revelação de contactos (limitada por IP). 404 se não disponível/expirada/empresa não verificada. |
| `GET /empresas` | Empresas verificadas. |
| `GET /empresas/:id` | Empresa verificada com vagas públicas. |
| `GET /empresas/:id/contactos` | Revelação de contactos gerais verificados (limitada por IP). |

### Autenticado (ADMIN ou MANAGER, salvo indicação)

| Método e rota | Descrição |
| --- | --- |
| `POST /auth` | Login; devolve cookie `accessToken` `HttpOnly`. |
| `GET /auth/me` | Perfil da sessão. |
| `POST /auth/logout` | Termina a sessão. |
| `GET /vagas/gestao` | Todas as vagas com empresa, contactos, requisitos e `expirada`. |
| `POST /vagas` | Criar vaga. |
| `PATCH /vagas/:id` | Edição parcial (campos não enviados mantêm-se). |
| `PATCH /vagas/:id/prompt` | Atualizar mensagem de candidatura (20–1500 caracteres). |
| `POST /vagas/:id/confirmar` | Registar confirmação de validade; opcionalmente `{ status }`. |
| `DELETE /vagas/:id` | Eliminar vaga (`204`). |
| `POST /vagas/prompt` | Gerar mensagem com Gemini (limitado por IP; requer `GEMINI_API_KEY`). |
| `POST /requisitos` / `DELETE /requisitos/:id` | Adicionar / remover requisito (`204`). |
| `POST /contactos` | Adicionar contacto geral ou específico da vaga; nasce por verificar. |
| `PATCH /contactos/:id/verificar` | `{ verificado: boolean }`. |
| `DELETE /contactos/:id` | Remover contacto (`204`). |
| `GET /empresas/gestao` | Empresas com e-mail, contactos e vagas. |
| `POST /empresas` | Registar empresa; nasce por verificar. |
| `PATCH /empresas/:id` | Editar dados institucionais (inclui e-mail; vazio remove). |
| `PATCH /empresas/:id/email` | Atualizar apenas o e-mail. |
| `PATCH /empresas/:id/verificar` | `{ verificada: boolean }`. |
| `GET /users`, `POST /users`, `PUT /users/:id`, `DELETE /users/:id` | Gestão de utilizadores — **apenas ADMIN**; `MANAGER` recebe `403`. |
| `/curriculos` | Módulo existente de análise de currículo com Gemini (mantido). |

Erros de validação devolvem `400` com `{ status, code, message, details: { field, message }, data }`; conflitos de unicidade (`23505`) devolvem `409`; violações de chave estrangeira (`23503`) devolvem `400`.

## 6. Decisões de produto e técnicas

- **Sem contas de candidato, sem perfil obrigatório, sem mensagens internas.** O candidato contacta a empresa fora da plataforma.
- **IA como complemento:** ajuda a escrever a mensagem de candidatura e, no módulo separado, a analisar currículos. Se a IA falhar, a publicação continua possível com o modelo padrão.
- **Verificação administrativa:** empresas e contactos novos ficam ocultos até verificação; a migração marcou os registos existentes como verificados para não interromper o serviço.
- **Mensagem de candidatura:** o campo interno continua a chamar-se `prompt`; na interface pública e no painel chama-se sempre “Mensagem de candidatura”. O modelo padrão segue o texto pedido: “Exmos. Senhores, … [NOME DA VAGA] … [NOME COMPLETO] … [O TEU NOME]”.
- **Contactos escondidos até clique:** o HTML público não contém telefones nem e-mail; a revelação é feita por `POST` através do servidor do frontend, com o IP do visitante encaminhado para o rate limiter.
- **Protótipo `cursos` removido:** a rota `/cursos`, dados fictícios e componentes não ligados foram eliminados; `/cursos` devolve 404.

## 7. Migração de base de dados

- Contrato Prisma 8: `backend/src/prisma/contract.prisma` (hash atual `7ab1312c37bb557ec56c5a847047ebaf971ed5813b6ff516f0d7cb04f2a221cd`).
- Migração: `backend/migrations/app/20261230T0633_minha_vaga_evolucao/` — 12 operações (colunas novas, relação de contacto por vaga, índices/constraints) e backfill:
  - `empresas.verificada = true` e `contactos.verificado = true` nos registos existentes;
  - substituição de “Find My Job” por “Minha Vaga” em mensagens antigas.
- Estado local: migração **aplicada** em 30/12/2026; 2 empresas e 4 contactos existentes ficaram verificados; 5 vagas existentes receberam `dataPublicacao`.
- Noutro ambiente, com backup prévio: `cd backend` e `.\node_modules\.bin\prisma.exe db migrate` (ou `prisma db migrate --to 7ab1312c37bb`). Verificar depois com `prisma migration status`.

## 8. Prioridades e próximos passos

Já coberto nesta evolução: identidade, landing, pesquisa/listagem, detalhe, mensagem de candidatura, WhatsApp/e-mail, gestão de vagas, empresas/contactos, estados/validade, responsividade e verificação administrativa.

Fica fora do âmbito atual e pode ser feito depois, sem alterar a filosofia:

1. **Testes automatizados versionados** (API, componentes e E2E) e CI; os testes desta evolução foram executados manualmente/por scripts temporários.
2. **Paginação/pesquisa no servidor** quando o volume de vagas crescer; hoje a listagem pública é filtrada no cliente.
3. **Auto-registo de empresas com verificação documental**, se o produto o justificar; hoje é a equipa que regista e verifica.
4. **Área privada premium de currículos/IA** (ideia futura), separada da candidatura direta e sempre opcional.
5. **Mais dados de contacto por vaga** (ex.: e-mail específico da vaga), caso se venha a revelar necessário.
6. **Monitorização e cópias de segurança** da base de dados e dos ficheiros de ambiente; o projeto não está neste momento num repositório Git.

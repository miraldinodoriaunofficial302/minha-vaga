# Copilot Instructions — Minha Vaga (find-my-job)

## Build, test, and lint commands

### Backend (`/backend`)
- **Development Server:** `bun run dev` (runs `tsx --env-file=.env --watch src/index.ts` on port `5000`)
- **Prisma Contract Emit:** `bun run contract:emit`

### Frontend (`/meu-frontend`)
- **Development Server:** `bun run dev` (runs `vite dev --port 3001`)
- **Production Build:** `bun run build` (runs `vite build`)
- **Preview Build:** `bun run preview` (runs `vite preview`)

---

## High-level architecture

"Minha Vaga" is an employment opportunities platform for Angola where candidates browse listings anonymously, prepare application messages, and contact companies directly via WhatsApp or e-mail.

- **Backend (`/backend`):** Express 5 with TypeScript, Prisma 8, PostgreSQL, JWT (HttpOnly cookie), bcrypt, Helmet, rate limiting, Zod, and Gemini integration. Runs on port `5000`.
- **Frontend (`meu-frontend`):** TanStack Start (React 19), TanStack Router, TanStack Query, Tailwind CSS v4, shadcn/ui, and Vite 8. Runs on port `3001`.
- **Communication Flow:** The browser communicates with the frontend server (server functions), which securely forwards requests to the backend (`API_URL`, defaulting to `http://localhost:5000`). Session tokens are stored in the frontend `fmj_session` cookie and forwarded as `Authorization: Bearer`.

---

## Key conventions

- **Branding vs. Technical Identifiers:** The public brand is **Minha Vaga** (in UI, metadata, logos, and footers), but internal technical identifiers (`prompt`, `vagas`, `empresas`, `contactos`, API routes) are preserved to maintain data contracts.
- **Privacy & Contact Revelation:** Public lists and detail views never expose phone numbers or emails directly; contacts are revealed only upon explicit user interaction (via `POST` requests limited by IP) when the company is verified and the job is valid/active.
- **No Direct Submissions:** The platform does not collect CVs or submit applications on behalf of candidates. Candidates copy customized messages and contact employers directly via WhatsApp (`wa.me`) or e-mail (`mailto:`).

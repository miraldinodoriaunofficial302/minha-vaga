import { createServerFn } from '@tanstack/react-start'
import { getRequestIP } from '@tanstack/react-start/server'
import { z } from 'zod'
import { api, describeError, getList, getOne } from './api.server'
import { clearSession, readSession, writeSession } from './session.server'
import {
  contactoCreateSchema,
  emailEmpresaSchema,
  empresaSchema,
  loginSchema,
  promptSchema,
  requisitoSchema,
  utilizadorSchema,
  vagaSchema,
} from '#/lib/schemas'
import type { AnaliseCurriculo, AnaliseResult, Contacto, ContactosResult, Empresa, EmpresaGestao, PromptResult, Result, Role, SessionUser, Utilizador, Vaga, VagaGestao } from '#/lib/types'

const id = z.number().int().positive()

/**
 * O backend limita pedidos por IP e, sem isto, veria todos os visitantes com o IP deste servidor.
 * Ative TRUST_PROXY=true só se houver um proxy (Vercel, nginx, Cloudflare...) à frente do site.
 */
function clientIp(): Record<string, string> {
  const ip = getRequestIP({ xForwardedFor: process.env.TRUST_PROXY === 'true' })
  if (!ip) return {}
  // Na Vercel o X-Forwarded-For é substituído pelo caminho: o backend lê o IP no cabeçalho protegido pela chave.
  const chave = process.env.INTERNAL_KEY
  return { 'X-Forwarded-For': ip, ...(chave ? { 'X-Visitor-Ip': ip, 'X-Internal-Key': chave } : {}) }
}

/* ---------- Leitura pública ---------- */

export const fetchVagas = createServerFn({ method: 'GET' }).handler(() => getList<Vaga>('/vagas'))
export const fetchEmpresas = createServerFn({ method: 'GET' }).handler(() => getList<Empresa>('/empresas'))
export const fetchVaga = createServerFn({ method: 'GET' })
  .validator(id)
  .handler(({ data }) => getOne<Vaga>(`/vagas/${data}`))
export const fetchEmpresa = createServerFn({ method: 'GET' })
  .validator(id)
  .handler(({ data }) => getOne<Empresa>(`/empresas/${data}`))

/** POST para que nada (pré-carregamento, robôs, cache) revele contactos sem um clique. */
export const revelarContactos = createServerFn({ method: 'POST' })
  .validator(z.object({ de: z.enum(['vagas', 'empresas']), id }))
  .handler(async ({ data }): Promise<ContactosResult> => {
    try {
      const res = await api.get(`/${data.de}/${data.id}/contactos`, { headers: clientIp() })
      const { contactos, email } = res.data.data as { contactos: Contacto[]; email: string | null }
      return { ok: true, contactos, email }
    } catch (error) {
      return { ok: false, message: describeError(error).message }
    }
  })

/* ---------- Sessão ---------- */

export const fetchSession = createServerFn({ method: 'GET' }).handler(async (): Promise<SessionUser | null> => {
  const s = await readSession()
  return s ? { id: s.id, nome: s.nome, email: s.email, role: s.role } : null
})

export const login = createServerFn({ method: 'POST' })
  .validator(loginSchema)
  .handler(async ({ data }): Promise<Result> => {
    try {
      const res = await api.post('/auth', data, { headers: clientIp() })
      // O backend entrega o token apenas num cookie HttpOnly.
      const token = res.headers['set-cookie']?.map((c) => /^accessToken=([^;]+)/.exec(c)?.[1]).find(Boolean)
      if (!token) throw new Error('Resposta de login sem cookie de sessão.')
      const { id: userId, email } = res.data.data as { id: number; email: string }
      // O papel e a validade vêm do JWT. A autorização real continua a ser feita no backend.
      const payload = JSON.parse(Buffer.from(token.split('.')[1]!, 'base64url').toString()) as { role: Role; exp: number }
      const profile = await api
        .get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.data.data as Utilizador)
        .catch(() => null)
      await writeSession({ id: userId, email, token, role: payload.role, exp: payload.exp, nome: profile?.nome ?? email })
      return { ok: true }
    } catch (error) {
      return { ok: false, message: describeError(error).message }
    }
  })

export const logout = createServerFn({ method: 'POST' }).handler(() => {
  clearSession()
})

/* ---------- Escrita (autenticada) ---------- */

async function authed(
  run: (headers: { Authorization: string }) => Promise<{ data?: { data?: { id?: number } } }>,
  roles: Role[] = ['ADMIN', 'MANAGER'],
): Promise<Result> {
  const session = await readSession()
  if (!session) return { ok: false, expired: true, message: 'A sua sessão terminou. Entre novamente.' }
  if (!roles.includes(session.role)) return { ok: false, message: 'Não tem permissão para esta ação.' }
  try {
    const res = await run({ Authorization: `Bearer ${session.token}` })
    return { ok: true, id: res.data?.data?.id }
  } catch (error) {
    const e = describeError(error)
    if (e.status === 401) {
      clearSession()
      return { ok: false, expired: true, message: 'A sua sessão terminou. Entre novamente.' }
    }
    return { ok: false, message: e.message, field: e.field }
  }
}

export const createEmpresa = createServerFn({ method: 'POST' })
  .validator(empresaSchema)
  .handler(({ data }) => authed((headers) => api.post('/empresas', data, { headers })))

export const createContacto = createServerFn({ method: 'POST' })
  .validator(contactoCreateSchema)
  .handler(({ data }) => authed((headers) => api.post('/contactos', data, { headers })))

export const verificarContacto = createServerFn({ method: 'POST' })
  .validator(z.object({ id, verificado: z.boolean() }))
  .handler(({ data }) =>
    authed((headers) => api.patch(`/contactos/${data.id}/verificar`, { verificado: data.verificado }, { headers })),
  )

export const deleteContacto = createServerFn({ method: 'POST' })
  .validator(id)
  .handler(({ data }) => authed((headers) => api.delete(`/contactos/${data}`, { headers })))

export const createVaga = createServerFn({ method: 'POST' })
  .validator(vagaSchema)
  .handler(({ data }) => authed((headers) => api.post('/vagas', data, { headers })))

/** Edição completa da vaga (dados, estado, validade e mensagem de candidatura). */
export const updateVaga = createServerFn({ method: 'POST' })
  .validator(vagaSchema.extend({ id }))
  .handler(({ data }) => {
    const { id: vagaId, ...dados } = data
    return authed((headers) => api.patch(`/vagas/${vagaId}`, dados, { headers }))
  })

export const confirmarVaga = createServerFn({ method: 'POST' })
  .validator(z.object({ id, status: z.enum(['DISPONIVEL', 'PREENCHIDA']).optional() }))
  .handler(({ data }) =>
    authed((headers) => api.post(`/vagas/${data.id}/confirmar`, { status: data.status }, { headers })),
  )

export const deleteVaga = createServerFn({ method: 'POST' })
  .validator(id)
  .handler(({ data }) => authed((headers) => api.delete(`/vagas/${data}`, { headers })))

export const updatePrompt = createServerFn({ method: 'POST' })
  .validator(z.object({ id, prompt: promptSchema }))
  .handler(({ data }) => authed((headers) => api.patch(`/vagas/${data.id}/prompt`, { prompt: data.prompt }, { headers })))

/** Vazio apaga o e-mail. */
export const updateEmailEmpresa = createServerFn({ method: 'POST' })
  .validator(z.object({ id, email: emailEmpresaSchema }))
  .handler(({ data }) => authed((headers) => api.patch(`/empresas/${data.id}/email`, { email: data.email }, { headers })))

/** Edição dos dados institucionais da empresa. */
export const updateEmpresa = createServerFn({ method: 'POST' })
  .validator(empresaSchema.extend({ id }))
  .handler(({ data }) => {
    const { id: empresaId, ...dados } = data
    return authed((headers) => api.patch(`/empresas/${empresaId}`, dados, { headers }))
  })

/** Publica ou retira a empresa da área pública (verificação administrativa). */
export const verificarEmpresa = createServerFn({ method: 'POST' })
  .validator(z.object({ id, verificada: z.boolean() }))
  .handler(({ data }) =>
    authed((headers) => api.patch(`/empresas/${data.id}/verificar`, { verificada: data.verificada }, { headers })),
  )

/** Vagas para o painel: inclui preenchidas, expiradas e de empresas por verificar. */
export const fetchVagasGestao = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw new Error('A sua sessão terminou. Entre novamente.')
  try {
    const res = await api.get('/vagas/gestao', { headers: { Authorization: `Bearer ${session.token}` } })
    return res.data.data as VagaGestao[]
  } catch (error) {
    throw new Error(describeError(error).message)
  }
})

export const gerarPrompt = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      titulo: z.string(),
      descricao: z.string(),
      empresaId: id,
      requisitos: z.array(z.string()),
      responsabilidades: z.string().optional(),
      informacoesAdicionais: z.string().optional(),
      categoria: z.string().optional(),
      tipo: z.string().optional(),
    }),
  )
  .handler(async ({ data }): Promise<PromptResult> => {
    const session = await readSession()
    if (!session) return { ok: false, expired: true, message: 'A sua sessão terminou. Entre novamente.' }
    try {
      const res = await api.post('/vagas/prompt', data, {
        headers: { Authorization: `Bearer ${session.token}` },
        // Mais do que os 30 s que o backend dá à IA.
        timeout: 40_000,
      })
      return { ok: true, prompt: (res.data.data as { prompt: string }).prompt }
    } catch (error) {
      const e = describeError(error)
      return { ok: false, expired: e.status === 401, message: e.message }
    }
  })

export const createRequisito = createServerFn({ method: 'POST' })
  .validator(requisitoSchema)
  .handler(({ data }) => authed((headers) => api.post('/requisitos', data, { headers })))

export const deleteRequisito = createServerFn({ method: 'POST' })
  .validator(id)
  .handler(({ data }) => authed((headers) => api.delete(`/requisitos/${data}`, { headers })))

/** Empresas com telefones, para o painel. */
export const fetchEmpresasGestao = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw new Error('A sua sessão terminou. Entre novamente.')
  try {
    const res = await api.get('/empresas/gestao', { headers: { Authorization: `Bearer ${session.token}` } })
    return res.data.data as EmpresaGestao[]
  } catch (error) {
    throw new Error(describeError(error).message)
  }
})

/* ---------- Currículos ---------- */

/** O PDF passa por aqui e segue para o backend; não é guardado. */
export const analisarCurriculo = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error('Formulário inválido.')
    return data
  })
  .handler(async ({ data }): Promise<AnaliseResult> => {
    const session = await readSession()
    if (!session) return { ok: false, expired: true, message: 'A sua sessão terminou. Entre novamente.' }
    try {
      const res = await api.post('/curriculos/analisar', data, {
        headers: { Authorization: `Bearer ${session.token}` },
        // A IA demora: tem de esperar mais do que o limite do próprio backend (75 s).
        timeout: 90_000,
      })
      return { ok: true, analise: res.data.data as AnaliseCurriculo }
    } catch (error) {
      const e = describeError(error)
      return { ok: false, expired: e.status === 401, message: e.message }
    }
  })

/* ---------- Utilizadores (só ADMIN) ---------- */

export const fetchUtilizadores = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (session?.role !== 'ADMIN') return []
  try {
    const res = await api.get('/users', { headers: { Authorization: `Bearer ${session.token}` } })
    return res.data.data as Utilizador[]
  } catch (error) {
    if (describeError(error).status === 404) return []
    throw new Error(describeError(error).message)
  }
})

export const createUtilizador = createServerFn({ method: 'POST' })
  .validator(utilizadorSchema)
  .handler(({ data }) => authed((headers) => api.post('/users', data, { headers }), ['ADMIN']))

export const updateUtilizador = createServerFn({ method: 'POST' })
  .validator(z.object({ id, nome: utilizadorSchema.shape.nome, email: utilizadorSchema.shape.email }))
  .handler(({ data }) =>
    authed((headers) => api.put(`/users/${data.id}`, { nome: data.nome, email: data.email }, { headers }), ['ADMIN']),
  )

export const deleteUtilizador = createServerFn({ method: 'POST' })
  .validator(id)
  .handler(async ({ data }): Promise<Result> => {
    const session = await readSession()
    if (session?.id === data) return { ok: false, message: 'Não pode eliminar a sua própria conta.' }
    return authed((headers) => api.delete(`/users/${data}`, { headers }), ['ADMIN'])
  })

import { sealData, unsealData } from 'iron-session'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import type { SessionUser } from '#/lib/types'

export type Session = SessionUser & { token: string; exp: number }

const COOKIE = 'fmj_session'

function password() {
  const secret = process.env.SESSION_SECRET
  if (secret && secret.length >= 32) return secret
  if (process.env.NODE_ENV === 'production') throw new Error('Defina SESSION_SECRET com pelo menos 32 caracteres.')
  return 'apenas-desenvolvimento-nao-usar-em-producao'
}

export async function readSession(): Promise<Session | null> {
  const sealed = getCookie(COOKIE)
  if (!sealed) return null
  const data = await unsealData<Partial<Session>>(sealed, { password: password() })
  if (!data.token || !data.exp || data.exp * 1000 <= Date.now()) return null
  return data as Session
}

export async function writeSession(session: Session) {
  setCookie(COOKIE, await sealData(session, { password: password() }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.max(0, session.exp - Math.floor(Date.now() / 1000)),
  })
}

export function clearSession() {
  deleteCookie(COOKIE, { path: '/' })
}

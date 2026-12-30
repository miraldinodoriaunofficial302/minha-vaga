// Só corre no servidor: o browser nunca fala direto com o backend nem vê o token.
import axios, { AxiosError } from 'axios'

export const api = axios.create({
  baseURL: process.env.API_URL ?? 'https://minha-vaga-nu.vercel.app',
  // Há erros em que o backend não responde; sem timeout o pedido ficaria pendurado.
  timeout: 10_000,
})

export function describeError(error: unknown) {
  if (error instanceof AxiosError) {
    const body = error.response?.data as { message?: string; details?: { field?: string; message?: string } } | undefined
    return {
      status: error.response?.status,
      field: body?.details?.field,
      message:
        body?.details?.message ??
        body?.message ??
        'O servidor não respondeu. Confirme que o backend está a correr e tente de novo.',
    }
  }
  return { status: undefined, field: undefined, message: 'Ocorreu um erro inesperado.' }
}

/** O backend devolve 404 quando uma lista está vazia. */
export async function getList<T>(url: string): Promise<T[]> {
  try {
    const res = await api.get(url)
    return res.data.data as T[]
  } catch (error) {
    if (describeError(error).status === 404) return []
    throw new Error(describeError(error).message)
  }
}

export async function getOne<T>(url: string): Promise<T | null> {
  try {
    const res = await api.get(url)
    return res.data.data as T
  } catch (error) {
    const status = describeError(error).status
    if (status === 404 || status === 400) return null
    throw new Error(describeError(error).message)
  }
}

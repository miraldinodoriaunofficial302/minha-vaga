import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { VagaResumo } from './types'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export const formatPhone = (n: number) => String(n).replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3')

export const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

export const iniciais = (nome: string) =>
  nome.split(/\s+/).filter((p, i) => i === 0 || p.length > 2).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('')

const dataLonga = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const dataCurta = new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })

/** Data em formato legível (ex.: 30 de dezembro de 2026). Devolve '' se não houver data válida. */
export function formatarData(valor?: string | null) {
  if (!valor) return ''
  const d = new Date(valor)
  return Number.isNaN(d.getTime()) ? '' : dataLonga.format(d)
}

/** Data curta para cartões e listas (ex.: 30/12/2026). */
export function formatarDataCurta(valor?: string | null) {
  if (!valor) return ''
  const d = new Date(valor)
  return Number.isNaN(d.getTime()) ? '' : dataCurta.format(d)
}

/** Valor para <input type="date"> a partir de uma data ISO. */
export const dataParaInput = (valor?: string | null) => (valor ? String(valor).slice(0, 10) : '')

/** Hoje em AAAA-MM-DD (para o atributo min do seletor de validade). */
export const hojeInput = () => new Date().toISOString().slice(0, 10)

export function estaExpirada(vaga: Pick<VagaResumo, 'dataValidade'> & { expirada?: boolean }) {
  if (typeof vaga.expirada === 'boolean') return vaga.expirada
  return !!vaga.dataValidade && new Date(vaga.dataValidade).getTime() < Date.now()
}

/** Estado público real de uma vaga: disponível, preenchida ou fora do prazo. */
export function estadoVaga(vaga: Pick<VagaResumo, 'status' | 'dataValidade'> & { expirada?: boolean }): 'DISPONIVEL' | 'PREENCHIDA' | 'EXPIRADA' {
  if (vaga.status === 'PREENCHIDA') return 'PREENCHIDA'
  return estaExpirada(vaga) ? 'EXPIRADA' : 'DISPONIVEL'
}

/** Para vagas sem mensagem própria. Campos entre [ ] são para o candidato completar. */
export const mensagemPadrao = (titulo: string, empresa?: string) =>
  `Exmos. Senhores,\n\nVenho por este meio apresentar a minha candidatura à vaga de ${titulo}${empresa ? ` na ${empresa}` : ''}.\n\nO meu nome é [NOME COMPLETO] e tenho interesse em integrar a vossa equipa.\n\nEm anexo, envio o meu currículo para apreciação.\n\nCom os melhores cumprimentos,\n[O TEU NOME]`

/** A API do clipboard só existe em HTTPS ou localhost; o plano B serve para testar no telemóvel pela rede local. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

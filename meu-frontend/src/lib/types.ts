export type Role = 'ADMIN' | 'MANAGER'
export type StatusVaga = 'DISPONIVEL' | 'PREENCHIDA'

export type Contacto = { id: number; telefone: number; verificado?: boolean; vagaId?: number | null; empresaId?: number }
export type Requisito = { id: number; requisito: string; vagaId: number }

export type VagaResumo = {
  id: number
  titulo: string
  descricao: string
  status: StatusVaga
  empresaId: number
  /** Mensagem de candidatura pronta para o candidato enviar. As vagas antigas podem não ter. */
  prompt: string | null
  responsabilidades: string | null
  informacoesAdicionais: string | null
  categoria: string | null
  tipo: string | null
  dataPublicacao: string
  dataValidade: string | null
  confirmadaEm: string | null
}

export type EmpresaBase = {
  id: number
  nome: string
  localidade: string
  descricao: string
  verificada: boolean
}
type Canais = { temContacto: boolean; temTelefone: boolean }
/** Dados públicos: os telefones e o e-mail só chegam ao browser quando a pessoa pede para os ver. */
export type Empresa = EmpresaBase & Canais & { vagas: VagaResumo[] }
/** Dados do painel. */
export type EmpresaGestao = EmpresaBase & {
  email: string | null
  contactos: Contacto[]
  vagas: (VagaResumo & { expirada?: boolean })[]
}
export type Vaga = VagaResumo & {
  expirada: boolean
  empresa: EmpresaBase & Canais
  requisitos: Requisito[]
}
/** Vaga como aparece no painel de gestão (inclui preenchidas, expiradas e por verificar). */
export type VagaGestao = VagaResumo & {
  expirada: boolean
  empresa: EmpresaGestao
  requisitos: Requisito[]
  contactos?: Contacto[]
}
export type Utilizador = { id: number; nome: string; email: string }
export type SessionUser = { id: number; nome: string; email: string; role: Role }

export type ContactosResult = { ok: true; contactos: Contacto[]; email: string | null } | { ok: false; message: string }

export type AnaliseCurriculo = {
  resumo: string
  pontuacao: number
  pontosFortes: string[]
  melhorias: { problema: string; sugestao: string }[]
  exemplo: { antes: string; depois: string } | null
  vaga: { compatibilidade: 'BAIXA' | 'MEDIA' | 'ALTA'; justificacao: string; cumpre: string[]; emFalta: string[] } | null
}
export type AnaliseResult = { ok: true; analise: AnaliseCurriculo } | { ok: false; message: string; expired?: boolean }

export type PromptResult = { ok: true; prompt: string } | { ok: false; message: string; expired?: boolean }

export type Result = { ok: true; id?: number } | { ok: false; message: string; field?: string; expired?: boolean }

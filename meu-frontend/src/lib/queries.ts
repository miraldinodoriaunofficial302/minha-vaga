import { queryOptions } from '@tanstack/react-query'
import {
  fetchEmpresa,
  fetchEmpresas,
  fetchEmpresasGestao,
  fetchUtilizadores,
  fetchVaga,
  fetchVagas,
  fetchVagasGestao,
} from '#/server/functions'

export const vagasQuery = queryOptions({ queryKey: ['vagas'], queryFn: () => fetchVagas() })
export const vagasGestaoQuery = queryOptions({ queryKey: ['vagas', 'gestao'], queryFn: () => fetchVagasGestao() })
export const empresasQuery = queryOptions({ queryKey: ['empresas'], queryFn: () => fetchEmpresas() })
export const empresasGestaoQuery = queryOptions({ queryKey: ['empresas', 'gestao'], queryFn: () => fetchEmpresasGestao() })
export const vagaQuery = (id: number) => queryOptions({ queryKey: ['vagas', id], queryFn: () => fetchVaga({ data: id }) })
export const empresaQuery = (id: number) =>
  queryOptions({ queryKey: ['empresas', id], queryFn: () => fetchEmpresa({ data: id }) })
export const utilizadoresQuery = queryOptions({ queryKey: ['utilizadores'], queryFn: () => fetchUtilizadores() })

// Espelham os schemas Zod do backend.
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
  senha: z.string().min(1, 'Informe a senha.'),
})

export const telefoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, '').replace(/^\+?244(?=9)/, ''))
  .refine((v) => /^9\d{8}$/.test(v), 'Use 9 dígitos a começar por 9. Ex.: 948 394 839')

export const emailEmpresaSchema = z.string().trim().refine((v) => !v || z.email().safeParse(v).success, 'Informe um e-mail válido.')

/** Mensagem de candidatura: pelo menos 20 caracteres quando preenchida. */
export const promptSchema = z
  .string()
  .trim()
  .min(20, 'Escreva uma mensagem de candidatura com pelo menos 20 caracteres ou gere com IA.')
  .max(1500, 'Máximo de 1500 caracteres.')

/** No formulário da vaga a mensagem pode ficar vazia (o candidato recebe o modelo padrão). */
const promptOpcionalSchema = z
  .string()
  .trim()
  .max(1500, 'Máximo de 1500 caracteres.')
  .refine((v) => !v || v.length >= 20, 'Escreva pelo menos 20 caracteres ou deixe vazio para usar o modelo padrão.')

export const empresaSchema = z.object({
  nome: z.string().trim().min(3, 'O nome precisa de pelo menos 3 caracteres.').max(150, 'Máximo de 150 caracteres.'),
  localidade: z.string().trim().min(3, 'A localidade precisa de pelo menos 3 caracteres.').max(120, 'Máximo de 120 caracteres.'),
  descricao: z.string().trim().min(3, 'A descrição precisa de pelo menos 3 caracteres.').max(4000, 'Máximo de 4000 caracteres.'),
  email: emailEmpresaSchema,
})

export const vagaSchema = z.object({
  titulo: z.string().trim().min(3, 'O título precisa de pelo menos 3 caracteres.').max(200, 'Máximo de 200 caracteres.'),
  empresaId: z.number({ error: 'Escolha a empresa.' }).int().positive('Escolha a empresa.'),
  descricao: z.string().trim().min(3, 'A descrição precisa de pelo menos 3 caracteres.').max(4000, 'Máximo de 4000 caracteres.'),
  status: z.enum(['DISPONIVEL', 'PREENCHIDA']),
  prompt: promptOpcionalSchema,
  responsabilidades: z.string().trim().max(4000, 'Máximo de 4000 caracteres.'),
  informacoesAdicionais: z.string().trim().max(4000, 'Máximo de 4000 caracteres.'),
  categoria: z.string().trim().max(80, 'Máximo de 80 caracteres.'),
  tipo: z.string().trim().max(60, 'Máximo de 60 caracteres.'),
  dataValidade: z
    .string()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Informe uma data válida.')
    .refine((v) => !v || !Number.isNaN(new Date(`${v}T23:59:59.999Z`).getTime()), 'Informe uma data válida.'),
})

export const requisitoSchema = z.object({
  vagaId: z.number().int().positive(),
  requisito: z.string().trim().min(3, 'O requisito precisa de pelo menos 3 caracteres.').max(300, 'Máximo de 300 caracteres.'),
})

export const utilizadorSchema = z.object({
  nome: z.string().trim().min(3, 'O nome precisa de pelo menos 3 caracteres.'),
  email: z.email('Informe um e-mail válido.'),
  senha: z.string().min(6, 'A senha precisa de pelo menos 6 caracteres.'),
  role: z.enum(['ADMIN', 'MANAGER']),
})

export const contactoCreateSchema = z.object({
  telefone: z.number().int().positive(),
  empresaId: z.number().int().positive(),
  vagaId: z.number().int().positive().optional(),
})

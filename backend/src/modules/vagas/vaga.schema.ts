import { z } from "zod";

/** Texto opcional: vazio e null ficam null; undefined desaparece (não altera no PATCH). */
const opcional = (max: number, mensagem: string) =>
  z
    .string()
    .trim()
    .max(max, mensagem)
    .nullish()
    .transform((v) => (v === undefined ? undefined : v || null));

const statusVaga = z.enum(["DISPONIVEL", "PREENCHIDA"]);

const titulo = z
  .string()
  .trim()
  .min(3, "Informe um título com pelo menos 3 caracteres.")
  .max(200, "O título pode ter no máximo 200 caracteres.");

const descricao = z
  .string()
  .trim()
  .min(3, "Informe uma descrição de pelo menos 3 caracteres.")
  .max(4000, "A descrição pode ter no máximo 4000 caracteres.");

const empresaId = z.number().int().positive("Informe um número positivo.");

const prompt = z
  .string()
  .trim()
  .max(1500, "A mensagem pode ter no máximo 1500 caracteres.")
  .nullish()
  .transform((v) => (v === undefined ? undefined : v || null));

/** Data no formato AAAA-MM-DD; o fim do dia é em UTC para cobrir todo o dia em Angola (UTC+1). */
const dataValidade = z
  .union([z.literal(""), z.null(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida (AAAA-MM-DD).")])
  .optional()
  .transform((v) => (v ? new Date(`${v}T23:59:59.999Z`) : v === undefined ? undefined : null));

const campos = {
  titulo,
  descricao,
  status: statusVaga.default("DISPONIVEL"),
  empresaId,
  /** Mensagem de candidatura pronta que o candidato copia ou envia por WhatsApp e e-mail. */
  prompt,
  responsabilidades: opcional(4000, "As responsabilidades podem ter no máximo 4000 caracteres."),
  informacoesAdicionais: opcional(4000, "As informações adicionais podem ter no máximo 4000 caracteres."),
  categoria: opcional(80, "A categoria pode ter no máximo 80 caracteres."),
  tipo: opcional(60, "O tipo de oportunidade pode ter no máximo 60 caracteres."),
  dataValidade,
};

export const vagaSchema = z.object(campos);

/** PATCH parcial: só os campos enviados são alterados. */
export const vagaUpdateSchema = z.object({
  titulo: titulo.optional(),
  descricao: descricao.optional(),
  status: statusVaga.optional(),
  empresaId: empresaId.optional(),
  prompt: prompt,
  responsabilidades: campos.responsabilidades,
  informacoesAdicionais: campos.informacoesAdicionais,
  categoria: campos.categoria,
  tipo: campos.tipo,
  dataValidade: campos.dataValidade,
});

export const vagaPromptSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(20, "Escreva a mensagem de candidatura com pelo menos 20 caracteres.")
    .max(1500, "A mensagem pode ter no máximo 1500 caracteres."),
});

/** Confirmação periódica de que a vaga continua válida (opcionalmente atualizando o estado). */
export const vagaConfirmarSchema = z.object({
  status: statusVaga.optional(),
});

/** Dados da vaga, ainda por publicar ou não, a partir dos quais a IA escreve a mensagem. */
export const gerarPromptSchema = z.object({
  titulo: titulo,
  descricao,
  requisitos: z.array(z.string().trim().min(1).max(300)).max(30).default([]),
  empresaId,
  responsabilidades: opcional(4000, "Demasiado longo."),
  informacoesAdicionais: opcional(4000, "Demasiado longo."),
  categoria: opcional(80, "Demasiado longo."),
  tipo: opcional(60, "Demasiado longo."),
});

export const vagaIdSchema = z.number().positive("Informe um número positivo.");

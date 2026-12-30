import { z } from "zod";

const base = {
  nome: z.string().trim().min(3, "Informe um nome com pelo menos 3 caracteres.").max(150, "O nome pode ter no máximo 150 caracteres."),
  localidade: z
    .string()
    .trim()
    .min(3, "Informe uma localidade com pelo menos 3 caracteres.")
    .max(120, "A localidade pode ter no máximo 120 caracteres."),
  descricao: z
    .string()
    .trim()
    .min(3, "Informe uma descrição com pelo menos 3 caracteres.")
    .max(4000, "A descrição pode ter no máximo 4000 caracteres."),
  email: z
    .union([z.literal("").transform(() => null), z.email("Informe um e-mail válido.")])
    .nullish(),
};

export const empresaSchema = z.object(base);
export const empresaUpdateSchema = z.object({
  nome: base.nome.optional(),
  localidade: base.localidade.optional(),
  descricao: base.descricao.optional(),
  email: base.email.optional(),
});

export const empresaEmailSchema = z.object({ email: base.email });

export const empresaVerificarSchema = z.object({ verificada: z.boolean() });

export const empresaIdSchema = z
  .number()
  .positive("Informe um número positivo.");

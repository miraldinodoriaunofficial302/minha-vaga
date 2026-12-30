import { z } from "zod";

const base = {
  telefone: z.number().int().positive("Informe um número de telefone válido."),
  empresaId: z.number().positive("Informe um ID válido."),
  vagaId: z
    .union([z.literal(""), z.null(), z.number().positive("Informe um ID válido.")])
    .optional()
    .transform((v) => (v === "" || v === null ? null : v)),
};

export const contactoSchema = z.object(base);
export const contactoUpdateSchema = z.object({
  telefone: base.telefone.optional(),
  empresaId: base.empresaId.optional(),
});

export const contactoIdSchema = z.number().positive("Informe um ID válido.");

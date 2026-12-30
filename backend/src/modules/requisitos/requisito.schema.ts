import { z } from "zod";

const base = {
  requisito: z
    .string()
    .min(3, "Informe um requisito com pelo menos 3 caracteres."),
  vagaId: z.number().positive("Informe um número positivo."),
};

export const requisitoSchema = z.object(base);
export const requisitoUpdateSchema = z.object({
  requisito: base.requisito.optional(),
  vagaId: base.vagaId.optional(),
});
export const requisitoIdSchema = z.number().positive("Informe um ID válido.");

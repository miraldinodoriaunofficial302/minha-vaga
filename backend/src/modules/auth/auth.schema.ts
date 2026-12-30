import { z } from "zod";

export const authSchema = z.object({
  email: z.email("Informe um E-mail válido."),
  senha: z.string(),
});

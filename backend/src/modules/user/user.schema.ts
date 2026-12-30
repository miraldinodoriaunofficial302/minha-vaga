import { z } from "zod";

/*
  id Uuid @id @onCreate(uuid(4))
  nome String
  email String @unique
  senha String
*/

const baseUser = {
  nome: z.string().min(3, "Informe um nome com pelo menos 3 caracteres."),
  email: z.email("Informe um e-mail válido."),
  senha: z.string().min(6, "Informe uma senha com pelo menos 6 caracteres."),
  role: z.enum(["ADMIN", "MANAGER"])
};

export const createUserSchema = z.object(baseUser);
export const updateUserSchema = z.object({
  nome: baseUser.nome.optional(),
  email: baseUser.email.optional(),
  //senha: baseUser.senha.optional(),
});

export const userIdSchema = z.number().positive("Informe um número positivo")

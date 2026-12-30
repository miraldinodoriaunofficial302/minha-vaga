/*
  id Uuid @id @onCreate(uuid(4))
  nome String
  email String @unique
  senha String
*/

export type User = {
    nome: string;
    email: string;
    senha: string;
    role: "ADMIN" | "MANAGER"
}

export type UserUpdate = Partial<User> & {
    id: number
}
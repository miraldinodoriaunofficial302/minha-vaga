/*
model Requisito {
  id Int @id @default(autoincrement())
  requisito String
  
  vagaId Int
  vaga Vaga @relation(fields: [vagaId], references: [id])

  @@map("requisitos")
}
*/

export type Requisito = {
  requisito: string;
  vagaId: number;
};

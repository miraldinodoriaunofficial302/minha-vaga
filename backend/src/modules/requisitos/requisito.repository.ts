import { db } from "../../prisma/db";
import type { Requisito } from "./requisito.type";

export class RequisitoRepository {
  async create(requisitoData: Requisito) {
    return await db.orm.public.Requisito.create(requisitoData);
  }

  async update(requisitoId: number, requisito: string) {
    return await db.orm.public.Requisito.where({ id: requisitoId }).update({ requisito });
  }

  async delete(requisitoId: number) {
    return await db.orm.public.Requisito.where({ id: requisitoId }).delete();
  }
}

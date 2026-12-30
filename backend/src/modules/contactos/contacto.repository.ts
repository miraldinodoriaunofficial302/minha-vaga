import { db } from "../../prisma/db";
import type { Contacto } from "./contacto.type";

export class ContactoRepository {
  async create(contactoData: Contacto) {
    return await db.orm.public.Contacto.create({
      telefone: contactoData.telefone,
      empresaId: contactoData.empresaId,
      verificado: false,
      ...(contactoData.vagaId ? { vagaId: contactoData.vagaId } : {}),
    });
  }

  async getContacto(contactoId: number) {
    return await db.orm.public.Contacto.where({ id: contactoId }).first();
  }

  async verificar(contactoId: number, verificado: boolean) {
    return await db.orm.public.Contacto.where({ id: contactoId }).update({ verificado });
  }

  async delete(contactoId: number) {
    return await db.orm.public.Contacto.where({ id: contactoId }).delete();
  }
}

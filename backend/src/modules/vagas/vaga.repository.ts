import { db } from "../../prisma/db";
import type { Vaga, VagaUpdate } from "./vaga.type";

export class VagaRepository {
  async create(vagaData: Vaga) {
    return await db.orm.public.Vaga.create(vagaData);
  }

  async update(vagaId: number, dados: VagaUpdate) {
    return await db.orm.public.Vaga.where({ id: vagaId }).update(dados);
  }

  async updatePrompt(vagaId: number, prompt: string) {
    return await db.orm.public.Vaga.where({ id: vagaId }).update({ prompt });
  }

  async delete(vagaId: number) {
    return await db.orm.public.Vaga.where({ id: vagaId }).delete();
  }

  async getVagas() {
    return await db.orm.public.Vaga.where({ status: "DISPONIVEL" })
      .include("empresa", (empresa) =>
        empresa.include("contactos", (contactos) =>
          contactos.select("id", "telefone", "verificado", "vagaId"),
        ),
      )
      .include("contactos", (contactos) =>
        contactos.select("id", "telefone", "verificado", "vagaId"),
      )
      .include("requisitos")
      .all();
  }

  /** Painel: todas as vagas, incluindo preenchidas, expiradas e de empresas por verificar. */
  async getVagasGestao() {
    return await db.orm.public.Vaga.include("empresa", (empresa) =>
      empresa.include("contactos", (contactos) =>
        contactos.select("id", "telefone", "verificado", "vagaId"),
      ),
    )
      .include("contactos", (contactos) =>
        contactos.select("id", "telefone", "verificado", "vagaId"),
      )
      .include("requisitos")
      .all();
  }

  async getVaga(vagaId: number) {
    return await db.orm.public.Vaga.where({ id: vagaId })
      .include("empresa", (empresa) =>
        empresa.include("contactos", (contactos) =>
          contactos.select("id", "telefone", "verificado", "vagaId"),
        ),
      )
      .include("contactos", (contactos) =>
        contactos.select("id", "telefone", "verificado", "vagaId"),
      )
      .include("requisitos")
      .first();
  }
}

import { db } from "../../prisma/db";
import type { Empresa, EmpresaUpdate } from "./empresa.type";

export class EmpresaRepository {
  async create(empresaData: Empresa) {
    return await db.orm.public.Empresa.create({
      nome: empresaData.nome,
      localidade: empresaData.localidade,
      descricao: empresaData.descricao,
      email: empresaData.email ?? null,
      verificada: false,
    });
  }

  async updateEmail(empresaId: number, email: string | null) {
    return await db.orm.public.Empresa.where({ id: empresaId }).update({ email });
  }

  async update(empresaId: number, dados: EmpresaUpdate) {
    return await db.orm.public.Empresa.where({ id: empresaId }).update(dados);
  }

  async verificar(empresaId: number, verificada: boolean) {
    return await db.orm.public.Empresa.where({ id: empresaId }).update({ verificada });
  }

  async getEmpresas() {
    return await db.orm.public.Empresa.include("contactos")
      .include("vagas")
      .all();
  }

  async getEmpresa(empresaId: number) {
    return await db.orm.public.Empresa.where({ id: empresaId })
      .include("contactos")
      .include("vagas")
      .first();
  }
}

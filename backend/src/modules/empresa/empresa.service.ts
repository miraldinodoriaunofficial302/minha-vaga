import { EmpresaRepository } from "./empresa.repository";
import type { Empresa, EmpresaUpdate } from "./empresa.type";

type ContactoIncluido = { id: number; telefone: number; verificado: boolean; vagaId: number | null };
type VagaIncluida = { status: string; dataValidade?: Date | string | null };

function expirada(vaga: { dataValidade?: Date | string | null }) {
  return vaga.dataValidade != null && new Date(vaga.dataValidade).getTime() < Date.now();
}

/** Os telefones e o e-mail nunca saem nas listagens públicas; só contactos verificados contam. */
function semTelefones<
  T extends { contactos: ContactoIncluido[]; email: string | null; verificada?: boolean; vagas?: VagaIncluida[] },
>({ contactos, email, vagas, ...empresa }: T) {
  // Só contactos gerais da empresa (sem vagaId) e verificados.
  const verificados = contactos.filter((c) => c.verificado && c.vagaId == null);
  const vagasPublicas = vagas?.filter((v) => v.status === "DISPONIVEL" && !expirada(v));
  return {
    ...empresa,
    ...(vagas ? { vagas: vagasPublicas } : {}),
    temContacto: verificados.length > 0 || !!email,
    temTelefone: verificados.length > 0,
  };
}

export class EmpresaService {
  private empresaRepository = new EmpresaRepository();

  async create(empresaData: Empresa) {
    return await this.empresaRepository.create(empresaData);
  }

  async updateEmail(empresaId: number, email: string | null) {
    return await this.empresaRepository.updateEmail(empresaId, email);
  }

  async update(empresaId: number, dados: EmpresaUpdate) {
    const limpo = Object.fromEntries(
      Object.entries(dados).filter(([, valor]) => valor !== undefined),
    ) as EmpresaUpdate;
    if (Object.keys(limpo).length === 0) {
      return await this.empresaRepository.getEmpresa(empresaId);
    }
    return await this.empresaRepository.update(empresaId, limpo);
  }

  async verificar(empresaId: number, verificada: boolean) {
    return await this.empresaRepository.verificar(empresaId, verificada);
  }

  /** Público: apenas empresas verificadas. */
  async getEmpresas() {
    return (await this.empresaRepository.getEmpresas())
      .filter((empresa) => empresa.verificada)
      .map(semTelefones);
  }

  /** Para o painel: inclui telefones, e-mail e empresas por verificar. */
  async getEmpresasGestao() {
    return await this.empresaRepository.getEmpresas();
  }

  /** Público: empresa verificada; vagas filtradas por estado e prazo. */
  async getEmpresa(empresaId: number) {
    const empresa = await this.empresaRepository.getEmpresa(empresaId);
    if (!empresa || !empresa.verificada) return null;
    return semTelefones(empresa);
  }

  /** Público: contactos gerais verificados de uma empresa verificada. */
  async getContactos(empresaId: number) {
    const empresa = await this.empresaRepository.getEmpresa(empresaId);
    if (!empresa || !empresa.verificada) return null;
    return {
      contactos: empresa.contactos
        .filter((c) => c.verificado && c.vagaId == null)
        .map(({ id, telefone }) => ({ id, telefone })),
      email: empresa.email,
    };
  }
}

export type Empresa = {
  nome: string;
  localidade: string;
  descricao: string;
  email?: string | null;
  verificada?: boolean;
};

export type EmpresaUpdate = Partial<Omit<Empresa, "verificada">>;

export type Vaga = {
  titulo: string;
  empresaId: number;
  descricao: string;
  status: "DISPONIVEL" | "PREENCHIDA";
  prompt?: string | null;
  responsabilidades?: string | null;
  informacoesAdicionais?: string | null;
  categoria?: string | null;
  tipo?: string | null;
  dataValidade?: Date | null;
  confirmadaEm?: Date | null;
};

export type VagaUpdate = {
  titulo?: string;
  descricao?: string;
  status?: "DISPONIVEL" | "PREENCHIDA";
  empresaId?: number;
  prompt?: string | null;
  responsabilidades?: string | null;
  informacoesAdicionais?: string | null;
  categoria?: string | null;
  tipo?: string | null;
  dataValidade?: Date | null;
  confirmadaEm?: Date | null;
};

export type DadosPrompt = {
  titulo: string;
  descricao: string;
  requisitos: string[];
  empresaId: number;
  responsabilidades?: string | null;
  informacoesAdicionais?: string | null;
  categoria?: string | null;
  tipo?: string | null;
};

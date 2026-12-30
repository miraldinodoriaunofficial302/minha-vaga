export type Contacto = {
    id: number;
    telefone: number;
}

export type Empresa = {
    id: number;
    nome: string;
    localidade: string;
    descricao: string;
    contactos: Contacto[]
    vagas: Vaga[]
}

export type Requisito = {
    id: number;
    requisito: string;
}

export type Vaga = {
    id: number;
    titulo: string;
    descricao: string;
    status: "DISPONIVEL" | "PREENCHIDA",
    empresa: Empresa
    requisitos: Requisito[]
}
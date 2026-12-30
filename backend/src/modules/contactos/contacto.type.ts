export type Contacto = {
  telefone: number;
  empresaId: number;
  /** Quando indicado, o contacto é específico dessa vaga. */
  vagaId?: number | null;
};

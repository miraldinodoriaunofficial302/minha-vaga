import { z } from "zod";

export const analisarSchema = z.object({
  // Num formulário multipart tudo chega como texto; vazio quer dizer "sem vaga".
  vagaId: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .pipe(z.number().int().positive("Informe uma vaga válida.").optional()),
});

/** Formato que o Gemini é obrigado a devolver. As descrições fazem parte das instruções. */
export const analiseSchema = z.object({
  ehCurriculo: z.boolean().describe("false se o documento não for um currículo; nesse caso as listas ficam vazias."),
  resumo: z.string().describe("Duas ou três frases com a avaliação geral do currículo."),
  pontuacao: z.number().int().min(0).max(100).describe("Qualidade do documento (clareza, detalhe, organização), não o valor da pessoa."),
  pontosFortes: z.array(z.string()).max(5),
  melhorias: z
    .array(
      z.object({
        problema: z.string().describe("O que está fraco, citando a parte do currículo."),
        sugestao: z.string().describe("O que mudar, em concreto."),
      }),
    )
    .max(6)
    .describe("Da mais importante para a menos importante."),
  exemplo: z
    .object({ antes: z.string(), depois: z.string() })
    .nullable()
    .describe("Uma frase do currículo reescrita. Sem inventar factos: usar [por preencher] onde faltarem dados."),
  vaga: z
    .object({
      compatibilidade: z.enum(["BAIXA", "MEDIA", "ALTA"]),
      justificacao: z.string(),
      cumpre: z.array(z.string()).max(8),
      emFalta: z.array(z.string()).max(8).describe("O que a vaga pede e o currículo não demonstra."),
    })
    .nullable()
    .describe("null se não for indicada nenhuma vaga."),
});

export type Analise = z.infer<typeof analiseSchema>;

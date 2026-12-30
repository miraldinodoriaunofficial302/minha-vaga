import { z } from "zod";
import env from "./env";

const API = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Do mais rápido para o mais lento. No plano gratuito é comum um modelo estar sobrecarregado ou sem quota:
 * nesse caso passa-se ao seguinte. O 3.8-flash fica em último porque chegava a demorar mais de 35 s,
 * contra 2 a 8 s dos modelos leves. Os limites somam 75 s, menos do que o frontend espera (90 s).
 */
const MODELOS = [
  { nome: "gemini-3.5-flash-lite", limite: 20_000 },
  { nome: "gemini-3.1-flash-lite", limite: 15_000 },
  { nome: "gemini-3.8-flash", limite: 40_000 },
];

export type FalhaGemini = "SEM_CHAVE" | "OCUPADO" | "INVALIDO" | "FALHOU";

/** O que se mostra à pessoa; o detalhe técnico fica só nos registos do servidor. */
const MENSAGENS: Record<FalhaGemini, string> = {
  SEM_CHAVE: "A IA ainda não está configurada no servidor.",
  OCUPADO: "A IA está com muita procura neste momento. Tente novamente dentro de um minuto.",
  INVALIDO: "Não foi possível ler este PDF. Confirme que abre normalmente e não tem senha.",
  FALHOU: "A IA não conseguiu responder. Tente novamente.",
};

export class GeminiError extends Error {
  get mensagem() {
    return MENSAGENS[this.motivo];
  }

  constructor(public motivo: FalhaGemini, detalhe: string) {
    super(detalhe);
  }
}

type Pedido<T extends z.ZodType> = {
  sistema: string;
  texto: string;
  pdf?: Buffer;
  schema: T;
  /** Tempo total, somando todos os modelos tentados. */
  espera?: number;
};

type Resposta = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  error?: { message?: string };
};

export class GeminiService {
  async gerar<T extends z.ZodType>({ sistema, texto, pdf, schema, espera = 75_000 }: Pedido<T>): Promise<z.infer<T>> {
    if (!env.geminiKey) throw new GeminiError("SEM_CHAVE", "GEMINI_API_KEY não está definida.");

    const { $schema: _, ...responseJsonSchema } = z.toJSONSchema(schema);
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: sistema }] },
      contents: [{
        role: "user",
        parts: [
          ...(pdf ? [{ inline_data: { mime_type: "application/pdf", data: pdf.toString("base64") } }] : []),
          { text: texto },
        ],
      }],
      generationConfig: { thinkingConfig: { thinkingLevel: "low" }, responseMimeType: "application/json", responseJsonSchema },
    });

    let ultimo = new GeminiError("FALHOU", "Sem resposta.");
    const total = AbortSignal.timeout(espera);

    for (const { nome: modelo, limite } of MODELOS) {
      if (total.aborted) break;
      const signal = AbortSignal.any([total, AbortSignal.timeout(limite)]);
      let res: Response;
      let dados: Resposta;
      try {
        res = await fetch(`${API}/${modelo}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": env.geminiKey },
          body,
          signal,
        });
        dados = (await res.json()) as Resposta;
      } catch (error) {
        ultimo = new GeminiError(signal.aborted ? "OCUPADO" : "FALHOU", `${modelo}: ${String(error)}`);
        continue;
      }

      if (res.ok) {
        const candidato = dados.candidates?.[0];
        const json = candidato?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("") ?? "";
        const lido = schema.safeParse(lerJson(json));
        if (lido.success) return lido.data;
        ultimo = new GeminiError("FALHOU", `${modelo}: resposta fora do formato (${candidato?.finishReason ?? "vazia"}).`);
        continue;
      }

      const detalhe = `${modelo}: ${res.status} ${dados.error?.message ?? ""}`;
      // 400: o Gemini não conseguiu ler o ficheiro; outro modelo daria o mesmo.
      if (res.status === 400 && /document|pdf|page|file or media/i.test(detalhe)) throw new GeminiError("INVALIDO", detalhe);
      // 404: modelo retirado pela Google. As restantes falhas (chave, permissões) repetir-se-iam em todos.
      if (![404, 429].includes(res.status) && res.status < 500) throw new GeminiError("FALHOU", detalhe);
      ultimo = new GeminiError(res.status === 404 ? "FALHOU" : "OCUPADO", detalhe);
    }
    throw ultimo;
  }
}

function lerJson(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

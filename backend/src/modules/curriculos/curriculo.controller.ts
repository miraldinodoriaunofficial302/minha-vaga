import type { Request, Response } from "express";
import { GeminiError } from "../../utils/gemini";
import { HttpService } from "../../utils/response";
import { analisarSchema } from "./curriculo.schema";
import { CurriculoService } from "./curriculo.service";

export class CurriculoController {
  private httpService = new HttpService();
  private curriculoService = new CurriculoService();

  async analisar(req: Request, res: Response) {
    try {
      const pdf = req.file?.buffer;
      // O tipo indicado pelo browser não chega: confirma-se a assinatura do ficheiro.
      if (!pdf || pdf.subarray(0, 5).toString("latin1") !== "%PDF-") {
        this.httpService.send_400_response(res, "Envie o currículo em PDF.", { field: "curriculo" });
        return;
      }

      const dados = analisarSchema.safeParse(req.body ?? {});
      if (dados.error) {
        this.httpService.send_zod_response_error(res, dados.error);
        return;
      }

      const analise = await this.curriculoService.analisar(pdf, dados.data.vagaId);
      if (!analise) {
        this.httpService.send_404_response(res, "Vaga não encontrada.");
        return;
      }
      if (!analise.ehCurriculo) {
        this.httpService.send_422_response(res, "Este documento não parece ser um currículo.");
        return;
      }
      this.httpService.send_200_response(res, "Análise concluída.", analise);
    } catch (error) {
      if (error instanceof GeminiError) {
        // Só o motivo técnico: o conteúdo do currículo nunca vai para os registos.
        console.error("Gemini:", error.motivo, error.message);
        if (error.motivo === "INVALIDO") {
          this.httpService.send_400_response(res, error.mensagem, { field: "curriculo" });
          return;
        }
        this.httpService.send_503_response(res, error.mensagem);
        return;
      }
      this.httpService.send_response_error(res, error);
    }
  }
}

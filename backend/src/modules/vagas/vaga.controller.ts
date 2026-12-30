import type { Request, Response } from "express";
import { HttpService } from "../../utils/response";
import { GeminiError } from "../../utils/gemini";
import {
  gerarPromptSchema,
  vagaConfirmarSchema,
  vagaIdSchema,
  vagaPromptSchema,
  vagaSchema,
  vagaUpdateSchema,
} from "./vaga.schema";
import { VagaService } from "./vaga.service";

export class VagaController {
  private httpService = new HttpService();
  private vagaService = new VagaService();

  async create(req: Request, res: Response) {
    try {
      const vagaData = vagaSchema.safeParse(req.body);
      if (vagaData.error) {
        this.httpService.send_zod_response_error(res, vagaData.error);
        return;
      }

      const vaga = await this.vagaService.create(vagaData.data);
      if (vaga) {
        this.httpService.send_201_response(
          res,
          "Vaga registrada com sucesso.",
          vaga,
        );
        return;
      }
      this.httpService.send_500_response(res, "Falha ao registrar a vaga.");
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async gerarPrompt(req: Request, res: Response) {
    try {
      const dados = gerarPromptSchema.safeParse(req.body);
      if (dados.error) {
        this.httpService.send_zod_response_error(res, dados.error);
        return;
      }

      const resultado = await this.vagaService.gerarPrompt(dados.data);
      if (!resultado) {
        this.httpService.send_404_response(res, "Empresa não encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "Mensagem de candidatura gerada.", resultado);
    } catch (error) {
      if (error instanceof GeminiError) {
        console.error("Gemini:", error.motivo, error.message);
        this.httpService.send_503_response(res, error.mensagem);
        return;
      }
      this.httpService.send_response_error(res, error);
    }
  }

  async updatePrompt(req: Request, res: Response) {
    try {
      const vagaId = vagaIdSchema.safeParse(Number(req.params.id));
      const dados = vagaPromptSchema.safeParse(req.body);
      if (vagaId.error || dados.error) {
        this.httpService.send_zod_response_error(res, (vagaId.error ?? dados.error)!);
        return;
      }

      const vaga = await this.vagaService.updatePrompt(vagaId.data, dados.data.prompt);
      if (!vaga) {
        this.httpService.send_404_response(res, "Vaga não encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "Mensagem de candidatura guardada.", { id: vagaId.data });
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const vagaId = vagaIdSchema.safeParse(Number(req.params.id));
      const dados = vagaUpdateSchema.safeParse(req.body ?? {});
      if (vagaId.error || dados.error) {
        this.httpService.send_zod_response_error(res, (vagaId.error ?? dados.error)!);
        return;
      }

      const vaga = await this.vagaService.update(vagaId.data, dados.data);
      if (!vaga) {
        this.httpService.send_404_response(res, "Vaga não encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "Vaga atualizada.", { id: vagaId.data });
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async confirmar(req: Request, res: Response) {
    try {
      const vagaId = vagaIdSchema.safeParse(Number(req.params.id));
      const dados = vagaConfirmarSchema.safeParse(req.body ?? {});
      if (vagaId.error || dados.error) {
        this.httpService.send_zod_response_error(res, (vagaId.error ?? dados.error)!);
        return;
      }

      const vaga = await this.vagaService.confirmar(vagaId.data, dados.data.status);
      if (!vaga) {
        this.httpService.send_404_response(res, "Vaga não encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "Validade da vaga confirmada.", { id: vagaId.data });
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const vagaId = vagaIdSchema.safeParse(Number(req.params.id));
      if (vagaId.error) {
        this.httpService.send_zod_response_error(res, vagaId.error);
        return;
      }

      const vaga = await this.vagaService.delete(vagaId.data);
      if (!vaga) {
        this.httpService.send_404_response(res, "Vaga não encontrada.");
        return;
      }
      this.httpService.send_204_response(res);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async getVagas(_: Request, res: Response){
    try{
        const vagas = await this.vagaService.getVagas();
        if(Object.keys(vagas).length < 1){
            this.httpService.send_404_response(res, "Nenhuma vaga encontrada.");
            return;
        }

        this.httpService.send_200_response(res, "Todas as vagas registradas", vagas);
    }catch(error){
        this.httpService.send_response_error(res, error);
    }
  }

  async getVagasGestao(_: Request, res: Response) {
    try {
      const vagas = await this.vagaService.getVagasGestao();
      this.httpService.send_200_response(res, "Vagas para gestão.", vagas);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async getVaga(req: Request, res: Response){
    try{
      const vagaId = vagaIdSchema.safeParse(Number(req.params.id));
      if(vagaId.error){
        this.httpService.send_zod_response_error(res, vagaId.error);
        return;
      }

      const vaga = await this.vagaService.getVaga(vagaId.data);
      if(!vaga){
        this.httpService.send_404_response(res, "Vaga não encontrada.");
        return;
      }

      this.httpService.send_200_response(res, "Vaga encontrada.", vaga);
    }catch(error){
      this.httpService.send_response_error(res, error);
    }
  }

  async getContactos(req: Request, res: Response){
    try{
      const vagaId = vagaIdSchema.safeParse(Number(req.params.id));
      if(vagaId.error){
        this.httpService.send_zod_response_error(res, vagaId.error);
        return;
      }

      const contactos = await this.vagaService.getContactos(vagaId.data);
      if(!contactos){
        this.httpService.send_404_response(res, "Esta vaga já não está disponível.");
        return;
      }

      this.httpService.send_200_response(res, "Contactos da empresa.", contactos);
    }catch(error){
      this.httpService.send_response_error(res, error);
    }
  }
}

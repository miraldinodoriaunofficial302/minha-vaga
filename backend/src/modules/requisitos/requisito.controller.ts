import type { Request, Response } from "express";
import { HttpService } from "../../utils/response";
import { RequisitoService } from "./requisito.service";
import { requisitoIdSchema, requisitoSchema } from "./requisito.schema";

export class RequisitoController {
  private httpService = new HttpService();
  private requisitoService = new RequisitoService();

  async create(req: Request, res: Response) {
    try {
      const requisitoData = requisitoSchema.safeParse(req.body);
      if (requisitoData.error) {
        this.httpService.send_zod_response_error(res, requisitoData.error);
        return;
      }

      const requisito = await this.requisitoService.create(requisitoData.data);
      if (requisito) {
        this.httpService.send_201_response(
          res,
          "Requisito registrado com sucesso.",
          requisito,
        );
        return;
      }
      this.httpService.send_500_response(
        res,
        "Falha ao registrar requisito. Contacte o administrador.",
      );
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const requisitoId = requisitoIdSchema.safeParse(Number(req.params.id));
      if (requisitoId.error) {
        this.httpService.send_zod_response_error(res, requisitoId.error);
        return;
      }
      const requisito = await this.requisitoService.delete(requisitoId.data);
      if (!requisito) {
        this.httpService.send_404_response(res, "Requisito não encontrado.");
        return;
      }
      this.httpService.send_204_response(res);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }
}

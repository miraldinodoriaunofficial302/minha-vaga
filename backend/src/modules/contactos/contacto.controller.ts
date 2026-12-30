import type { Request, Response } from "express";
import { ContactoService } from "./contacto.service";
import { HttpService } from "../../utils/response";
import { contactoIdSchema, contactoSchema } from "./contacto.schema";
import { Utils } from "../../utils/funcs";

export class ContactoController {
  private contactoService = new ContactoService();
  private httpService = new HttpService();
  private utils = new Utils();

  async create(req: Request, res: Response) {
    try {
      const contactoData = contactoSchema.safeParse(req.body);
      if (contactoData.error) {
        this.httpService.send_zod_response_error(res, contactoData.error);
        return;
      }

      if (this.utils.verifyPhoneNumber(contactoData.data.telefone)) {
        const contacto = await this.contactoService.create(contactoData.data);
        if (contacto) {
          this.httpService.send_201_response(
            res,
            "Contacto adicionado. Confirme a verificação antes de o tornar público.",
            contacto,
          );
          return;
        }
        this.httpService.send_500_response(
          res,
          "Falha ao adicionar o contacto. Contacte o administrador.",
        );
        return;
      }
      this.httpService.send_400_response(
        res,
        "Informe um número de telefone válido.",
        {
          message: "Exemplo: 948394839",
        },
      );
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async verificar(req: Request, res: Response) {
    try {
      const contactoId = contactoIdSchema.safeParse(Number(req.params.id));
      if (contactoId.error) {
        this.httpService.send_zod_response_error(res, contactoId.error);
        return;
      }
      const verificado = Boolean((req.body ?? {}).verificado);
      const contacto = await this.contactoService.verificar(contactoId.data, verificado);
      if (!contacto) {
        this.httpService.send_404_response(res, "Contacto não encontrado.");
        return;
      }
      this.httpService.send_200_response(res, verificado ? "Contacto verificado." : "Verificação removida.", {
        id: contactoId.data,
        verificado,
      });
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const contactoId = contactoIdSchema.safeParse(Number(req.params.id));
      if (contactoId.error) {
        this.httpService.send_zod_response_error(res, contactoId.error);
        return;
      }
      const contacto = await this.contactoService.delete(contactoId.data);
      if (!contacto) {
        this.httpService.send_404_response(res, "Contacto não encontrado.");
        return;
      }
      this.httpService.send_204_response(res);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }
}

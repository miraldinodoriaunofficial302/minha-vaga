import type { Request, Response } from "express";
import { HttpService } from "../../utils/response";
import {
  empresaEmailSchema,
  empresaIdSchema,
  empresaSchema,
  empresaUpdateSchema,
  empresaVerificarSchema,
} from "./empresa.schema";
import { EmpresaService } from "./empresa.service";

export class EmpresaController {
  private httpService = new HttpService();
  private empresaService = new EmpresaService();

  async create(req: Request, res: Response) {
    try {
      const empresaData = empresaSchema.safeParse(req.body);
      if (empresaData.error) {
        this.httpService.send_zod_response_error(res, empresaData.error);
        return;
      }

      const empresa = await this.empresaService.create(empresaData.data);
      if (empresa) {
        this.httpService.send_201_response(
          res,
          "Empresa criada. Verifique os dados antes de a tornar pública.",
          empresa,
        );
        return;
      }
      this.httpService.send_500_response(
        res,
        "Falha ao criar empresa. Contacte o administrador.",
      );
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const empresaId = empresaIdSchema.safeParse(Number(req.params.id));
      const dados = empresaUpdateSchema.safeParse(req.body ?? {});
      if (empresaId.error || dados.error) {
        this.httpService.send_zod_response_error(res, (empresaId.error ?? dados.error)!);
        return;
      }
      const empresa = await this.empresaService.update(empresaId.data, dados.data);
      if (!empresa) {
        this.httpService.send_404_response(res, "Nenhuma empresa encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "Empresa atualizada.", { id: empresaId.data });
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async updateEmail(req: Request, res: Response) {
    try {
      const empresaId = empresaIdSchema.safeParse(Number(req.params.id));
      const dados = empresaEmailSchema.safeParse(req.body);
      if (empresaId.error || dados.error) {
        this.httpService.send_zod_response_error(res, (empresaId.error ?? dados.error)!);
        return;
      }

      const empresa = await this.empresaService.updateEmail(empresaId.data, dados.data.email ?? null);
      if (!empresa) {
        this.httpService.send_404_response(res, "Nenhuma empresa encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "E-mail guardado.", { id: empresaId.data });
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async verificar(req: Request, res: Response) {
    try {
      const empresaId = empresaIdSchema.safeParse(Number(req.params.id));
      const dados = empresaVerificarSchema.safeParse(req.body ?? {});
      if (empresaId.error || dados.error) {
        this.httpService.send_zod_response_error(res, (empresaId.error ?? dados.error)!);
        return;
      }
      const empresa = await this.empresaService.verificar(empresaId.data, dados.data.verificada);
      if (!empresa) {
        this.httpService.send_404_response(res, "Nenhuma empresa encontrada.");
        return;
      }
      this.httpService.send_200_response(
        res,
        dados.data.verificada ? "Empresa verificada e visível ao público." : "Verificação removida.",
        { id: empresaId.data, verificada: dados.data.verificada },
      );
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async getEmpresas(_: Request, res: Response) {
    try {
      const empresas = await this.empresaService.getEmpresas();
      if (Object.keys(empresas).length < 1) {
        this.httpService.send_404_response(res, "Nenhuma empresa encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "Todas as empresas registradas.", empresas);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async getEmpresa(req: Request, res: Response) {
    try {
      const empresaId = empresaIdSchema.safeParse(Number(req.params.id));
      if (empresaId.error) {
        this.httpService.send_zod_response_error(res, empresaId.error);
        return;
      }

      const empresa = await this.empresaService.getEmpresa(empresaId.data);
      if (!empresa) {
        this.httpService.send_404_response(res, "Nenhuma empresa encontrada.");
        return;
      }
      this.httpService.send_200_response(res, "Empresa encontrada.", empresa);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async getEmpresasGestao(_: Request, res: Response) {
    try {
      const empresas = await this.empresaService.getEmpresasGestao();
      this.httpService.send_200_response(res, "Empresas com contactos.", empresas);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async getContactos(req: Request, res: Response) {
    try {
      const empresaId = empresaIdSchema.safeParse(Number(req.params.id));
      if (empresaId.error) {
        this.httpService.send_zod_response_error(res, empresaId.error);
        return;
      }

      const contactos = await this.empresaService.getContactos(empresaId.data);
      if (!contactos) {
        this.httpService.send_404_response(res, "Nenhuma empresa encontrada.");
        return;
      }

      this.httpService.send_200_response(res, "Contactos da empresa.", contactos);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }
}

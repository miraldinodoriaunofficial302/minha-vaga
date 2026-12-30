import type { Request, Response } from "express";
import { HttpService } from "../../utils/response";
import { AuthService } from "./auth.service";
import { authSchema } from "./auth.schema";
import { CookieService } from "../../utils/cookies";

export class AuthController {
  private authService = new AuthService();
  private httpService = new HttpService();
  private cookieService = new CookieService();

  async login(req: Request, res: Response) {
    try {
      const authData = authSchema.safeParse(req.body);
      if (authData.error) {
        this.httpService.send_zod_response_error(res, authData.error);
        return;
      }

      const auth = await this.authService.login(authData.data);
      if (!auth) {
        this.httpService.send_401_response(res, "Credenciais inválidas.");
        return;
      } else {
        // O token segue apenas no cookie HttpOnly, nunca no corpo da resposta.
        this.cookieService.save(res, auth.token, auth.refresh);
        this.httpService.send_200_response(res, "Login feito com sucesso.", {
          id: auth.id,
          email: auth.email,
        });
      }
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  logout(_: Request, res: Response) {
    this.cookieService.delete(res);
    this.httpService.send_204_response(res);
  }

  async me(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const user = await this.authService.me(userId);
      if (!user) {
        this.httpService.send_404_response(res, "Usuário não encontrado.");
        return;
      }

      this.httpService.send_200_response(res, "Suas Informações", user);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }
}

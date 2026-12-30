import { HttpService } from "./response";
import { JwtService } from "./jwt";
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken"

const { JsonWebTokenError } = jwt;

export class RoutesService {
  private jwtService = new JwtService();
  private httpService = new HttpService();

  verifyRoles(roles: string[]) {
    return async (req: Request, res: Response, next: NextFunction) => {
      // O cookie HttpOnly é o normal; o cabeçalho serve o servidor do frontend.
      const token = req.headers.authorization?.split(" ")[1] ?? req.cookies?.accessToken;
      if (!token) {
        this.httpService.send_401_response(
          res,
          "Acesso. Proibido. Informe um token.",
        );
        return;
      }

      try {
        const decoded = this.jwtService.verifyToken(token) as {
          id: number;
          role: string;
        };
        (req as any).userId = decoded.id;
        (req as any).userRole = decoded.role;

        if (!roles.includes(decoded.role)) {
          this.httpService.send_403_response(
            res,
            `Você não tem permissão para estar aqui. Área restrita para ${roles
              .toString()
              .replace(",", " e ")}`,
          );
          return;
        }

        next();
      } catch (error) {
        if (error instanceof JsonWebTokenError) {
          this.jwtService.error(res, error);
          return;
        }
        this.httpService.send_response_error(res, error);
      }
    };
  }

  isAvailable(req: Request, res: Response, next: NextFunction){
    const userId = (req as any).userId;
    
    //Pega os dados do service do usuário.
    //Verifica se está ativo, se tiver dá um next()
    //Se não estiver, manda um 403 com uma mensagem de "Conta desativada ou eliminada. Contacta o administrador."
  }
}

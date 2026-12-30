import env from "./env";
import jwt, { type JsonWebTokenError } from "jsonwebtoken";
import type { Response } from "express";
import { HttpService } from "./response";

export class JwtService {
  private httpService = new HttpService();

  token(id: string | number, role?: string) {
    return jwt.sign({ id, role }, env.jwtSecret, {
      expiresIn: "1h",
    });
  }

  refresh(id: string | number, role?: string | undefined) {
    return jwt.sign({ id, role }, env.jwtRefresh, {
      expiresIn: "7d",
    });
  }

  verifyToken(token: string) {
    return jwt.verify(token, env.jwtSecret);
  }

  verifyRefresh(refresh: string) {
    return jwt.verify(refresh, env.jwtRefresh);
  }

  error(res: Response, error: JsonWebTokenError): void {
    if (error.message.includes("malformed")) {
      this.httpService.send_401_response(res, "Token mal formado.");
    } else if (error.message.includes("expired")) {
      this.httpService.send_401_response(res, "Token expirado.");
    } else if (error.message.includes("signature")) {
      this.httpService.send_401_response(
        res,
        "O token está com assinatura inválida.",
      );
    } else {
      this.httpService.send_401_response(res, "Token inválido.");
    }
  }
}

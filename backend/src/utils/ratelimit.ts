import type { Request } from "express";
import rateLimit from "express-rate-limit";
import { HttpService } from "./response";
import { ipVisitante } from "./visitante";

const httpService = new HttpService();

const limiter = (minutes: number, limit: number, message: string, skipSuccessfulRequests = false) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    skipSuccessfulRequests,
    keyGenerator: ipVisitante,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_, res) => {
      httpService.send_429_response(res, message);
    },
  });

/** Só conta tentativas falhadas. */
export const loginLimiter = limiter(15, 10, "Demasiadas tentativas de login. Tente novamente dentro de alguns minutos.", true);

/** Dificulta a recolha automática de telefones. Folgado porque nas redes móveis há muita gente no mesmo IP. */
export const contactoLimiter = limiter(10, 60, "Consultou muitos contactos em pouco tempo. Tente novamente dentro de alguns minutos.");

/** Por conta e não por IP: protege a quota do Gemini. Tem de vir depois de verifyRoles. */
const iaLimiter = (limit: number, message: string) =>
  rateLimit({
    windowMs: 10 * 60 * 1000,
    limit,
    keyGenerator: (req: Request) => `conta:${(req as any).userId}`,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_, res) => {
      httpService.send_429_response(res, message);
    },
  });

export const curriculoLimiter = iaLimiter(10, "Já fez várias análises seguidas. Tente novamente dentro de alguns minutos.");
export const promptLimiter = iaLimiter(20, "Já gerou vários prompts seguidos. Tente novamente dentro de alguns minutos.");

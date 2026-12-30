import { timingSafeEqual } from "node:crypto";
import type { Request } from "express";
import { ipKeyGenerator } from "express-rate-limit";
import env from "./env";

/**
 * IP para os limites de pedidos. Na Vercel, o X-Forwarded-For traz o IP do servidor do frontend, igual para
 * todos; o do visitante vem num cabeçalho próprio, aceite só com a chave que os dois servidores partilham.
 */
export function ipVisitante(req: Request): string {
  const ip = req.get("x-visitor-ip");
  return ipKeyGenerator((ip && chaveValida(req.get("x-internal-key")) ? ip : req.ip) ?? "desconhecido");
}

function chaveValida(recebida: string | undefined) {
  if (!env.internalKey || !recebida) return false;
  const a = Buffer.from(recebida);
  const b = Buffer.from(env.internalKey);
  return a.length === b.length && timingSafeEqual(a, b);
}

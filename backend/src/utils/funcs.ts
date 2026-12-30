/*
import type { Response } from "express";
import crypto from "crypto";
import env from "./env";
*/

export class Utils {
  dataNascimento(data_nascimento: string): Date {
    const dia = Number(data_nascimento.split("-")[0]);
    const mes = Number(data_nascimento.split("-")[1]);
    //const mes = 10;
    const ano = Number(data_nascimento.split("-")[2]);
    let new_dataNascimento = "";
    if (mes < 9) {
      new_dataNascimento = `${ano}-0${mes}-${dia}T00:00:00.000Z`;
    } else {
      new_dataNascimento = `${ano}-${mes}-${dia}T00:00:00.000Z`;
    }

    return new Date(new_dataNascimento);
  }

  verifyPhoneNumber(phoneNumber: number): boolean {
    if (
      phoneNumber.toString().length == 9 &&
      phoneNumber.toString().startsWith("9")
    ) {
      return true;
    }
    return false;
  }

  samePasswords(password: string, confirmPassword: string): boolean {
    if (password === confirmPassword) return true;
    return false;
  }

  verifyBirthData(date: Date | string): boolean {
    //Exemplo: 2003-01-01T00:00:00.000Z
    const spl = new Date(date).getFullYear();
    const now = new Date().getFullYear();
    if (now - spl < 18) {
      return false;
    }
    return true;
  }
}

/*
export function signPayload(data: object) {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");

  const signature = crypto
    .createHmac("sha256", env.paymentSecret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function verifyPayload(token: string) {
  const [payload, signature] = token.split(".");

  const expected = crypto
    .createHmac("sha256", env.paymentSecret)
    .update(payload)
    .digest("base64url");

  if (expected !== signature) {
    throw new Error("INVALID_SIGNATURE");
  }

  const data = JSON.parse(Buffer.from(payload, "base64url").toString());

  if (Date.now() > data.exp) {
    throw new Error("EXPIRED_PAYMENT");
  }

  return data;
}

export function hashBody(body: any) {
  return crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex");
}
// Isso serve para sistemas onde os usuários pagam planos.

export function getUserLimit(plan: string) {
  if (plan === "PRO") return Infinity;
  return 10; // FREE
}

export function isPlanActive(plan: string, expires: Date) {
  if (!plan || !expires) return false;
  return expires > new Date();
}

export function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export async function sendWithRetry(fn: any, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
    }
  }
}

export function verifyFileExtension(file: Express.Multer.File) {
  if (
    file.originalname.endsWith(".png") ||
    file.originalname.endsWith(".jpeg") ||
    file.originalname.endsWith(".jpg") ||
    file.originalname.endsWith(".web")
  ) {
    return true;
  }
  return false;
}

export function verifyUniqueField(error: string) {
  const regex = /`([^`]+)`/g;
  const matches = [...error.matchAll(regex)];
  return matches.map((m) => m[1])[1];
}

export function getDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const R = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function calcPrice(distance: number) {
  const base = 200;
  const perKm = 100;
  return Math.max(300, Math.ceil((base + distance * perKm) / 50) * 50);
}
*/

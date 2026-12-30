import { type Response } from "express";
import env from "./env";

export const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;

export class CookieService {
  save(res: Response, token: string, refresh: string) {
    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: env.environment === "production",
      sameSite: "lax",
      maxAge: SESSION_TTL,
    });
  }
  delete(res: Response){
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: env.environment === "production",
      sameSite: "lax",
      maxAge: SESSION_TTL,
    })
  }
}

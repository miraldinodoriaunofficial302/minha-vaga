import type { Response } from "express";
import env from "./env";
import { ZodError } from "zod";

type ResponseTypes = {
  res: Response;
  msg_status: "error" | "success";
  status_code: number;
  msg: string;
  details: {};
  data: {};
};

export class HttpService {
  send_response(values: ResponseTypes) {
    return values.res.status(values.status_code).json({
      status: values.msg_status,
      code: values.status_code,
      message: values.msg,
      details: values.details,
      data: values.data,
    });
  }

  send_cookiesOnly(res: Response, refresh: string) {
    res.cookie("refresh", refresh, {
      httpOnly: true,
      secure: env.environment == "production",
      sameSite: "lax",
      path: "/",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });
  }

  //All Response Error
  send_200_response(res: Response, msg: string, data: {}) {
    return this.send_response({
      res,
      status_code: 200,
      msg_status: "success",
      msg,
      details: {},
      data,
    });
  }

  send_201_response(res: Response, msg: string, data: {}) {
    return this.send_response({
      res,
      status_code: 201,
      msg_status: "success",
      msg,
      details: {},
      data,
    });
  }

  send_204_response(res: Response) {
    return res.status(204).end();
  }

  send_400_response(res: Response, msg: string, details: {}) {
    return this.send_response({
      res,
      status_code: 400,
      msg_status: "error",
      msg,
      data: {},
      details,
    });
  }

  send_401_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 401,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  send_403_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 403,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  send_404_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 404,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  send_409_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 409,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  send_422_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 422,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  send_429_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 429,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  send_500_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 500,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  send_503_response(res: Response, msg: string){
    return this.send_response({
        res,
        status_code: 503,
        msg_status: "error",
        msg,
        details: {},
        data: {}
    })
  }

  //Zod Errors

  send_zod_response_error(res: Response, error: ZodError) {
    let zmessage = error.issues[0]?.message;
    const zpath = error.issues[0]?.path[0];
    if (zmessage === "Required") {
      zmessage = "Campo obrigatório";
    }

    return this.send_400_response(
      res,
      "Preencha todos os campos corretamente.",
      { field: zpath, message: zmessage },
    );
  }

  //Others errors and Prisma
  send_response_error(res: Response, error: any){
    if(typeof error === "object" && error !== null && "sqlState" in error){
      const sqlError = (error as { sqlState?: unknown, constraint?: unknown, table?: unknown, detail?: unknown })
      if(sqlError.sqlState === "23505"){
        const field = String(sqlError.constraint).split("_")[1]
        this.send_409_response(res, `O(a) '${field}' que pretendes registrar já existe.`)
        return;
      }else if(sqlError.sqlState === "23503"){
        const field = String(sqlError.constraint).split("_")[1]
        this.send_400_response(res, "Não é possível efetuar um registro com referência que não existe.", { campo: field });
        return;
      }
    }

    // Sem isto, qualquer outro erro deixava o pedido pendurado sem resposta.
    console.error(error);
    this.send_500_response(res, "Ocorreu um erro interno. Tente novamente.");
  }
}

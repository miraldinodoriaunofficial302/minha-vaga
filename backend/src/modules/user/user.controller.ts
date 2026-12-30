import type { Request, Response } from "express";
import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
} from "./user.schema";
import { UserService } from "./user.service";
import { HttpService } from "../../utils/response";

export class UserController {
  private userService = new UserService();
  private httpService = new HttpService();

  async create(req: Request, res: Response) {
    try {
      const userData = createUserSchema.safeParse(req.body);
      if (userData.error) {
        this.httpService.send_zod_response_error(res, userData.error);
        return;
      }

      const user = await this.userService.create(userData.data);
      if (user) {
        this.httpService.send_201_response(
          res,
          "Usuário registrado com sucesso.",
          user,
        );
        return;
      }

      this.httpService.send_500_response(res, "Falha ao registrar usuário.");
    } catch (error) {
      this.httpService.send_response_error(res, error);
      return;
    }
  }

  async getUsers(_: Request, res: Response) {
    try {
      const users = await this.userService.getUsers();
      if (Object.keys(users).length < 1) {
        this.httpService.send_404_response(res, "Nenhum usuário encontrado!");
        return;
      }
      this.httpService.send_200_response(
        res,
        `Todos os usuários registrados. Total: ${users.length}`,
        users,
      );
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async getUser(req: Request, res: Response) {
    try {
      const userId = userIdSchema.safeParse(Number(req.params.id));
      if (userId.error) {
        this.httpService.send_zod_response_error(res, userId.error);
        return;
      }

      const user = await this.userService.getUser(userId.data);
      if (user) {
        this.httpService.send_200_response(res, "Usuário encontrado.", user);
        return;
      }
      this.httpService.send_404_response(res, "Usuário não encontrado.");
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const userId = userIdSchema.safeParse(Number(req.params.id));
      const userData = updateUserSchema.safeParse(req.body);
      if (userId.error || userData.error) {
        userId.error
          ? this.httpService.send_zod_response_error(res, userId.error)
          : userData.error
            ? this.httpService.send_zod_response_error(res, userData.error)
            : null;
        return;
      }

      const user = await this.userService.update({
        id: userId.data,
        ...userData.data,
      });

      if (!user) {
        this.httpService.send_404_response(res, "Usuário não encontrado.");
        return;
      }else{
        this.httpService.send_204_response(res);
        return;
      }

      this.httpService.send_500_response(res, "Falha ao atualizar o usuário.");
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const userId = userIdSchema.safeParse(Number(req.params.id));
      if (userId.error) {
        this.httpService.send_zod_response_error(res, userId.error);
        return;
      }

      const user = await this.userService.delete(userId.data);
      if (!user) {
        this.httpService.send_404_response(res, "Usuário não encontrado.");
        return;
      }
      this.httpService.send_204_response(res);
    } catch (error) {
      this.httpService.send_response_error(res, error);
    }
  }
}

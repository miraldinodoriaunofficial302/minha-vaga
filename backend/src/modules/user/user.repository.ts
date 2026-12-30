import { db } from "../../prisma/db";
import { HashService } from "../../utils/bcrypt";
import type { User, UserUpdate } from "./user.type";

export class UserRepository {
  private hashService = new HashService();

  async create(userData: User) {
    return db.orm.public.User.select("id", "nome", "email").create({
      ...userData,
      senha: await this.hashService.hash(userData.senha),
    });
  }

  async getUsers() {
    return db.orm.public.User.select("id", "nome", "email", "role").all();
  }

  async getUser(userId: number) {
    return db.orm.public.User.select("id", "nome", "email", "role")
      .where({ id: userId })
      .first();
  }

  async update(userData: UserUpdate) {
    return db.orm.public.User.where({ id: userData.id }).update(userData);
  }

  async delete(userId: number) {
    return db.orm.public.User.where({ id: userId }).delete();
  }

  async getByEmailAuth(email: string){
    return db.orm.public.User.where({ email }).first();
  }
}

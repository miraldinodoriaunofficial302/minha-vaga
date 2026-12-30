import { HashService } from "../../utils/bcrypt";
import { JwtService } from "../../utils/jwt";
import { UserService } from "../user/user.service";
import type { Auth } from "./auth.type";

export class AuthService {
  private hashService = new HashService();
  private jwtService = new JwtService();
  private userService = new UserService();

  async login(authData: Auth) {
    const user = await this.userService.getByEmailAuth(authData.email);
    if (!user) return null;

    const ok = await this.hashService.verify(authData.senha, user.senha);
    if (!ok) return null;

    const token = this.jwtService.token(user.id, user.role);
    const refresh = this.jwtService.refresh(user.id, user.role);

    return {
      id: user.id,
      email: user.email,
      token,
      refresh,
    };
  }

  async me(userId: number) {
    return this.userService.getUser(userId);
  }
}

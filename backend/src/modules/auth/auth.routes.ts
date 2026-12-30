import { Router } from "express";
import { AuthController } from "./auth.controller";
import { RoutesService } from "../../utils/routes";
import { loginLimiter } from "../../utils/ratelimit";

const router = Router();
const controller = new AuthController();
const routes = new RoutesService();

router.post("/", loginLimiter, (req, res) => controller.login(req, res));
router.get("/me", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) =>
  controller.me(req, res),
);

router.post("/logout", (req, res) => controller.logout(req, res));

export default router;

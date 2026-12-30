import { Router } from "express";
import { ContactoController } from "./contacto.controller";
import { RoutesService } from "../../utils/routes";

const router = Router();
const routes = new RoutesService();
const controller = new ContactoController();

router.post("/", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.create(req, res));
router.patch("/:id/verificar", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) =>
  controller.verificar(req, res),
);
router.delete("/:id", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.delete(req, res));

export default router;

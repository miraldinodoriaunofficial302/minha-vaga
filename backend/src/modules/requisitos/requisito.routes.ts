import { Router } from "express";
import { RequisitoController } from "./requisito.controller";
import { RoutesService } from "../../utils/routes";

const router = Router();
const routes = new RoutesService();
const controller = new RequisitoController();

router.post("/", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) =>
  controller.create(req, res),
);
router.delete("/:id", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) =>
  controller.delete(req, res),
);

export default router;

import { Router } from "express";
import { VagaController } from "./vaga.controller";
import { RoutesService } from "../../utils/routes";
import { contactoLimiter, promptLimiter } from "../../utils/ratelimit";

const router = Router();
const routes = new RoutesService();
const controller = new VagaController();

router.post("/", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.create(req, res));
router.post("/prompt", routes.verifyRoles(["ADMIN", "MANAGER"]), promptLimiter, (req, res) => controller.gerarPrompt(req, res));
router.patch("/:id", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.update(req, res));
router.patch("/:id/prompt", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.updatePrompt(req, res));
router.post("/:id/confirmar", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.confirmar(req, res));
router.delete("/:id", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.delete(req, res));
router.get("/", (_, res) => controller.getVagas(_, res));
// Antes de "/:id", senão "gestao" seria lido como um id.
router.get("/gestao", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.getVagasGestao(req, res));
router.get("/:id", (req, res) => controller.getVaga(req, res));

router.get("/:id/contactos", contactoLimiter, (req, res) => controller.getContactos(req, res));

export default router;
import { Router } from "express";
import { EmpresaController } from "./empresa.controller";
import { RoutesService } from "../../utils/routes";
import { contactoLimiter } from "../../utils/ratelimit";

const router = Router();
const controller = new EmpresaController();
const routes = new RoutesService();

router.post("/", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.create(req, res));
router.get("/", (_, res) => controller.getEmpresas(_, res));
// Antes de "/:id", senão "gestao" seria lido como um id.
router.get("/gestao", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.getEmpresasGestao(req, res));
router.patch("/:id", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.update(req, res));
router.patch("/:id/email", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.updateEmail(req, res));
router.patch("/:id/verificar", routes.verifyRoles(["ADMIN", "MANAGER"]), (req, res) => controller.verificar(req, res));
router.get("/:id", (req, res) => controller.getEmpresa(req, res));
router.get("/:id/contactos", contactoLimiter, (req, res) => controller.getContactos(req, res));

export default router;

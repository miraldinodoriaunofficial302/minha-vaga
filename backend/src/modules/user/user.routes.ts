import { Router } from "express"
import { UserController } from "./user.controller";
import { RoutesService } from "../../utils/routes";

const router = Router();
const controller = new UserController();
const routes = new RoutesService();

// Gerir utilizadores é exclusivo do administrador.
router.use(routes.verifyRoles(["ADMIN"]));

router.post("/", (req, res) => controller.create(req, res));
router.get("/", (_, res) => controller.getUsers(_, res));
router.get("/:id", (req, res) => controller.getUser(req, res));
router.put("/:id", (req, res) => controller.update(req, res));
router.delete("/:id", (req, res) => controller.delete(req, res));

export default router;
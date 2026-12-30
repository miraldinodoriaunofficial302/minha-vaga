import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { curriculoLimiter } from "../../utils/ratelimit";
import { HttpService } from "../../utils/response";
import { RoutesService } from "../../utils/routes";
import { CurriculoController } from "./curriculo.controller";

const router = Router();
const routes = new RoutesService();
const httpService = new HttpService();
const controller = new CurriculoController();

// Em memória de propósito: o currículo tem dados pessoais e não deve ficar em disco.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
}).single("curriculo");

const receberPdf = (req: Request, res: Response, next: NextFunction) =>
  upload(req, res, (error: unknown) => {
    if (!error) return next();
    const grande = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
    httpService.send_400_response(res, grande ? "O PDF pode ter no máximo 4 MB." : "Não foi possível receber o ficheiro.", {
      field: "curriculo",
    });
  });

// Para já só no painel. Na área privada basta juntar aqui o papel dos assinantes.
router.post("/analisar", routes.verifyRoles(["ADMIN", "MANAGER"]), curriculoLimiter, receberPdf, (req, res) =>
  controller.analisar(req, res),
);

export default router;

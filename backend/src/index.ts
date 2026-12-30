import "dotenv/config";
import cors from "cors";
import corsConfig from "./utils/cors";
import registerRoutes from "./routes";
import helmetConfig from "./utils/helmet";
import env from "./utils/env";
import express, { type Application, type ErrorRequestHandler, type Request, type Response, type NextFunction } from "express";
import cookieParser from "cookie-parser";

//Configs
const app: Application = express();
app.set("trust proxy", env.trustProxy);

app.use(helmetConfig);
app.use(cors(corsConfig));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Em produção a API pode ser servida com o prefixo /api (ex.: https://.../api/vagas).
// Localmente as rotas continuam na raiz (https://minha-vaga-backend.vercel.appvagas).
app.use((req: Request, _res: Response, next: NextFunction) => {
  const url = req.url;
  if (url === "/api") req.url = "/";
  else if (url.startsWith("/api/") || url.startsWith("/api?")) req.url = url.slice(4);
  next();
});

//Rotas
registerRoutes(app);

const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error);
  res.status(500).json({
    status: "error",
    code: 500,
    message: "Erro interno do servidor.",
    data: null,
  });
};
app.use(errorHandler);

// Na Vercel a aplicação é executada como função serverless (não deve abrir porta).
if (!process.env.VERCEL) {
  app.listen(env.port, () => console.log(`Server running on port ${env.port}.`));
}

export default app;

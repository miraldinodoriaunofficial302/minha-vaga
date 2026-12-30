import type { Application } from "express";
import userRoutes from "../modules/user/user.routes";
import authRoutes from "../modules/auth/auth.routes";
import empresaRoutes from "../modules/empresa/empresa.routes";
import contactoRoutes from "../modules/contactos/contacto.routes";
import vagaRoutes from "../modules/vagas/vaga.routes";
import curriculoRoutes from "../modules/curriculos/curriculo.routes";
import requisitoRoutes from "../modules/requisitos/requisito.routes";

const registerRoutes = (app: Application) => {
  app.get("/", (_, res) => {
    res.json({ message: "Server is alive!" });
  });

  app.use("/users", userRoutes);
  app.use("/auth", authRoutes);
  app.use("/empresas", empresaRoutes);
  app.use("/contactos", contactoRoutes);
  app.use("/vagas", vagaRoutes);
  app.use("/requisitos", requisitoRoutes);
  app.use("/curriculos", curriculoRoutes);
};

export default registerRoutes;

import env from "./env";

// Com cookies (credentials) o browser não aceita "*": a origem tem de ser explícita.
const corsConfig = {
  origin: env.corsOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true,
};

export default corsConfig;

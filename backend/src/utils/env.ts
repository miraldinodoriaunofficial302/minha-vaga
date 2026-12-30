function parseTrustProxy(value: string | undefined): string | number | boolean {
    const raw = value?.trim();
    if (!raw) return "loopback";
    if (raw === "true") return true;
    if (raw === "false") return false;
    if (/^\d+$/.test(raw)) return Number(raw);
    return raw;
}

const env = {
    jwtSecret: process.env.JWT_SECRET as string,
    jwtRefresh: process.env.JWT_REFRESH_SECRET as string,
    environment: process.env.ENVIRONMENT as string,
    emailUser: process.env.EMAILUSER as string,
    emailPass: process.env.EMAILPASS as string,
    // Partilhada com o frontend para este poder indicar o IP do visitante.
    internalKey: process.env.INTERNAL_KEY,
    geminiKey: process.env.GEMINI_API_KEY,
    port: Number(process.env.PORT ?? 5000),
    // Várias origens separadas por vírgula.
    corsOrigins: (process.env.CORS_ORIGIN ?? "http://localhost:3001").split(",").map((o) => o.trim()),
    // Em produção (Vercel) a função está atrás de um proxy: TRUST_PROXY=1.
    trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
}

export default env;

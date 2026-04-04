"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const auth_1 = __importDefault(require("./routes/auth"));
const kyc_1 = __importDefault(require("./routes/kyc"));
const transactions_1 = __importDefault(require("./routes/transactions"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const openapi_json_1 = __importDefault(require("./docs/openapi.json"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI ?? "mongodb://localhost:27017/peerow";
const FRONTEND_URL = process.env.FRONTEND_URL;
app.use((0, cors_1.default)({
    origin: FRONTEND_URL ? FRONTEND_URL.split(",").map((s) => s.trim()) : true,
    credentials: true,
}));
app.use(express_1.default.json({ limit: "1mb" }));
app.use((0, morgan_1.default)("dev"));
app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "peerow-backend" });
});
app.get("/openapi.json", (_req, res) => {
    res.json(openapi_json_1.default);
});
/*
 * Swagger injecte ./swagger-ui.css etc. Sans <base>, l’URL /api/docs (sans slash)
 * résout ces chemins sous /api/ → 404. On injecte <base href="/api/docs/"> pour
 * que les assets pointent vers /api/docs/*. Pas de redirection 302 : certains
 * proxies / Express normalisent les slashes et provoquent ERR_TOO_MANY_REDIRECTS.
 */
const swaggerSetup = swagger_ui_express_1.default.setup(openapi_json_1.default, {
    customSiteTitle: "Peerow API — Swagger",
});
const SWAGGER_BASE_HREF = "/api/docs/";
function serveSwaggerUiHtml(req, res, _next) {
    const origSend = res.send.bind(res);
    res.send = (body) => {
        if (typeof body === "string" && /<head>/i.test(body)) {
            return origSend(body.replace(/<head>/i, `<head>\n  <base href="${SWAGGER_BASE_HREF}">`));
        }
        return origSend(body);
    };
    swaggerSetup(req, res, () => {
        /* setup envoie la réponse, next non utilisé */
    });
}
app.get("/api/docs", serveSwaggerUiHtml);
app.get("/api/docs/", serveSwaggerUiHtml);
app.use("/api/docs", swagger_ui_express_1.default.serve);
app.get("/", (_req, res) => {
    res.json({
        service: "peerow-backend",
        health: "/health",
        openapi: "/openapi.json",
        docs: "/api/docs",
    });
});
app.use("/api/auth", auth_1.default);
app.use("/api/kyc", kyc_1.default);
app.use("/api/transactions", transactions_1.default);
app.use("/api/notifications", notifications_1.default);
app.use((_req, res) => {
    res.status(404).json({ error: "Route introuvable" });
});
async function start() {
    try {
        await mongoose_1.default.connect(MONGO_URI);
        console.log("Connected to MongoDB");
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Swagger UI: /api/docs`);
        });
    }
    catch (err) {
        console.error("Failed to start server", err);
        process.exit(1);
    }
}
void start();
//# sourceMappingURL=index.js.map
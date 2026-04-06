import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import mongoose from "mongoose";
import swaggerUi from "swagger-ui-express";

import authRoutes from "./routes/auth";
import kycRoutes from "./routes/kyc";
import transactionRoutes from "./routes/transactions";
import notificationRoutes from "./routes/notifications";
import openApiDocument from "./docs/openapi.json";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI ?? "mongodb://localhost:27017/peerow";
const FRONTEND_URL = process.env.FRONTEND_URL;

app.use(
  cors({
    origin: FRONTEND_URL ? FRONTEND_URL.split(",").map((s) => s.trim()) : true,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "peerow-backend" });
});

app.get("/openapi.json", (_req, res) => {
  res.json(openApiDocument);
});

/*
 * Swagger injecte ./swagger-ui.css etc. Sans <base>, l’URL /api/docs (sans slash)
 * résout ces chemins sous /api/ → 404. On injecte <base href="/api/docs/"> pour
 * que les assets pointent vers /api/docs/*. Pas de redirection 302 : certains
 * proxies / Express normalisent les slashes et provoquent ERR_TOO_MANY_REDIRECTS.
 */
const swaggerSetup = swaggerUi.setup(openApiDocument, {
  customSiteTitle: "Peerow API — Swagger",
});
const SWAGGER_BASE_HREF = "/api/docs/";

function serveSwaggerUiHtml(
  req: express.Request,
  res: express.Response,
  _next: express.NextFunction,
): void {
  const origSend = res.send.bind(res);
  res.send = (body?: unknown): express.Response => {
    if (typeof body === "string" && /<head>/i.test(body)) {
      return origSend(
        body.replace(
          /<head>/i,
          `<head>\n  <base href="${SWAGGER_BASE_HREF}">`,
        ),
      ) as express.Response;
    }
    return origSend(body) as express.Response;
  };
  swaggerSetup(req, res, () => {
    /* setup envoie la réponse, next non utilisé */
  });
}

app.get("/api/docs", serveSwaggerUiHtml);
app.get("/api/docs/", serveSwaggerUiHtml);
app.use("/api/docs", swaggerUi.serve);

app.get("/", (_req, res) => {
  res.json({
    service: "peerow-backend",
    health: "/health",
    openapi: "/openapi.json",
    docs: "/api/docs",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/kyc", kycRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/notifications", notificationRoutes);


app.use((_req, res) => {
  res.status(404).json({ error: "Route introuvable" });
});

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Swagger UI: /api/docs`);
    });
  } catch (err) {
    console.error("Failed to start server", err);
    process.exit(1);
  }
}

void start();

import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./env";
import { errorHandler, notFound } from "./errors";
import { requestsRouter } from "./requests";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.webOrigins }));
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/requests", requestsRouter);

app.use(notFound);
app.use(errorHandler);

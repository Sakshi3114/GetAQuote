import { toFieldErrors } from "@quotes/shared";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

// Every error response has the same shape: { error: { message, fields? } }

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: { message: "This address does not exist." } });
};

// Express 5 sends errors thrown in async routes here, so routes need no try/catch.
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    const fields = toFieldErrors(error);
    const message =
      Object.keys(fields).length > 0
        ? "Please fix the highlighted fields."
        : (error.issues[0]?.message ?? "The input is not valid.");
    res.status(400).json({ error: { message, fields } });
    return;
  }

  // Thrown by express.json() for broken or oversized bodies.
  if (error.type === "entity.parse.failed") {
    res
      .status(400)
      .json({ error: { message: "The request body is not valid JSON." } });
    return;
  }
  if (error.type === "entity.too.large") {
    res
      .status(413)
      .json({ error: { message: "The request body is too large." } });
    return;
  }

  console.error(error);
  res
    .status(500)
    .json({
      error: { message: "Something went wrong on our side. Please try again." },
    });
};

import {
  categorySchema,
  newRequestSchema,
  requestIdSchema,
  type QuoteRequest,
} from "@quotes/shared";
import { Router } from "express";
import { prisma } from "./db";
import type { Prisma } from "./generated/prisma/client";

const MAX_RESULTS = 100;

// The database counts the quotes in the same query, so there is no extra query per request.
const withQuoteCount = {
  _count: { select: { quotes: true } },
} satisfies Prisma.RequestInclude;

type RequestRow = Prisma.RequestGetPayload<{ include: typeof withQuoteCount }>;

function toResponse({
  _count,
  createdAt,
  ...request
}: RequestRow): QuoteRequest {
  return {
    ...request,
    createdAt: createdAt.toISOString(),
    quoteCount: _count.quotes,
  };
}

export const requestsRouter = Router();

requestsRouter.get("/", async (req, res) => {
  const category = categorySchema.optional().parse(req.query.category);

  const requests = await prisma.request.findMany({
    where: { category },
    include: withQuoteCount,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_RESULTS,
  });
  res.json(requests.map(toResponse));
});

requestsRouter.post("/", async (req, res) => {
  const data = newRequestSchema.parse(req.body ?? {});

  const created = await prisma.request.create({
    data,
    include: withQuoteCount,
  });
  res.status(201).json(toResponse(created));
});

requestsRouter.get("/:id/quotes", async (req, res) => {
  const id = requestIdSchema.parse(req.params.id);

  const request = await prisma.request.findUnique({
    where: { id },
    include: { quotes: { orderBy: { priceAed: "asc" } } },
  });

  if (!request) {
    res
      .status(404)
      .json({ error: { message: "This request does not exist." } });
    return;
  }

  res.json(
    request.quotes.map(({ id, providerName, priceAed, createdAt }) => ({
      id,
      providerName,
      priceAed,
      createdAt,
    })),
  );
});

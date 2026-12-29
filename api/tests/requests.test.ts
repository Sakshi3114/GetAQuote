import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/db";

const validRequest = {
  title: "Fix a leaking kitchen sink",
  category: "Plumbing",
  budgetAed: 250,
  city: "Dubai",
};

beforeEach(async () => {
  await prisma.request.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/requests", () => {
  it("saves a valid request and returns it with zero quotes", async () => {
    const response = await request(app).post("/api/requests").send(validRequest);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ ...validRequest, quoteCount: 0 });
    expect(await prisma.request.count()).toBe(1);
  });

  it("explains every wrong field and saves nothing", async () => {
    const response = await request(app)
      .post("/api/requests")
      .send({ title: "  Hi  ", category: "Spaceships", budgetAed: -5 });

    expect(response.status).toBe(400);
    expect(response.body.error.fields).toEqual({
      title: "Title must be at least 5 characters.",
      category: "Choose a category from the list.",
      budgetAed: "Budget must be at least AED 1.",
      city: "Choose a city from the list.",
    });
    expect(await prisma.request.count()).toBe(0);
  });

  it("rejects control characters, which PostgreSQL can't store", async () => {
    const response = await request(app)
      .post("/api/requests")
      .send({ ...validRequest, title: "Broken \u0000 title" });

    expect(response.status).toBe(400);
    expect(response.body.error.fields.title).toBe("Title must be a single line of plain text.");
  });

  it("answers broken JSON with a clear 400", async () => {
    const response = await request(app)
      .post("/api/requests")
      .set("Content-Type", "application/json")
      .send("{ not json");

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("The request body is not valid JSON.");
  });
});

describe("GET /api/requests", () => {
  it("lists newest first with the number of quotes for each request", async () => {
    await prisma.request.create({
      data: {
        ...validRequest,
        title: "Older request",
        createdAt: new Date("2026-01-01"),
        quotes: {
          create: [
            { providerName: "Sample A", priceAed: 200 },
            { providerName: "Sample B", priceAed: 240 },
          ],
        },
      },
    });
    await prisma.request.create({
      data: { ...validRequest, title: "Newer request", createdAt: new Date("2026-01-02") },
    });

    const response = await request(app).get("/api/requests");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject([
      { title: "Newer request", quoteCount: 0 },
      { title: "Older request", quoteCount: 2 },
    ]);
  });

  it("returns only the chosen category", async () => {
    await prisma.request.createMany({
      data: [validRequest, { ...validRequest, title: "Service two AC units", category: "AC Repair" }],
    });

    const response = await request(app).get("/api/requests").query({ category: "AC Repair" });

    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toBe("Service two AC units");
  });

  it("rejects an unknown category instead of returning an empty list", async () => {
    const response = await request(app).get("/api/requests").query({ category: "Spaceships" });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Choose a category from the list.");
  });
});

import { prisma } from "../src/db";

// Sample data only. Each entry: request, then [provider, price] for its quotes.
const samples = [
  {
    title: "Deep clean a 2-bedroom apartment",
    category: "Cleaning",
    budgetAed: 450,
    city: "Dubai",
    quotes: [["Sample Cleaners A", 420], ["Sample Cleaners B", 480], ["Sample Cleaners C", 399]],
  },
  {
    title: "AC not cooling in the living room",
    category: "AC Repair",
    budgetAed: 300,
    city: "Sharjah",
    quotes: [["Sample Cooling A", 280], ["Sample Cooling B", 320]],
  },
  {
    title: "Fix a leaking kitchen sink",
    category: "Plumbing",
    budgetAed: 200,
    city: "Abu Dhabi",
    quotes: [["Sample Plumbing A", 180]],
  },
  {
    title: "Repaint villa majlis and hallway",
    category: "Painting",
    budgetAed: 2800,
    city: "Al Ain",
    quotes: [],
  },
  {
    title: "Move a studio from Ajman to Dubai",
    category: "Moving",
    budgetAed: 900,
    city: "Ajman",
    quotes: [["Sample Movers A", 850], ["Sample Movers B", 950]],
  },
] satisfies { quotes: [string, number][]; [field: string]: unknown }[];

const HOUR = 60 * 60 * 1000;

if ((await prisma.request.count()) > 0) {
  console.log("The database already has requests, so no sample data was added.");
} else {
  for (const [index, { quotes, ...request }] of samples.entries()) {
    await prisma.request.create({
      data: {
        ...request,
        createdAt: new Date(Date.now() - (index * 9 + 2) * HOUR),
        quotes: {
          create: quotes.map(([providerName, priceAed]) => ({ providerName, priceAed })),
        },
      },
    });
  }
  console.log(`Added ${samples.length} sample requests.`);
}

await prisma.$disconnect();

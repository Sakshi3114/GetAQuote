# Request a Quote

A small app for posting home service jobs. Add a request, filter the list by category, and see how many quotes each request has received. Open a request's quotes to compare each price with the budget.

**Live app:** https://quotes-web-jnzo.onrender.com (free hosting, so the first load can take a minute or two)

![The form next to the list of requests](docs/desktop.png)

**Stack:** Next.js, TypeScript and Tailwind CSS · Express 5 · PostgreSQL with Prisma · Zod · Vitest

## Run it

You need Node.js 22.12 or newer. You don't need to install PostgreSQL: `npm run db` starts a real one from `node_modules`.

```bash
npm install
npm run db       # keep this running, and open a second terminal
```

```bash
npm run setup    # creates the tables and adds sample data
npm run dev      # web: http://localhost:3000, API: http://localhost:4000
```

To use your own PostgreSQL, skip `npm run db` and set `DATABASE_URL` before `setup` and `dev`. All settings are listed in `api/.env.example` and `web/.env.example`.

## Tests

```bash
npm test
```

There are 10 tests. They start their own temporary database, so `npm run db` doesn't need to be running.

- **API (7):** run against a real PostgreSQL. They cover saving a request, an error for every wrong field, control characters, broken JSON, quote counts with newest first, the category filter, and unknown categories.
- **Form (3):** cover messages on empty fields, a successful submit, and keeping the user's input when the server is down.

GitHub Actions runs the type check, tests and build on every push.

## API

| Method | Address                           | Result                                          |
| ------ | --------------------------------- | ----------------------------------------------- |
| `GET`  | `/api/requests`                   | The newest 100 requests, each with `quoteCount` |
| `GET`  | `/api/requests?category=Plumbing` | The same, for one category                      |
| `POST` | `/api/requests`                   | Adds a request and returns it with status `201` |
| `GET`  | `/api/requests/:id/quotes`        | The quotes for one request, lowest price first  |

```json
{
  "title": "Fix a leaking kitchen sink",
  "category": "Plumbing",
  "budgetAed": 250,
  "city": "Dubai"
}
```

All errors have the same shape. `fields` holds one message for each wrong field:

```json
{
  "error": {
    "message": "Please fix the highlighted fields.",
    "fields": { "city": "Choose a city from the list." }
  }
}
```

## How it is organised

```
shared/   Validation rules and types, used by both sides
api/      Express API, Prisma schema, migration, sample data
web/      Next.js page and components
```

## Decisions

- **One set of validation rules.** The form and the API import the same Zod schema, so their messages can't drift apart. The API always checks again, because a browser check can be bypassed.
- **Quotes are counted by the database.** The count comes back in the same query as the list, so there is no extra query per request and no stored counter to go out of date.
- **The database protects itself too.** It rejects budgets and prices of zero or less, and deleting a request deletes its quotes.
- **Budgets are whole dirhams**, stored as integers to avoid rounding problems.
- **Adding a request clears a filter that would hide it**, so users always see what they just added.

## Not included

Quotes come from the sample data, and there is no form for adding them. Before real use I would add sign-in, rate limiting, and paging beyond 100 requests.

## Deploy

1. **API and database, on Render:** New > Blueprint, then choose this repository. `render.yaml` sets up both. For `WEB_ORIGIN`, enter `http://localhost:3000` for now.
2. **Web, on Render:** New > Web Service, same repository. Leave Root Directory empty. Build with `npm ci && npm run build`, start with `npm start -w web`, and set `NEXT_PUBLIC_API_URL` to the API's address and `NODE_VERSION` to `24`.
3. **Connect them:** on the API service, change `WEB_ORIGIN` to the web page's address.

On Render's free plan both services sleep when idle, so the first load can take a minute or two.

## AI Assistance

I used AI-assisted development tools (Claude) during the implementation of this project to accelerate development, generate code, explore implementation approaches, and assist with debugging.

The AI assistance primarily covered:

- Project structure and component implementation.
- REST API development and Prisma ORM integration.
- Input validation and error-handling approaches.
- Responsive UI implementation.
- Automated test implementation and code quality improvements.

AI was used as a development aid to streamline the implementation process and meet the assignment requirements within the given timeframe.

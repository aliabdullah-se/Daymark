# Daymark application guide

Daymark uses Next.js 14, React, TypeScript, and Tailwind CSS. The app turns RSS items into a broadsheet with a cover story, section previews, saved issues, audio briefings, and tools for inspecting how stories are ranked.

## Run the app

From `Ai-Hackathon-project/`, use Node.js **20.19 or later** and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) after Next.js starts. Run `npm run build` followed by `npm run start` to serve a production build.

## Optional services

Use [`.env.example`](.env.example) as a template for `.env.local` in the application folder. Keep service credentials in your local environment.

| Settings | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Enables Gemini-assisted summaries, explanations, and chat where supported. Built-in responses cover the fallback path. |
| `MONGODB_URI` | Connects MongoDB. The app can use its local JSON store when the database is unavailable. |
| `EMAIL_SERVER_HOST`, `EMAIL_SERVER_PORT`, `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD`, `EMAIL_FROM` | Configures delivery of verification emails. The local development flow supports simulated delivery. |

Browser preferences, clippings, and saved editions use browser storage. App account data and browser reading preferences belong to separate storage layers.

## Walk through a daily edition

1. Select topics and custom interests so the edition can prioritize relevant stories.
2. Open **Why this?** from a story’s match badge to inspect the score components.
3. Try **Audio Brief** to hear the lead stories through the browser’s speech synthesis.
4. Save an issue from the archive controls, then use the print dialog to export an edition.

## Navigate the source

| Directory | Contents |
| --- | --- |
| [`app/`](app/) | Pages, shared layout, and API routes |
| [`components/`](components/) | Editorial layout, reader controls, and state providers |
| [`lib/`](lib/) | RSS ingestion, ranking, storage, and service integration |
| [`tests/`](tests/) | Ranking, feed ingestion, personalization, and API coverage |

Run `npm test` from this directory. The [architecture guide](docs/architecture.md) traces the main data and UI flows. [Repository overview](../README.md)

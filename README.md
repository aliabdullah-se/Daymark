# Daymark

![Collect · Read RSS feeds  /  Rank · Score each story  /  Publish · Build an edition](.github/images/guide.svg)

Daymark is a personalized morning broadsheet built for the NaSCon ’26 AI Challenge. It gathers news from RSS feeds, ranks stories against reader preferences, and explains the main factors behind each match.

[Open Daymark](https://ai-hackathon-project-nine.vercel.app/) · [Application guide](Ai-Hackathon-project/README.md) · [Architecture](Ai-Hackathon-project/docs/architecture.md)

The live site opens on a sign-in page. To look around without an account, choose **Quick Demo Access** or open the [demo edition](https://ai-hackathon-project-nine.vercel.app/?demo=reader).

<img src=".github/images/personalize.png" alt="Daymark personalization form with topic cards, priority keywords and three reading paces" width="620">

New readers pick topics, priority keywords and a reading pace. The ranking uses those choices to order the front page.

## Quick start

Use Node.js **20.19 or later** and npm. From the repository root, install the locked app dependencies and start the development server.

```bash
npm --prefix Ai-Hackathon-project ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) after the server starts. Use `npm run build` followed by `npm run start` for a production build.

## Reader features

- **Live wire.** Browse RSS coverage from feeds such as BBC News, The New York Times, Ars Technica, and NPR.
- **Explainable ranking.** See how topics, interests, freshness, reading pace, and feedback contribute to a story’s score.
- **Audio briefing.** Listen to a summary using browser speech synthesis.
- **Edition archive and print.** Save snapshots in the browser and print the broadsheet or export it as a PDF.

## What changes the front page?

The [RSS reader](Ai-Hackathon-project/lib/rss.ts) supplies articles to the [ranking function](Ai-Hackathon-project/lib/ranking.ts). Each scored article carries a reason, matched keywords and a breakdown of topic, keyword, recency, pace and feedback scores. Open **Why this?** on a story to compare the explanation with your selections.

Saved editions and reading preferences use [browser storage](Ai-Hackathon-project/lib/storage.ts). Accounts use MongoDB or a [local JSON fallback](Ai-Hackathon-project/lib/db.ts). The fallback creates its file on demand. See the [environment example](Ai-Hackathon-project/.env.example) for optional integrations. Use disposable accounts for demos.

## Follow a story through Daymark

| Step | What to inspect |
| --- | --- |
| Collect | [RSS pipeline tests](Ai-Hackathon-project/tests/rss_pipeline.test.ts) cover the feed data entering the app. |
| Prioritize | [Ranking tests](Ai-Hackathon-project/tests/ranking.test.ts) show how scoring changes the order of stories. |
| Personalize | [Personalization tests](Ai-Hackathon-project/tests/personalization.test.ts) illustrate how reader preferences influence the selection. |

For a manual check, open an edition, note the leading stories and their score explanations, then change one interest. Compare stories shared by both editions so a newly arrived headline does not obscure the effect of the preference.

## Project guide

The Next.js app, tests, and example environment file live under [`Ai-Hackathon-project/`](Ai-Hackathon-project/). The root npm scripts forward to that directory. For optional services and verification commands, see the [application guide](Ai-Hackathon-project/README.md). [Architecture](Ai-Hackathon-project/docs/architecture.md)

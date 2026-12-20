# Daymark

Daymark is a personalized morning broadsheet built for the NaSCon ’26 AI Challenge. It gathers news from RSS feeds, ranks stories against reader preferences, and explains the main factors behind each match.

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

## Project guide

The Next.js app, tests, and example environment file live under [`Ai-Hackathon-project/`](Ai-Hackathon-project/). The root npm scripts forward to that directory. For optional services and verification commands, see the [application guide](Ai-Hackathon-project/README.md). [Architecture](Ai-Hackathon-project/docs/architecture.md)

# Codex Agent (Convex + OpenRouter + AI SDK v7)

This package hosts the TypeScript agent backend for Codex, powered by:

- [Convex](https://convex.dev) for persistence, realtime events, and scheduled actions
- [Vercel AI SDK v7](https://ai-sdk.dev) for model orchestration
- [OpenRouter](https://openrouter.ai) as the model provider

## Setup

1. Install dependencies from the repo root:

```bash
pnpm install
```

2. Create a Convex project and start the dev server:

```bash
cd agent
pnpm dev
```

3. Set your OpenRouter API key in the Convex dashboard (or via CLI):

```bash
npx convex env set OPENROUTER_API_KEY your_key_here
```

4. Use the TypeScript SDK with your deployment URL:

```typescript
import { Codex } from "@openai/codex-sdk";

const codex = new Codex({
  convexUrl: process.env.CONVEX_URL!,
  model: "anthropic/claude-sonnet-4",
});

const thread = codex.startThread();
const turn = await thread.run("Hello from Convex!");
console.log(turn.finalResponse);
```

## Architecture

- `convex/threads.ts` — thread lifecycle and turn kickoff
- `convex/agent/runTurn.ts` — AI SDK v7 agent loop via OpenRouter
- `convex/agent/wait.ts` — durable waits using `ctx.scheduler.runAfter`
- `convex/events.ts` — turn event queries for the SDK stream

### Waiting / scheduling

When the model calls the `wait` tool, the action schedules `resumeAfterWait` with
`ctx.scheduler.runAfter(delayMs, ...)`. This keeps long pauses out of the action
timeout window and makes waits durable across deploys.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run `convex dev` (sync + local dashboard) |
| `pnpm deploy` | Deploy to production |
| `pnpm codegen` | Regenerate `convex/_generated` types |

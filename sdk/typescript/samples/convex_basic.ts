import { Codex } from "@openai/codex-sdk";

const convexUrl = process.env.CONVEX_URL;
if (!convexUrl) {
  throw new Error("Set CONVEX_URL to your Convex deployment URL.");
}

const codex = new Codex({
  convexUrl,
  model: "anthropic/claude-sonnet-4",
});

const thread = codex.startThread();
const turn = await thread.run("Say hello in one short sentence.");
console.log(turn.finalResponse);

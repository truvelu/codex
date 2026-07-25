"use node";

import { createOpenRouter } from "@openrouter/ai-sdk-provider";

export function createOpenRouterProvider() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY is not set. Add it to your Convex deployment environment variables.",
    );
  }

  return createOpenRouter({ apiKey });
}

export const DEFAULT_MODEL = "anthropic/claude-sonnet-4";

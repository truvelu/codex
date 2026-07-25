import { tool } from "ai";
import { z } from "zod";

export function createAgentTools(handlers: {
  wait: (input: { delayMs: number; reason?: string }) => Promise<{
    scheduled: boolean;
    delayMs: number;
    resumeAt: number;
  }>;
  echo: (input: { message: string }) => Promise<{ echo: string }>;
}) {
  return {
    wait: tool({
      description:
        "Pause the agent for a duration before continuing. Use for rate limits, polling, or deliberate delays.",
      inputSchema: z.object({
        delayMs: z
          .number()
          .int()
          .min(0)
          .max(24 * 60 * 60 * 1000)
          .describe("How long to wait in milliseconds (max 24 hours)."),
        reason: z
          .string()
          .optional()
          .describe("Optional explanation for why the agent is waiting."),
      }),
      execute: handlers.wait,
    }),
    echo: tool({
      description: "Echo back a message. Useful for testing tool calling.",
      inputSchema: z.object({
        message: z.string().describe("The message to echo back."),
      }),
      execute: handlers.echo,
    }),
  };
}

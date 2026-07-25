"use node";

import { generateText, stepCountIs } from "ai";
import { v } from "convex/values";

import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { type ActionCtx, internalAction } from "../_generated/server";
import { createOpenRouterProvider } from "../openrouter";
import { createAgentTools } from "./tools";

type MessageRecord = {
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  toolCallId?: string;
  toolName?: string;
};

function toAiMessages(messages: MessageRecord[]) {
  return messages.map((message) => {
    if (message.role === "tool") {
      return {
        role: "tool" as const,
        content: [
          {
            type: "tool-result" as const,
            toolCallId: message.toolCallId ?? "unknown",
            toolName: message.toolName ?? "unknown",
            output: {
              type: "text" as const,
              value: message.content,
            },
          },
        ],
      };
    }

    return {
      role: message.role,
      content: message.content,
    };
  });
}

function extractUsage(usage: {
  inputTokens?: number;
  outputTokens?: number;
  inputTokenDetails?: { cacheReadTokens?: number };
  outputTokenDetails?: { reasoningTokens?: number };
}) {
  return {
    input_tokens: usage.inputTokens ?? 0,
    cached_input_tokens: usage.inputTokenDetails?.cacheReadTokens ?? 0,
    output_tokens: usage.outputTokens ?? 0,
    reasoning_output_tokens: usage.outputTokenDetails?.reasoningTokens ?? 0,
  };
}

export const execute = internalAction({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
  },
  handler: async (ctx, args) => {
    await runAgentStep(ctx, args.threadId, args.turnId);
  },
});

export const resumeAfterWait = internalAction({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.agent.wait.completeWait, {
      threadId: args.threadId,
      turnId: args.turnId,
    });

    await runAgentStep(ctx, args.threadId, args.turnId);
  },
});

async function runAgentStep(
  ctx: ActionCtx,
  threadId: Id<"threads">,
  turnId: string,
) {
  try {
    const thread = await ctx.runQuery(internal.agent.threadsInternal.getInternal, {
      threadId,
    });
    if (!thread) {
      throw new Error(`Thread ${threadId} not found`);
    }

    const messages = await ctx.runQuery(
      internal.agent.threadsInternal.getMessagesInternal,
      { threadId },
    );

    const openrouter = createOpenRouterProvider();
    const itemId = crypto.randomUUID();
    let waitScheduled = false;

    const tools = createAgentTools({
      wait: async ({ delayMs, reason }) => {
        const result = await ctx.runMutation(internal.agent.wait.scheduleWait, {
          threadId,
          turnId,
          delayMs,
          reason,
        });
        waitScheduled = true;
        return {
          scheduled: true,
          delayMs,
          resumeAt: result.resumeAt,
        };
      },
      echo: async ({ message }) => ({ echo: message }),
    });

    const result = await generateText({
      model: openrouter.chat(thread.model),
      system:
        "You are Codex, a helpful coding agent. Use tools when needed. Use the wait tool to pause before retrying or polling.",
      messages: toAiMessages(messages),
      tools,
      stopWhen: stepCountIs(8),
    });

    if (waitScheduled) {
      return;
    }

    if (result.toolResults.length > 0) {
      for (const toolResult of result.toolResults) {
        await ctx.runMutation(internal.agent.threadsInternal.appendToolMessage, {
          threadId,
          turnId,
          toolName: toolResult.toolName,
          content: JSON.stringify(toolResult.output),
          toolCallId: toolResult.toolCallId,
        });
      }

      await ctx.scheduler.runAfter(0, internal.agent.runTurn.execute, {
        threadId,
        turnId,
      });
      return;
    }

    await ctx.runMutation(internal.agent.persistence.appendAssistantMessage, {
      threadId,
      turnId,
      text: result.text,
      itemId,
    });

    await ctx.runMutation(internal.agent.persistence.completeTurn, {
      threadId,
      turnId,
      usage: extractUsage(result.usage),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown agent error";
    await ctx.runMutation(internal.agent.persistence.failTurn, {
      threadId,
      turnId,
      message,
    });
  }
}

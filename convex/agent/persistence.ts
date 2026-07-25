import { v } from "convex/values";

import { internal } from "../_generated/api";
import { internalMutation } from "../_generated/server";

export const appendEvent = internalMutation({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
    type: v.string(),
    payload: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("turnEvents", {
      threadId: args.threadId,
      turnId: args.turnId,
      type: args.type,
      payload: args.payload,
      createdAt: Date.now(),
    });
  },
});

export const appendAssistantMessage = internalMutation({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
    text: v.string(),
    itemId: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    await ctx.db.insert("messages", {
      threadId: args.threadId,
      role: "assistant",
      content: args.text,
      createdAt: now,
    });

    await ctx.db.insert("turnEvents", {
      threadId: args.threadId,
      turnId: args.turnId,
      type: "item.started",
      payload: {
        item: {
          id: args.itemId,
          type: "agent_message",
          text: "",
        },
      },
      createdAt: now,
    });

    await ctx.db.insert("turnEvents", {
      threadId: args.threadId,
      turnId: args.turnId,
      type: "item.completed",
      payload: {
        item: {
          id: args.itemId,
          type: "agent_message",
          text: args.text,
        },
      },
      createdAt: now + 1,
    });
  },
});

export const completeTurn = internalMutation({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
    usage: v.object({
      input_tokens: v.number(),
      cached_input_tokens: v.number(),
      output_tokens: v.number(),
      reasoning_output_tokens: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    await ctx.db.insert("turnEvents", {
      threadId: args.threadId,
      turnId: args.turnId,
      type: "turn.completed",
      payload: { usage: args.usage },
      createdAt: now,
    });

    await ctx.db.patch(args.threadId, {
      status: "idle",
      updatedAt: now,
    });
  },
});

export const failTurn = internalMutation({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    await ctx.db.insert("turnEvents", {
      threadId: args.threadId,
      turnId: args.turnId,
      type: "turn.failed",
      payload: { error: { message: args.message } },
      createdAt: now,
    });

    await ctx.db.patch(args.threadId, {
      status: "failed",
      updatedAt: now,
    });
  },
});

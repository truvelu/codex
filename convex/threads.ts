import { v } from "convex/values";

import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    model: v.optional(v.string()),
    title: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("threads", {
      status: "idle",
      model: args.model ?? "anthropic/claude-sonnet-4",
      title: args.title,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const get = query({
  args: { threadId: v.id("threads") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.threadId);
  },
});

export const list = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    return await ctx.db
      .query("threads")
      .withIndex("by_updated")
      .order("desc")
      .take(limit);
  },
});

export const getMessages = query({
  args: { threadId: v.id("threads") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_thread", (q) => q.eq("threadId", args.threadId))
      .collect();
  },
});

export const startTurn = mutation({
  args: {
    threadId: v.optional(v.id("threads")),
    model: v.optional(v.string()),
    input: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    let threadId = args.threadId;

    if (!threadId) {
      threadId = await ctx.db.insert("threads", {
        status: "running",
        model: args.model ?? "anthropic/claude-sonnet-4",
        createdAt: now,
        updatedAt: now,
      });
    } else {
      const thread = await ctx.db.get(threadId);
      if (!thread) {
        throw new Error(`Thread ${threadId} not found`);
      }
      await ctx.db.patch(threadId, {
        status: "running",
        updatedAt: now,
        ...(args.model ? { model: args.model } : {}),
      });
    }

    const turnId = crypto.randomUUID();

    await ctx.db.insert("messages", {
      threadId,
      role: "user",
      content: args.input,
      createdAt: now,
    });

    await ctx.db.insert("turnEvents", {
      threadId,
      turnId,
      type: "thread.started",
      payload: { thread_id: threadId },
      createdAt: now,
    });

    await ctx.db.insert("turnEvents", {
      threadId,
      turnId,
      type: "turn.started",
      payload: {},
      createdAt: now + 1,
    });

    await ctx.scheduler.runAfter(0, internal.agent.runTurn.execute, {
      threadId,
      turnId,
    });

    return { threadId, turnId };
  },
});

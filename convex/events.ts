import { v } from "convex/values";

import { query } from "./_generated/server";

export const getTurnEvents = query({
  args: {
    turnId: v.string(),
    afterCreatedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const events = await ctx.db
      .query("turnEvents")
      .withIndex("by_turn", (q) => q.eq("turnId", args.turnId))
      .collect();

    const filtered = args.afterCreatedAt
      ? events.filter((event) => event.createdAt > args.afterCreatedAt!)
      : events;

    return filtered.sort((a, b) => a.createdAt - b.createdAt);
  },
});

export const getThreadEvents = query({
  args: {
    threadId: v.id("threads"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 200;
    const events = await ctx.db
      .query("turnEvents")
      .withIndex("by_thread", (q) => q.eq("threadId", args.threadId))
      .collect();

    return events.sort((a, b) => a.createdAt - b.createdAt).slice(-limit);
  },
});

export const isTurnComplete = query({
  args: { turnId: v.string() },
  handler: async (ctx, args) => {
    const events = await ctx.db
      .query("turnEvents")
      .withIndex("by_turn", (q) => q.eq("turnId", args.turnId))
      .collect();

    return events.some(
      (event) =>
        event.type === "turn.completed" || event.type === "turn.failed",
    );
  },
});

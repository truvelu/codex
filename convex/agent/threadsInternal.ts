import { v } from "convex/values";

import { internalMutation, internalQuery } from "../_generated/server";

export const getInternal = internalQuery({
  args: { threadId: v.id("threads") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.threadId);
  },
});

export const getMessagesInternal = internalQuery({
  args: { threadId: v.id("threads") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_thread", (q) => q.eq("threadId", args.threadId))
      .collect();
  },
});

export const appendToolMessage = internalMutation({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
    toolName: v.string(),
    content: v.string(),
    toolCallId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("messages", {
      threadId: args.threadId,
      role: "tool",
      content: args.content,
      toolCallId: args.toolCallId ?? crypto.randomUUID(),
      toolName: args.toolName,
      createdAt: Date.now(),
    });
  },
});

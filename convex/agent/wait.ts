import { v } from "convex/values";

import { internal } from "../_generated/api";
import { internalMutation } from "../_generated/server";

export const scheduleWait = internalMutation({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
    delayMs: v.number(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ scheduledId: string; resumeAt: number }> => {
    const resumeAt = Date.now() + args.delayMs;

    const scheduledId = await ctx.scheduler.runAfter(
      args.delayMs,
      internal.agent.runTurn.resumeAfterWait,
      {
        threadId: args.threadId,
        turnId: args.turnId,
      },
    );

    await ctx.db.insert("waits", {
      threadId: args.threadId,
      turnId: args.turnId,
      scheduledId,
      delayMs: args.delayMs,
      resumeAt,
      reason: args.reason,
      status: "pending",
    });

    await ctx.db.patch(args.threadId, {
      status: "waiting",
      updatedAt: Date.now(),
    });

    return { scheduledId, resumeAt };
  },
});

export const completeWait = internalMutation({
  args: {
    threadId: v.id("threads"),
    turnId: v.string(),
  },
  handler: async (ctx, args) => {
    const pendingWaits = await ctx.db
      .query("waits")
      .withIndex("by_turn", (q) => q.eq("turnId", args.turnId))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .collect();

    for (const wait of pendingWaits) {
      await ctx.db.patch(wait._id, { status: "completed" });
    }

    await ctx.db.patch(args.threadId, {
      status: "running",
      updatedAt: Date.now(),
    });
  },
});

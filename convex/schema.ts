import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  threads: defineTable({
    status: v.union(
      v.literal("idle"),
      v.literal("running"),
      v.literal("waiting"),
      v.literal("failed"),
    ),
    model: v.string(),
    title: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_updated", ["updatedAt"]),

  messages: defineTable({
    threadId: v.id("threads"),
    role: v.union(
      v.literal("user"),
      v.literal("assistant"),
      v.literal("system"),
      v.literal("tool"),
    ),
    content: v.string(),
    toolCallId: v.optional(v.string()),
    toolName: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_thread", ["threadId", "createdAt"]),

  turnEvents: defineTable({
    threadId: v.id("threads"),
    turnId: v.string(),
    type: v.string(),
    payload: v.any(),
    createdAt: v.number(),
  })
    .index("by_turn", ["turnId", "createdAt"])
    .index("by_thread", ["threadId", "createdAt"]),

  waits: defineTable({
    threadId: v.id("threads"),
    turnId: v.string(),
    scheduledId: v.id("_scheduled_functions"),
    delayMs: v.number(),
    resumeAt: v.number(),
    reason: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("cancelled"),
    ),
  })
    .index("by_thread", ["threadId"])
    .index("by_turn", ["turnId"]),
});

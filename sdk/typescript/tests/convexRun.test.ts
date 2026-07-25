import { describe, expect, it } from "@jest/globals";

import { Codex } from "../src/codex";
import { createMockConvexClient, queueMockTurn } from "./convexMock";

describe("Codex (Convex backend)", () => {
  it("returns thread events from a completed turn", async () => {
    const threadId = "thread_mock_1";
    queueMockTurn([
      { type: "thread.started", thread_id: threadId },
      { type: "turn.started" },
      {
        type: "item.completed",
        item: { id: "item_1", type: "agent_message", text: "Hi!" },
      },
      {
        type: "turn.completed",
        usage: {
          input_tokens: 42,
          cached_input_tokens: 12,
          output_tokens: 5,
          reasoning_output_tokens: 0,
        },
      },
    ]);

    const { client, cleanup } = createMockConvexClient(Codex);
    try {
      const thread = client.startThread();
      const result = await thread.run("Hello, world!");

      expect(result.finalResponse).toBe("Hi!");
      expect(result.items).toEqual([
        { id: "item_1", type: "agent_message", text: "Hi!" },
      ]);
      expect(result.usage).toEqual({
        cached_input_tokens: 12,
        input_tokens: 42,
        output_tokens: 5,
        reasoning_output_tokens: 0,
      });
      expect(thread.id).toEqual(threadId);
    } finally {
      cleanup();
    }
  });
});

import { ConvexHttpClient } from "convex/browser";

import { api } from "./convexApi";
import type { ThreadEvent, Usage } from "./events";
import type { ThreadItem } from "./items";

export type ConvexExecArgs = {
  input: string;
  threadId?: string | null;
  model?: string;
  signal?: AbortSignal;
};

const POLL_INTERVAL_MS = 250;
const TURN_TIMEOUT_MS = 5 * 60 * 1000;

export class ConvexCodexExec {
  private client: ConvexHttpClient;

  constructor(convexUrl: string) {
    this.client = new ConvexHttpClient(convexUrl);
  }

  async *run(args: ConvexExecArgs): AsyncGenerator<string> {
    const { threadId, turnId } = await this.client.mutation(api.threads.startTurn, {
      threadId: args.threadId ?? undefined,
      model: args.model,
      input: args.input,
    });

    let afterCreatedAt: number | undefined;
    const startedAt = Date.now();

    while (true) {
      if (args.signal?.aborted) {
        throw new Error("Turn aborted");
      }

      if (Date.now() - startedAt > TURN_TIMEOUT_MS) {
        throw new Error("Timed out waiting for turn to complete");
      }

      const events = await this.client.query(api.events.getTurnEvents, {
        turnId,
        afterCreatedAt,
      });

      for (const event of events) {
        const threadEvent = toThreadEvent(event, threadId);
        if (threadEvent) {
          yield JSON.stringify(threadEvent);
        }
        afterCreatedAt = event.createdAt;
      }

      const complete = await this.client.query(api.events.isTurnComplete, { turnId });
      if (complete) {
        break;
      }

      await sleep(POLL_INTERVAL_MS, args.signal);
    }
  }
}

function toThreadEvent(
  event: { type: string; payload: unknown },
  threadId: string,
): ThreadEvent | null {
  switch (event.type) {
    case "thread.started":
      return {
        type: "thread.started",
        thread_id: threadId,
      };
    case "turn.started":
      return { type: "turn.started" };
    case "turn.completed":
      return {
        type: "turn.completed",
        usage: (event.payload as { usage: Usage }).usage,
      };
    case "turn.failed":
      return {
        type: "turn.failed",
        error: (event.payload as { error: { message: string } }).error,
      };
    case "item.started":
      return {
        type: "item.started",
        item: (event.payload as { item: ThreadItem }).item,
      };
    case "item.completed":
      return {
        type: "item.completed",
        item: (event.payload as { item: ThreadItem }).item,
      };
    default:
      return null;
  }
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(resolve, ms);
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timeout);
        reject(new Error("Turn aborted"));
        return;
      }
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timeout);
          reject(new Error("Turn aborted"));
        },
        { once: true },
      );
    }
  });
}

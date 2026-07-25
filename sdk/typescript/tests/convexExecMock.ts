import type { ConvexExecArgs } from "../src/convexExec";
import type { ThreadEvent } from "../src/events";
import { getNextMockTurn } from "../tests/convexMock";

export class ConvexCodexExec {
  constructor(_convexUrl: string) {}

  async *run(args: ConvexExecArgs): AsyncGenerator<string> {
    const turn = getNextMockTurn();
    if (!turn) {
      throw new Error("No mock turn queued for ConvexCodexExec");
    }

    for (const event of turn.events) {
      if (event.type === "thread.started" && args.threadId) {
        yield JSON.stringify({
          ...event,
          thread_id: args.threadId,
        });
      } else {
        yield JSON.stringify(event);
      }
      await Promise.resolve();
    }
  }
}

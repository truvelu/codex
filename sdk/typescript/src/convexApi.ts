import { makeFunctionReference } from "convex/server";

export const api = {
  threads: {
    startTurn: makeFunctionReference<
      "mutation",
      {
        threadId?: string;
        model?: string;
        input: string;
      },
      { threadId: string; turnId: string }
    >("threads:startTurn"),
  },
  events: {
    getTurnEvents: makeFunctionReference<
      "query",
      { turnId: string; afterCreatedAt?: number },
      Array<{ type: string; payload: unknown; createdAt: number }>
    >("events:getTurnEvents"),
    isTurnComplete: makeFunctionReference<
      "query",
      { turnId: string },
      boolean
    >("events:isTurnComplete"),
  },
};

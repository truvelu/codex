import type { Codex } from "../src/codex";

export type TestClient = {
  cleanup: () => void;
  client: InstanceType<typeof Codex>;
};

type MockTurn = {
  events: import("../src/events").ThreadEvent[];
};

const mockTurns: MockTurn[] = [];

export function queueMockTurn(events: MockTurn["events"]): void {
  mockTurns.push({ events });
}

export function resetMockTurns(): void {
  mockTurns.length = 0;
}

export function createMockConvexClient(
  CodexCtor: typeof Codex,
): TestClient {
  return {
    cleanup: () => {
      resetMockTurns();
    },
    client: new CodexCtor({
      convexUrl: "https://mock.convex.cloud",
    }),
  };
}

export function getNextMockTurn(): MockTurn | undefined {
  return mockTurns.shift();
}

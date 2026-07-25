/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type { ApiFromModules, FilterApi, FunctionReference } from "convex/server";
import type * as agent_persistence from "../agent/persistence.js";
import type * as agent_runTurn from "../agent/runTurn.js";
import type * as agent_threadsInternal from "../agent/threadsInternal.js";
import type * as agent_wait from "../agent/wait.js";
import type * as threads from "../threads.js";

declare const fullApi: ApiFromModules<{
  "agent/persistence": typeof agent_persistence;
  "agent/runTurn": typeof agent_runTurn;
  "agent/threadsInternal": typeof agent_threadsInternal;
  "agent/wait": typeof agent_wait;
  events: typeof events;
  threads: typeof threads;
}>;

export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

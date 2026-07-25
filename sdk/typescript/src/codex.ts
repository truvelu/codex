import { CodexOptions } from "./codexOptions";
import { ConvexCodexExec } from "./convexExec";
import { Thread } from "./thread";
import { ThreadOptions } from "./threadOptions";

/**
 * Codex is the main class for interacting with the Convex-backed Codex agent.
 *
 * Use `startThread()` to start a new thread or `resumeThread()` to resume a previously started thread.
 */
export class Codex {
  private exec: ConvexCodexExec;
  private options: CodexOptions;

  constructor(options: CodexOptions) {
    if (!options.convexUrl) {
      throw new Error("CodexOptions.convexUrl is required for the Convex backend.");
    }
    this.exec = new ConvexCodexExec(options.convexUrl);
    this.options = options;
  }

  /**
   * Starts a new conversation with an agent.
   */
  startThread(options: ThreadOptions = {}): Thread {
    return new Thread(this.exec, this.options, options);
  }

  /**
   * Resumes a conversation with an agent based on the thread id.
   */
  resumeThread(id: string, options: ThreadOptions = {}): Thread {
    return new Thread(this.exec, this.options, options, id);
  }
}

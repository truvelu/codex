export type CodexConfigValue = string | number | boolean | CodexConfigValue[] | CodexConfigObject;

export type CodexConfigObject = { [key: string]: CodexConfigValue };

export type CodexOptions = {
  /**
   * Convex deployment URL (e.g. https://your-deployment.convex.cloud).
   * Required for the TypeScript + Convex + OpenRouter backend.
   */
  convexUrl: string;
  /**
   * Default OpenRouter model slug (e.g. `anthropic/claude-sonnet-4`).
   */
  model?: string;
  /**
   * @deprecated The Rust CLI path override is no longer used in the Convex backend.
   */
  codexPathOverride?: string;
  /**
   * @deprecated Use Convex environment variables for OpenRouter instead.
   */
  baseUrl?: string;
  /**
   * @deprecated Use Convex environment variables for OpenRouter instead.
   */
  apiKey?: string;
  /**
   * @deprecated Config overrides are not supported in the Convex backend.
   */
  config?: CodexConfigObject;
  /**
   * @deprecated Environment overrides are not supported in the Convex backend.
   */
  env?: Record<string, string>;
};

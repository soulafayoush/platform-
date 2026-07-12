import OpenAI from "openai";

let openaiInstance: OpenAI | null = null;

/**
 * Create and cache an OpenAI client instance.
 * Requires OPENAI_API_KEY environment variable.
 */
export function getAI(): OpenAI {
  if (!openaiInstance) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set");
    }
    openaiInstance = new OpenAI({ apiKey });
  }
  return openaiInstance;
}

/**
 * Check if the OpenAI API is configured and reachable.
 */
export async function isAIAvailable(): Promise<boolean> {
  try {
    const client = getAI();
    await client.models.list();
    return true;
  } catch {
    return false;
  }
}
import type { TokenUsage } from "../port.js"

/**
 * US cents per million tokens, from Anthropic's price list.
 * Input is the photo and prompt we send. Output is what the model writes.
 */
export const ANTHROPIC_PRICES = {
  // input: 1 million tokens we send cost 100 cents ($1).
  // output: 1 million tokens the model writes cost 500 cents ($5).
  "claude-haiku-4-5-20251001": { input: 100, output: 500 },
  "claude-haiku-5-5": { input: 10, output: 50 },
  "claude-sonnet-5-5": { input: 200, output: 1000 },
} as const satisfies Record<string, { input: number; output: number }>

/** The three models we may call. Each has a price, so every call has a cost. */
export type AnthropicModelId = keyof typeof ANTHROPIC_PRICES

/** The cost of one call in millionths of a dollar (1,000,000 = $1), from the token counts. */
export function costMicroUsd(modelId: AnthropicModelId, usage: TokenUsage): number {
  const price = ANTHROPIC_PRICES[modelId]
  const centsForAMillionCalls = usage.inputTokens * price.input + usage.outputTokens * price.output
  // One cent is 10,000 millionths, and the price is per million: so divide by 100. Round up.
  return Math.ceil(centsForAMillionCalls / 100)
}

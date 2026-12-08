import Anthropic from "@anthropic-ai/sdk"
import { transformJSONSchema } from "@anthropic-ai/sdk/lib/transform-json-schema"
import { ModelAnswer, type AssessmentRequest } from "@zamphora/contracts"
import { z } from "zod"
import type { AssessmentOutcome, LlmProvider, TokenUsage } from "../port.js"
import type { AnthropicModelId } from "./anthropic-cost.js"
import { failureFromError } from "./anthropic-errors.js"
import { SYSTEM_PROMPT, userText } from "./anthropic-prompt.js"

/**
 * The most tokens the model may write. A normal answer is about 150.
 * If the limit is too low, the model stops in the middle of the JSON and the answer is lost.
 */
export const MAX_TOKENS = 1024

/** We wait at most 18 seconds for the model, then return "provider-timeout". */
export const CALL_TIMEOUT_MS = 18_000

/** The JSON shape the model must answer in. ModelAnswer checks the answer again when it arrives. */
const ANSWER_FORMAT: Anthropic.Messages.JSONOutputFormat = {
  type: "json_schema",
  /**
   * Anthropic does not accept some rules, like a minimum length. The SDK moves them into the
   * field's description, so the model still reads them as an instruction.
   */
  schema: transformJSONSchema(z.toJSONSchema(ModelAnswer)),
}

export type AnthropicProviderOptions = {
  apiKey: string
  /** The API reads it from its configuration. */
  modelId: AnthropicModelId
  /** Only tests set this, so no test reaches Anthropic. */
  fetch?: typeof fetch
}

/** The main file of the adapter: the API calls assess(), and it never throws. */
export class AnthropicProvider implements LlmProvider {
  readonly #client: Anthropic
  readonly #modelId: AnthropicModelId

  constructor(options: AnthropicProviderOptions) {
    this.#client = new Anthropic({
      apiKey: options.apiKey,
      timeout: CALL_TIMEOUT_MS,
      // The SDK would try again by itself, and each try is paid. Only the workflow may.
      maxRetries: 0,
      ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
    })
    this.#modelId = options.modelId
  }

  async assess(input: AssessmentRequest): Promise<AssessmentOutcome> {
    let message: Anthropic.Messages.Message
    try {
      message = await this.#client.messages.create({
        model: this.#modelId,
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        output_config: { format: ANSWER_FORMAT },
        // For now one message: the photo, the nickname and the language. A later feature will let
        // the person ask follow-up questions, and then the earlier messages are added here too.
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: Buffer.from(input.photoJpeg).toString("base64"),
                },
              },
              { type: "text", text: userText(input) },
            ],
          },
        ],
      })
    } catch (error) {
      return { ok: false, failure: failureFromError(error), usage: null }
    }

    return outcomeFromMessage(message)
  }
}

function outcomeFromMessage(message: Anthropic.Messages.Message): AssessmentOutcome {
  const usage: TokenUsage = {
    inputTokens: message.usage.input_tokens,
    outputTokens: message.usage.output_tokens,
  }

  // A refusal and a cut-off answer come with HTTP 200, like a good one. So check this first.
  if (message.stop_reason === "refusal") return { ok: false, failure: "provider-refused", usage }
  if (message.stop_reason === "max_tokens") return { ok: false, failure: "answer-truncated", usage }
  if (message.stop_reason !== "end_turn") return { ok: false, failure: "answer-unreadable", usage }

  const answer = ModelAnswer.safeParse(parseJson(answerText(message)))
  if (!answer.success) return { ok: false, failure: "answer-unreadable", usage }

  return { ok: true, answer: answer.data, usage }
}

function answerText(message: Anthropic.Messages.Message): string {
  return message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

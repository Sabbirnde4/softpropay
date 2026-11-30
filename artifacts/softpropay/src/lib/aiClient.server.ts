import type { ResponseCreateParamsNonStreaming } from "openai/resources/responses/responses";

/** Model used for store guide answers and AI posts (OpenAI via Replit AI Integrations; no personal API key). */
export const AI_MODEL = "gpt-6-astra";

export type AiErrorCode = "rate_limited" | "payment_required" | "permission_denied" | "unavailable" | "failed";

export class AiRequestError extends Error {
  constructor(public code: AiErrorCode, public httpStatus: number | undefined, message: string) {
    super(message);
    this.name = "AiRequestError";
  }
}

export type AiJsonResult =
  | { status: "refused" }
  | { status: "incomplete" }
  | { status: "completed"; text: string };

/** Runs a Responses API request with a strict JSON schema and returns the raw output text. */
export async function generateStructuredResponse(params: Omit<ResponseCreateParamsNonStreaming, "model" | "stream">): Promise<AiJsonResult> {
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!baseURL || !apiKey) throw new AiRequestError("unavailable", undefined, "Replit AI Integrations for OpenAI is not provisioned");
  const { default: OpenAI, APIError } = await import("openai");
  const openai = new OpenAI({ apiKey, baseURL });
  try {
    const result = await openai.responses.create({ ...params, model: AI_MODEL, stream: false });
    const content = result.output.flatMap((item) => (item.type === "message" ? item.content : []));
    if (content.some((item) => item.type === "refusal")) return { status: "refused" };
    if (result.status !== "completed") return { status: "incomplete" };
    return { status: "completed", text: content.flatMap((item) => (item.type === "output_text" ? [item.text] : [])).join("") };
  } catch (error) {
    if (error instanceof APIError) {
      const status = error.status;
      const code: AiErrorCode = status === 429 ? "rate_limited" : status === 402 ? "payment_required"
        : status === 401 || status === 403 ? "permission_denied" : "failed";
      throw new AiRequestError(code, status, error.message);
    }
    throw error;
  }
}

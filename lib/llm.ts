// The only file that knows which AI provider is used.

const API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

export class LLMError extends Error {}

/** Asks the model for a JSON answer that follows `schema` (strict mode). */
export async function generateJSON<T>({
  prompt,
  schemaName,
  schema,
}: {
  prompt: string;
  schemaName: string;
  schema: Record<string, unknown>;
}): Promise<T> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new LLMError("AI is not configured: GROQ_API_KEY is missing.");

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      // Reasoning tokens count toward this limit, so keep some headroom
      max_completion_tokens: 3000,
      reasoning_effort: "low",
      response_format: {
        type: "json_schema",
        json_schema: { name: schemaName, strict: true, schema },
      },
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    console.error("Groq API error:", res.status, await res.text());
    if (res.status === 401) throw new LLMError("AI key was rejected. Check GROQ_API_KEY.");
    if (res.status === 429) throw new LLMError("Free AI quota reached. Try again later.");
    throw new LLMError(`AI service error (${res.status}). Try again.`);
  }

  const data = await res.json();
  const content: unknown = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content) {
    throw new LLMError("AI returned an empty answer. Try again.");
  }
  return JSON.parse(content) as T;
}

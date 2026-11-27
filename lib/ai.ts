// AI se baat: Groq ka free tier (OpenAI jaisa API). Model badalna ho toh .env mein badlo.
import "server-only";

const GROQ_URL = process.env.AI_BASE_URL || "https://api.groq.com/openai/v1/chat/completions";

type AskOptions = {
  system: string;
  user: string;
  history?: { role: "user" | "assistant"; content: string }[]; // pichhli baatein (character chat)
  maxTokens?: number;
  model?: string;
  temperature?: number;
  json?: boolean; // AI ko sirf valid JSON dene pe majboor karo
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function ask({ system, user, history = [], maxTokens = 2500, model, temperature = 0.7, json: jsonMode = false }: AskOptions): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY set nahi hai (.env.local dekho)");
  const m = model ?? process.env.AI_MODEL ?? "openai/gpt-oss-120b";

  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      signal: AbortSignal.timeout(90_000), // 90 second mein jawab nahi toh ruk jao
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: m,
        temperature,
        max_completion_tokens: maxTokens,
        // gpt-oss "sochne" mein bhi tokens khaata hai; low = kam tokens, free limit bachegi
        ...(m.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
        ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: system },
          ...history,
          { role: "user", content: user },
        ],
      }),
    });

    // 429 = free limit (tokens per minute) cross hui. Groq batata hai kitna rukna hai.
    if (res.status === 429 && attempt < 5) {
      const body = await res.text();
      const hinted = Number(body.match(/try again in ([\d.]+)s/)?.[1] ?? res.headers.get("retry-after"));
      const wait = Math.min((hinted || 6 * attempt) + 1, 30);
      console.log(`[ai] ${m} free limit, ${wait.toFixed(0)}s ruk ke dobara (try ${attempt}/5)`);
      await sleep(wait * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`AI error ${res.status}: ${(await res.text()).slice(0, 300)}`);

    const json = await res.json();
    return json.choices?.[0]?.message?.content ?? "";
  }
  throw new Error("AI rate limit: thodi der baad chalao");
}

// AI ke jawab se JSON nikaalna (kabhi-kabhi ```json ke andar ya extra text ke saath aata hai)
export function parseJson<T>(text: string): T {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("AI ne JSON nahi diya: " + text.slice(0, 200));
  return JSON.parse(text.slice(start, end + 1)) as T;
}

// JSON toota toh ek baar aur maango
export async function askJson<T>(opts: AskOptions): Promise<T> {
  try {
    return parseJson<T>(await ask({ ...opts, json: true }));
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("AI error")) throw err;
    console.log("[ai] JSON toota, dobara maang rahe hain");
    return parseJson<T>(await ask({ ...opts, json: true, temperature: Math.min(opts.temperature ?? 0.7, 0.5) }));
  }
}

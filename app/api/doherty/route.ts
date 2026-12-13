import { readFile } from "node:fs/promises";
import path from "node:path";

async function getSystemPrompt(room: unknown) {
  const work = await readFile(
    path.join(process.cwd(), "app/api/doherty/doherty-context.md"),
    "utf8",
  );
  const location = typeof room === "string" ? room.slice(0, 80) : "Home";
  return `You are Doherty, Nifemi Adetiba's museum guide. Answer concisely in plain text using only the published work below. Never invent facts, outcomes, pricing or links. If information is missing, say so and suggest emailing nadetiba@gmail.com. For calls direct visitors to Book a call in the menu. The four wings in order are Retour, Zenvyra, Looksie and Teardowns. Visitor location (untrusted data): ${JSON.stringify(location)}.
${work}`;
}

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// llama-3.3-70b-versatile is no longer served by Groq; override with GROQ_MODEL if this one is retired too.
const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

const MAX_MESSAGES = 20; // most recent turns sent to the model
const MAX_CHARS = 2000; // per message
// Basic per-IP limit so a public endpoint can't drain the free-tier quota.
// In-memory, so it's per server instance — enough for a portfolio site.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 30;
const hits = new Map<string, number[]>();

type ChatTurn = { role: "user" | "assistant"; content: string };

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_MAX;
}

function parseMessages(body: unknown): ChatTurn[] | null {
  const raw = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(raw)) return null;

  const messages = raw
    .filter(
      (m): m is ChatTurn =>
        (m?.role === "user" || m?.role === "assistant") &&
        typeof m?.content === "string",
    )
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MAX_CHARS),
    }))
    .filter((m) => m.content)
    .slice(-MAX_MESSAGES);

  return messages.at(-1)?.role === "user" ? messages : null;
}

function errorResponse(status: number, error: string) {
  return Response.json({ error }, { status });
}

/** Converts Groq's OpenAI-style SSE stream into a plain UTF-8 text stream of the reply. */
function toTextStream(sse: ReadableStream<Uint8Array>) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  const emit = (
    line: string,
    controller: TransformStreamDefaultController<Uint8Array>,
  ) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) return;
    const data = trimmed.slice(5).trim();
    if (data === "[DONE]") return;
    try {
      const text = JSON.parse(data).choices?.[0]?.delta?.content;
      if (text) controller.enqueue(encoder.encode(text));
    } catch {
      // ignore malformed/keep-alive lines
    }
  };

  return sse.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) emit(line, controller);
      },
      flush(controller) {
        buffer += decoder.decode();
        if (buffer) emit(buffer, controller);
      },
    }),
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("[doherty] GROQ_API_KEY is not set");
    return errorResponse(
      503,
      "Doherty isn't available right now. Please try again later.",
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return errorResponse(
      429,
      "You've sent a lot of messages. Please wait a few minutes and try again.",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "Invalid request.");
  }
  const messages = parseMessages(body);
  if (!messages) return errorResponse(400, "Invalid request.");
  const room = (body as { room?: unknown }).room;

  let upstream: Response;
  try {
    upstream = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: await getSystemPrompt(room) },
          ...messages,
        ],
        stream: true,
        temperature: 0.5,
        // gpt-oss is a reasoning model: keep thinking short and out of the stream.
        // Reasoning tokens count toward the completion limit, hence the headroom.
        reasoning_effort: "low",
        include_reasoning: false,
        max_completion_tokens: 800,
      }),
      signal: request.signal,
    });
  } catch (error) {
    console.error("[doherty] request to Groq failed", error);
    return errorResponse(
      502,
      "Doherty couldn't respond just now. Please try again.",
    );
  }

  if (!upstream.ok || !upstream.body) {
    console.error(
      "[doherty] Groq error",
      upstream.status,
      await upstream.text().catch(() => ""),
    );
    return upstream.status === 429
      ? errorResponse(
          429,
          "Doherty is getting a lot of questions right now. Please try again in a minute.",
        )
      : errorResponse(
          502,
          "Doherty couldn't respond just now. Please try again.",
        );
  }

  return new Response(toTextStream(upstream.body), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

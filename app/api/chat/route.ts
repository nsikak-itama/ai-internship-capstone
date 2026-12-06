import {
  convertToModelMessages,
  safeValidateUIMessages,
  streamText,
} from "ai";
import { scoreCandidate } from "@/lib/ai/tools/scoreCandidate";
import { model, systemPrompt } from "@/lib/ai/config";
import { chatRateLimit } from "@/lib/ai/rateLimit";

export const maxDuration = 30;

const MAX_BODY_BYTES = 64 * 1024;
const MAX_MESSAGES = 30;
const MAX_TEXT_PART_LENGTH = 4_000;
const MAX_TOTAL_TEXT_LENGTH = 20_000;

export async function POST(req: Request) {

  // Identify the client using the proxy-provided IP address.
  const ip =
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "anonymous";

  // Enforce the per-client request limit.
  let rateLimitResult;

 try {
  rateLimitResult = await chatRateLimit.limit(ip);
 } catch (error) {
  console.error("CHAT RATE LIMIT ERROR:", error);

  return Response.json(
    { error: "Rate limiter unavailable." },
    { status: 503 },
  );
}

const { success, reset } = rateLimitResult;
  if (!success) {
    const retryAfter = Math.max(
      1,
      Math.ceil((reset - Date.now()) / 1000),
    );

    return Response.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
        },
      },
    );
  }

  // Reject requests that declare an oversized body.
  const contentLength = Number(req.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return Response.json(
      { error: "Request body is too large." },
      { status: 413 },
    );
  }

  // Read and enforce the actual body size as well.
  const bodyBytes = await req.arrayBuffer();

  if (bodyBytes.byteLength > MAX_BODY_BYTES) {
    return Response.json(
      { error: "Request body is too large." },
      { status: 413 },
    );
  }

  // Parse JSON safely.
  let body: unknown;

  try {
    body = JSON.parse(new TextDecoder().decode(bodyBytes));
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("messages" in body)
  ) {
    return Response.json(
      { error: "A messages array is required." },
      { status: 400 },
    );
  }

  // Validate the UI message structure with the AI SDK.
  const validation = await safeValidateUIMessages({
    messages: body.messages,
  });

  if (!validation.success) {
    return Response.json(
      { error: "Invalid message format." },
      { status: 400 },
    );
  }

  const messages = validation.data;

  if (messages.length === 0 || messages.length > MAX_MESSAGES) {
    return Response.json(
      { error: `Send between 1 and ${MAX_MESSAGES} messages.` },
      { status: 400 },
    );
  }

  let totalTextLength = 0;

  for (const message of messages) {
    // The server controls the system prompt.
    if (message.role === "system") {
      return Response.json(
        { error: "System messages are not allowed." },
        { status: 400 },
      );
    }

    for (const part of message.parts) {
      // This endpoint currently supports text only.
      if (part.type === "file") {
        return Response.json(
          { error: "File attachments are not supported." },
          { status: 400 },
        );
      }

      // User messages must contain text parts only.
      if (message.role === "user" && part.type !== "text") {
        return Response.json(
          { error: "Only text messages are supported." },
          { status: 400 },
        );
      }

      if (part.type === "text") {
        if (part.text.length > MAX_TEXT_PART_LENGTH) {
          return Response.json(
            { error: "A message exceeds the text length limit." },
            { status: 400 },
          );
        }

        totalTextLength += part.text.length;

        if (totalTextLength > MAX_TOTAL_TEXT_LENGTH) {
          return Response.json(
            { error: "The conversation exceeds the text length limit." },
            { status: 400 },
          );
        }
      }
    }
  }

  const result = streamText({
    model,
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    tools: {
      scoreCandidate,
    },
  });

  return result.toUIMessageStreamResponse();
}

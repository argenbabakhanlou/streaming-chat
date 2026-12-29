import { createUIMessageStreamResponse } from "ai";
import { z } from "zod";
import { streamReply } from "@/lib/ai/chat-service";
import { MAX_MESSAGE_LENGTH, type ChatErrorCode } from "@/lib/chat";

export const maxDuration = 30;

const requestSchema = z.object({
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({
          role: z.literal("user"),
          content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
        }),
        // Our own replies can run longer than a user is allowed to type, so there's no cap here.
        z.object({ role: z.literal("assistant"), content: z.string().min(1) }),
      ]),
    )
    .refine((messages) => messages.at(-1)?.role === "user"),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ error: "invalid_request" satisfies ChatErrorCode }, { status: 400 });
  }

  return createUIMessageStreamResponse({
    stream: streamReply(parsed.data.messages, request.signal),
  });
}

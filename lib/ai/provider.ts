import "server-only";
import { groq } from "@ai-sdk/groq";

// The only file that knows which AI company we use. To switch, install another AI SDK
// provider, change these lines and swap the key. Groq reads GROQ_API_KEY by itself.
export const model = groq("openai/gpt-oss-20b");

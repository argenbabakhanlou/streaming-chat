import { ChatError } from "@/lib/chat";
import { streamChat } from "@/services/chat-client";
import { useChatStore } from "@/store/chat-store";

jest.mock("@/services/chat-client", () => ({ streamChat: jest.fn() }));

const mockStreamChat = jest.mocked(streamChat);
const store = () => useChatStore.getState();
const contents = () => store().messages.map(({ role, content }) => ({ role, content }));

beforeEach(() => {
  mockStreamChat.mockReset();
  useChatStore.setState(useChatStore.getInitialState(), true);
});

describe("chat store", () => {
  it("adds messages in order, each with its own id", () => {
    store().addMessage({ role: "user", content: "First" });
    store().addMessage({ role: "assistant", content: "Second" });

    const [first, second] = store().messages;
    expect(contents()).toEqual([
      { role: "user", content: "First" },
      { role: "assistant", content: "Second" },
    ]);
    expect(first.id).not.toBe(second.id);
  });

  it("builds one assistant message out of streamed chunks", () => {
    store().addMessage({ role: "user", content: "Hi" });
    store().appendChunk("Hel");
    store().appendChunk("lo");

    expect(contents()).toEqual([
      { role: "user", content: "Hi" },
      { role: "assistant", content: "Hello" },
    ]);
    expect(store().status).toBe("streaming");
  });

  it("goes from waiting to streaming to idle as an answer arrives", async () => {
    const statuses: string[] = [];
    mockStreamChat.mockImplementation(async function* () {
      statuses.push(store().status);
      yield "Hello";
      statuses.push(store().status);
    });

    await store().sendMessage("  Hi  ");

    expect(statuses).toEqual(["waiting", "streaming"]);
    expect(store()).toMatchObject({ status: "idle", request: null });
    expect(mockStreamChat.mock.calls[0][0]).toEqual([{ role: "user", content: "Hi" }]);
  });

  it("ignores blank messages, and new ones while an answer is on its way", async () => {
    mockStreamChat.mockImplementation(async function* () {
      yield "Hello";
    });

    await store().sendMessage("   ");
    const first = store().sendMessage("First");
    await store().sendMessage("Second");
    await first;

    expect(mockStreamChat).toHaveBeenCalledTimes(1);
    expect(contents()[0].content).toBe("First");
    expect(store().messages).toHaveLength(2);
  });

  it("keeps what arrived and remembers the reason when an answer fails", async () => {
    mockStreamChat.mockImplementation(async function* () {
      yield "Half an ans";
      throw new ChatError("rate_limited");
    });

    await store().sendMessage("Hi");

    expect(contents().at(-1)?.content).toBe("Half an ans");
    expect(store()).toMatchObject({ status: "error", error: "rate_limited", request: null });
  });
});

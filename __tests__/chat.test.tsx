import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "@/app/page";
import { ChatError } from "@/lib/chat";
import { streamChat } from "@/services/chat-client";
import { useChatStore } from "@/store/chat-store";

jest.mock("@/services/chat-client", () => ({ streamChat: jest.fn() }));

const mockStreamChat = jest.mocked(streamChat);
const button = (name: string) => screen.queryByRole("button", { name });

function answerWith(...chunks: string[]) {
  mockStreamChat.mockImplementation(async function* () {
    yield* chunks;
  });
}

// Sends some text and then waits, so a test can look at the page mid-answer.
function answerSlowly(text: string) {
  let finish = () => {};
  const finished = new Promise<void>((resolve) => (finish = resolve));
  mockStreamChat.mockImplementation(async function* () {
    yield text;
    await finished;
  });
  return () => act(async () => finish());
}

async function ask(question: string) {
  const user = userEvent.setup();
  render(<Home />);
  await user.type(screen.getByLabelText("Your message"), `${question}{Enter}`);
  return user;
}

beforeEach(() => {
  mockStreamChat.mockReset();
  useChatStore.setState(useChatStore.getInitialState(), true);
});

describe("Chat", () => {
  it("offers three examples to start with, and sends the one you pick", async () => {
    answerWith("Here you go");
    render(<Home />);
    const examples = screen.getAllByRole("listitem");

    expect(examples).toHaveLength(3);
    await userEvent.click(button("Explain a termination clause in plain English")!);

    expect(mockStreamChat.mock.calls[0][0][0].content).toContain("thirty (30) days");
    expect(await screen.findByText("Here you go")).toBeInTheDocument();
  });

  it("renders Markdown in answers", async () => {
    answerWith("## Payment\n\n- Pay in **14 days**\n- Use `INV-1`");
    await ask("Hi");

    expect(await screen.findByRole("heading", { name: "Payment" })).toBeInTheDocument();
    expect(screen.getByText("14 days").tagName).toBe("STRONG");
    expect(screen.getByText("INV-1").tagName).toBe("CODE");
    expect(screen.getByText("14 days").closest("li li")).toBeInTheDocument();
  });

  it("removes anything unsafe from answers", async () => {
    answerWith(
      'Safe text\n\n<script>alert(1)</script>\n\n<img src="x" onerror="alert(1)">\n\n[click me](javascript:alert(1)) ![pic](https://example.com/a.png)',
    );
    await ask("Hi");
    await screen.findByText("Safe text");

    expect(document.querySelector("li script, li img")).toBeNull();
    expect(screen.getByText("click me")).not.toHaveAttribute(
      "href",
      expect.stringContaining("javascript"),
    );
  });

  it("shows Stop only while an answer is streaming, then Regenerate", async () => {
    const finish = answerSlowly("Both parties");
    await ask("Hi");

    expect(await screen.findByText("Both parties")).toBeInTheDocument();
    expect(button("Stop")).toBeInTheDocument();
    expect(button("Regenerate")).not.toBeInTheDocument();

    await finish();

    expect(button("Stop")).not.toBeInTheDocument();
    expect(button("Regenerate")).toBeInTheDocument();
  });

  it("stops on Esc and keeps the text so far", async () => {
    answerSlowly("Both parties");
    const user = await ask("Hi");
    await screen.findByText("Both parties");

    await user.keyboard("{Escape}");

    expect(button("Stop")).not.toBeInTheDocument();
    expect(screen.getByText("Both parties")).toBeInTheDocument();
  });

  it("replaces a failed answer on Retry without asking the question twice", async () => {
    mockStreamChat.mockImplementationOnce(async function* () {
      yield "Half an ans";
      throw new ChatError("unavailable");
    });
    const user = await ask("Hi");

    expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong");
    answerWith("The full answer");
    await user.click(button("Retry")!);

    expect(await screen.findByText("The full answer")).toBeInTheDocument();
    expect(screen.queryByText("Half an ans")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getAllByText("Hi")).toHaveLength(1);
  });

  it("explains when the demo has hit its free limit", async () => {
    mockStreamChat.mockImplementation(async function* () {
      yield* [];
      throw new ChatError("rate_limited");
    });
    await ask("Hi");

    expect(await screen.findByRole("alert")).toHaveTextContent("free limit");
  });
});

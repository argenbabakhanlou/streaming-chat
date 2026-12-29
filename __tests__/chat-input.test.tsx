import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatInput } from "@/components/chat-input";

function setup(isBusy = false) {
  const onSend = jest.fn();
  const onStop = jest.fn();
  render(<ChatInput onSend={onSend} onStop={onStop} isBusy={isBusy} />);
  return {
    onSend,
    onStop,
    user: userEvent.setup(),
    input: screen.getByLabelText("Your message"),
    button: screen.getByRole("button"),
  };
}

describe("ChatInput", () => {
  it("sends on Enter and clears the box", async () => {
    const { user, input, onSend } = setup();

    await user.type(input, "Explain this clause{Enter}");

    expect(onSend).toHaveBeenCalledWith("Explain this clause");
    expect(input).toHaveValue("");
  });

  it("adds a new line on Shift+Enter instead of sending", async () => {
    const { user, input, onSend } = setup();

    await user.type(input, "Line one{Shift>}{Enter}{/Shift}Line two");

    expect(input).toHaveValue("Line one\nLine two");
    expect(onSend).not.toHaveBeenCalled();
  });

  it("won't send a blank message", async () => {
    const { user, input, button, onSend } = setup();

    await user.type(input, "   {Enter}");

    expect(button).toBeDisabled();
    expect(onSend).not.toHaveBeenCalled();
  });

  it("blocks sending while busy, but keeps the draft and the focus", async () => {
    const { user, input, onSend } = setup(true);

    await user.type(input, "My next question{Enter}");

    expect(onSend).not.toHaveBeenCalled();
    expect(input).toHaveValue("My next question");
    expect(input).toHaveFocus();
  });

  it("swaps Send for Stop while busy, and puts the focus back in the box", async () => {
    const { user, input, button, onStop } = setup(true);

    expect(button).toHaveAccessibleName("Stop");
    await user.click(button);

    expect(onStop).toHaveBeenCalledTimes(1);
    expect(input).toHaveFocus();
  });
});

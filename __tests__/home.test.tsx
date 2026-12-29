import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

jest.mock("@/services/chat-client", () => ({ streamChat: jest.fn() }));

describe("Home page", () => {
  it("shows the app name as the main heading", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "Streaming Chat" })).toBeInTheDocument();
  });
});

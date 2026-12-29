# streaming-chat

[![CI](https://github.com/argenbabakhanlou/streaming-chat/actions/workflows/ci.yml/badge.svg)](https://github.com/argenbabakhanlou/streaming-chat/actions/workflows/ci.yml)

A chat assistant that drafts simple contract clauses and explains existing ones in plain English. Ask it for a confidentiality clause for a freelance contract, or paste in a termination clause and find out what it means.

**[Try the live demo](https://streaming-chat-app-six.vercel.app/)**

It's a portfolio demo. What it writes is general information, not legal advice.

<img src="docs/desktop.png" alt="The app on a desktop, showing a drafted confidentiality clause with a short explanation below it" width="620"> <img src="docs/phone.png" alt="The app on a phone in dark mode, showing a drafted late payment clause" width="220">

## Features

- Answers appear as they're written, and you can stop one partway through or ask for another
- Markdown answers, with raw HTML, unsafe links and images blocked
- Follows the answer as it grows, unless you've scrolled up to read something
- Works with just a keyboard: Enter to send, Shift+Enter for a new line, Esc to stop
- Clear error messages with a retry, including one for when the free AI limit runs out
- Three example prompts to get you started
- Phone, tablet and desktop layouts, in light and dark

## Stack

- Next.js 16 (App Router), React 19 and TypeScript in strict mode
- Tailwind CSS
- Vercel AI SDK, with Groq running OpenAI's open `gpt-oss-20b` model
- Zustand
- Jest and React Testing Library
- GitHub Actions for lint, type checks and tests on every push and pull request

## Running it locally

You'll need Node 22 or newer and a free [Groq API key](https://console.groq.com/keys).

```bash
git clone https://github.com/argenbabakhanlou/streaming-chat.git
cd streaming-chat
npm install
cp .env.example .env.local
```

Paste your key into `.env.local`, then start the app:

```bash
npm run dev
```

It runs at [localhost:3000](http://localhost:3000).

## Tests

```bash
npm test
```

The AI and the network are mocked, so the tests don't need a key or use up your allowance. `npm run lint` and `npm run typecheck` run the other checks that CI does.

## Design decisions

### Keeping the AI provider in one place

```text
components -> store -> chat client -> /api/chat -> AI service -> Groq
```

Components only talk to the store. The [chat client](services/chat-client.ts) calls our own API and has no idea which AI is behind it. Everything about Groq is in [`lib/ai/provider.ts`](lib/ai/provider.ts), and a lint rule stops provider packages being imported anywhere else. Moving to another provider means installing its AI SDK package, editing that file and swapping the key.

### Streaming

The route sends the AI SDK's event stream rather than plain text. With plain text, an answer that fails halfway looks the same as one that finished. The event stream has separate events for text, errors and the end of an answer, so the app can tell when it's been cut off and offer a retry.

Pressing Stop cancels the request in the browser, and the route passes that on to Groq. Any text that still arrives afterwards is ignored.

### Why Zustand

The AI SDK has a `useChat` hook that would have covered a lot of this. It keeps its own copy of the messages though, and I wanted the conversation, its status and the current request in one store that I could test without rendering anything. Doing it this way meant writing the stream reading and the stop logic myself.

### Avoiding layout shift

The text box sits outside the scrolling area, so it never moves while an answer comes in. A new answer starts with a few lines of space already held open, and the row for the Regenerate button is always there, even when it's empty. Measured in Chromium at three screen sizes, layout shift while streaming was 0.

Scrolling up, even slightly, stops the page following the answer. A "New messages" button takes you back down.

### Accessibility

- A live region announces when an answer starts, finishes or is stopped. It doesn't read out each word as it arrives, because that would be constant noise.
- The text box stays usable during an answer, and only sending is blocked. Disabling it would lose keyboard focus and close the keyboard on phones.
- When a button disappears after you press it, focus moves somewhere useful instead of getting lost.
- An axe scan found no problems on any screen, contrast included. That doesn't replace testing with a real screen reader, which I haven't done yet.

### Limits

Groq's free plan allows a set number of requests a day, shared by everyone using the demo. Message, history and answer lengths are capped to make it last. Conversations aren't saved, so refreshing the page starts a new one.

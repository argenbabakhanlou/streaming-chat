import ReactMarkdown, { type Components } from "react-markdown";

const components: Components = {
  // The page already has its own h1.
  h1: "h2",
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
};

// react-markdown shows raw HTML as plain text and strips unsafe links, so an answer can't run
// scripts. Images are blocked too, since just loading one tells another site someone is here.
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose max-w-none prose-neutral dark:prose-invert">
      <ReactMarkdown components={components} disallowedElements={["img"]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

import ReactMarkdown, { type Components } from "react-markdown";

const components: Components = {
  // The page already has its own h1, and the AI starts at whatever level it fancies. Evening them
  // out means people who jump between headings with a screen reader don't find gaps.
  h1: "h2",
  h3: "h2",
  h4: "h3",
  h5: "h3",
  h6: "h3",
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
    <div className="prose max-w-none *:first:mt-0 prose-headings:mt-5 prose-headings:mb-2 prose-headings:text-lg prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-border prose-pre:whitespace-pre-wrap">
      <ReactMarkdown components={components} disallowedElements={["img"]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

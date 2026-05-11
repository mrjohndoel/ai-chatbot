import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "~/lib/utils";

const components: Components = {
  code({ className, children, ...props }) {
    const isInline = !className?.startsWith("language-");
    if (isInline) {
      return (
        <code
          className="rounded bg-neutral-200 px-1 py-0.5 text-[0.85em] font-mono dark:bg-neutral-800"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <code className={cn("font-mono text-sm", className)} {...props}>
        {children}
      </code>
    );
  },
  pre({ children, ...props }) {
    return (
      <pre
        className="my-3 overflow-x-auto rounded-md bg-neutral-900 p-4 text-sm text-neutral-100 dark:bg-neutral-800"
        {...props}
      >
        {children}
      </pre>
    );
  },
  a({ className, children, ...props }) {
    return (
      <a
        className={cn(
          "text-blue-600 underline-offset-2 hover:underline dark:text-blue-400",
          className,
        )}
        target="_blank"
        rel="noreferrer"
        {...props}
      >
        {children}
      </a>
    );
  },
};

export function Markdown({ content }: { content: string }) {
  return (
    <div className="prose prose-neutral max-w-none break-words dark:prose-invert prose-p:my-2 prose-headings:mt-4 prose-headings:mb-2 prose-pre:bg-transparent prose-pre:p-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

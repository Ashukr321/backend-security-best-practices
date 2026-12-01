import rehypeShikiFromHighlighter from "@shikijs/rehype/core";
import Link from "next/link";
import { MarkdownAsync } from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { createHighlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { CodeBlock } from "./code-block";

// Highlighting runs at build time; no highlighter ships to the browser.
let highlighter: ReturnType<typeof createHighlighter> | undefined;
const getHighlighter = () =>
    (highlighter ??= createHighlighter({
        themes: ["github-light", "github-dark"],
        langs: [
            "js",
            "ts",
            "jsx",
            "tsx",
            "json",
            "bash",
            "yaml",
            "dockerfile",
            "sql",
            "html",
            "css",
            "diff",
        ],
        engine: createJavaScriptRegexEngine(),
    }));

/** react-markdown passes its AST `node` to components; keep it off the DOM. */
function dom<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
    const rest = { ...props };
    delete rest.node;
    return rest;
}

// Notes are our own repo content, rendered at build time, so raw HTML is allowed.
export async function Markdown({ source }: { source: string }) {
    return (
        <MarkdownAsync
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[
                rehypeRaw,
                [
                    rehypeShikiFromHighlighter,
                    await getHighlighter(),
                    {
                        themes: { light: "github-light", dark: "github-dark" },
                        defaultColor: "light",
                        defaultLanguage: "text",
                        fallbackLanguage: "text",
                    },
                ],
            ]}
            components={{
                a: (props) => {
                    const { href = "", children, ...rest } = dom(props);
                    if (href.startsWith("/docs/") || href === "/") {
                        return (
                            <Link href={href} {...rest}>
                                {children}
                            </Link>
                        );
                    }
                    const external = /^https?:/.test(href)
                        ? { target: "_blank", rel: "noreferrer" }
                        : {};
                    return (
                        <a href={href} {...external} {...rest}>
                            {children}
                        </a>
                    );
                },
                pre: (props) => <CodeBlock {...dom(props)} />,
                table: (props) => (
                    <div className="overflow-x-auto">
                        <table {...dom(props)} />
                    </div>
                ),
                img: (props) => {
                    const { alt = "", ...rest } = dom(props);
                    // eslint-disable-next-line @next/next/no-img-element -- repo images of unknown size
                    return <img alt={alt} loading="lazy" {...rest} />;
                },
            }}
        >
            {source}
        </MarkdownAsync>
    );
}

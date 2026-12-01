import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { assetUrl, docUrl, getContent, getDoc, titleize } from "@/lib/content";
import { siteName } from "@/lib/site";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return getContent().docs.map((d) => ({ slug: d.slug.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const doc = getDoc((await params).slug.join("/"));
    if (!doc) return {};
    const title = `${doc.title} — ${doc.categoryTitle}`;
    const description = doc.description || undefined;
    return {
        title,
        description,
        alternates: { canonical: docUrl(doc) },
        openGraph: { type: "article", title, description, url: docUrl(doc) },
    };
}

const fileLabel = (rel: string) =>
    titleize(
        rel
            .split("/")
            .pop()!
            .replace(/\.[^.]+$/, ""),
    );

export default async function DocPage({ params }: Props) {
    const doc = getDoc((await params).slug.join("/"));
    if (!doc) notFound();

    const { docs, categories } = getContent();
    const index = docs.indexOf(doc);
    const prev = docs[index - 1];
    const next = docs[index + 1];
    const category = categories.find((c) => c.slug === doc.categorySlug)!;
    const empty = !doc.body && !doc.images.length && !doc.visualizations.length;

    return (
        <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            <nav
                aria-label="Breadcrumb"
                className="text-muted mb-4 flex flex-wrap items-center gap-1 text-sm"
            >
                <Link href="/" className="hover:text-foreground">
                    {siteName}
                </Link>
                <ChevronRight className="size-3.5" />
                <Link
                    href={docUrl(category.docs[0])}
                    className="hover:text-foreground"
                >
                    {category.title}
                </Link>
                {doc.group && (
                    <>
                        <ChevronRight className="size-3.5" />
                        <span>{doc.group}</span>
                    </>
                )}
                <ChevronRight className="size-3.5" />
                <span className="text-foreground">{doc.title}</span>
            </nav>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {doc.title}
            </h1>

            <div className="prose prose-neutral dark:prose-invert prose-headings:scroll-mt-20 prose-a:text-accent prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-border prose-img:rounded-lg mt-6 max-w-none break-words">
                {doc.body && <Markdown source={doc.body} />}
                {empty && (
                    <p className="text-muted">
                        This topic is still being written.
                    </p>
                )}

                {doc.images.map((img) => (
                    <figure key={img}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- repo images of unknown size */}
                        <img
                            src={assetUrl(img)}
                            alt={fileLabel(img)}
                            loading="lazy"
                        />
                        <figcaption>{fileLabel(img)}</figcaption>
                    </figure>
                ))}

                {doc.visualizations.map((html) => (
                    <figure key={html} className="not-prose my-8">
                        <iframe
                            src={assetUrl(html)}
                            title={fileLabel(html)}
                            sandbox="allow-scripts"
                            loading="lazy"
                            className="h-[32rem] w-full rounded-lg border bg-white"
                        />
                        <figcaption className="text-muted mt-2 flex items-center justify-between text-sm">
                            {fileLabel(html)}
                            <a
                                href={assetUrl(html)}
                                target="_blank"
                                rel="noreferrer"
                                className="text-accent inline-flex items-center gap-1 hover:underline"
                            >
                                Open full screen{" "}
                                <Maximize2 className="size-3.5" />
                            </a>
                        </figcaption>
                    </figure>
                ))}
            </div>

            <nav
                aria-label="Previous and next topics"
                className="mt-12 grid gap-4 border-t pt-6 sm:grid-cols-2"
            >
                {prev ? (
                    <Link
                        href={docUrl(prev)}
                        className="group bg-card hover:border-accent rounded-xl border p-4 transition-colors"
                    >
                        <span className="text-muted flex items-center gap-1 text-xs">
                            <ChevronLeft className="size-3.5" /> Previous
                        </span>
                        <span className="group-hover:text-accent mt-1 block font-medium">
                            {prev.title}
                        </span>
                    </Link>
                ) : (
                    <span />
                )}
                {next && (
                    <Link
                        href={docUrl(next)}
                        className="group bg-card hover:border-accent rounded-xl border p-4 text-right transition-colors"
                    >
                        <span className="text-muted flex items-center justify-end gap-1 text-xs">
                            Next <ChevronRight className="size-3.5" />
                        </span>
                        <span className="group-hover:text-accent mt-1 block font-medium">
                            {next.title}
                        </span>
                    </Link>
                )}
            </nav>
        </article>
    );
}

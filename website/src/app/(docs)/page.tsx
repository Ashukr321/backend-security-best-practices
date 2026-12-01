import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { docUrl, getContent } from "@/lib/content";
import { siteDescription, siteName } from "@/lib/site";

export default function Home() {
    const { categories, docs } = getContent();

    return (
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <span className="bg-card inline-block rounded-full border px-3 py-1 text-xs font-medium">
                {docs.length} topics · {categories.length} categories
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                {siteName}
            </h1>
            <p className="text-muted mt-4 max-w-2xl text-lg">
                {siteDescription}
            </p>
            {docs[0] && (
                <Link
                    href={docUrl(docs[0])}
                    className="bg-foreground text-background mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
                >
                    Start reading <ArrowRight className="size-4" />
                </Link>
            )}

            <hr className="my-10" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {categories.map((cat) => (
                    <section
                        key={cat.slug}
                        className="bg-card rounded-xl border p-5"
                    >
                        <h2 className="font-semibold">
                            <Link
                                href={docUrl(cat.docs[0])}
                                className="hover:text-accent"
                            >
                                {cat.title}
                            </Link>
                        </h2>
                        {cat.docs.length === 1 ? (
                            <p className="text-muted mt-2 line-clamp-3 text-sm">
                                {cat.docs[0].description}
                            </p>
                        ) : (
                            <ul className="mt-3 space-y-1.5 text-sm">
                                {cat.docs.map((doc) => (
                                    <li key={doc.slug}>
                                        <Link
                                            href={docUrl(doc)}
                                            className="text-muted hover:text-foreground transition-colors"
                                        >
                                            {doc.title}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
            </div>
        </div>
    );
}

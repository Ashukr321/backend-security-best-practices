import Link from "next/link";

export default function NotFound() {
    return (
        <main className="flex min-h-dvh items-center justify-center px-4">
            <div className="bg-card w-full max-w-md rounded-2xl border p-8 text-center">
                <p className="text-accent text-sm font-semibold tracking-[0.2em] uppercase">
                    404
                </p>
                <h1 className="mt-3 text-2xl font-bold">Page not found</h1>
                <p className="text-muted mt-2 text-sm">
                    This topic doesn&apos;t exist or has moved.
                </p>
                <Link
                    href="/"
                    className="bg-foreground text-background mt-6 inline-flex rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                >
                    Back to all topics
                </Link>
            </div>
        </main>
    );
}

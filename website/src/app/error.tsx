"use client";

import Link from "next/link";

export default function ErrorPage({
    reset,
}: {
    error: Error;
    reset: () => void;
}) {
    return (
        <main className="flex min-h-dvh items-center justify-center px-4">
            <div className="bg-card w-full max-w-md rounded-2xl border p-8 text-center">
                <p className="text-sm font-semibold tracking-[0.2em] text-red-500 uppercase">
                    Error
                </p>
                <h1 className="mt-3 text-2xl font-bold">
                    Something went wrong
                </h1>
                <p className="text-muted mt-2 text-sm">
                    Try again, or go back to the home page.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={reset}
                        className="bg-foreground text-background rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                    >
                        Try again
                    </button>
                    <Link
                        href="/"
                        className="hover:bg-hover rounded-lg border px-4 py-2 text-sm font-medium"
                    >
                        Go home
                    </Link>
                </div>
            </div>
        </main>
    );
}

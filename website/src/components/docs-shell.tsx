"use client";

import { PanelLeft, Search, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { NavCategory } from "@/lib/content";
import { SearchDialog } from "./search-dialog";
import { Sidebar } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

const noSubscribe = () => () => {};
const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

export function DocsShell({
    nav,
    siteName,
    children,
}: {
    nav: NavCategory[];
    siteName: string;
    children: React.ReactNode;
}) {
    const [desktopOpen, setDesktopOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const modKey = useSyncExternalStore(
        noSubscribe,
        () => (/Mac|iPhone|iPad|iPod/.test(navigator.platform) ? "⌘" : "Ctrl"),
        () => "Ctrl",
    );

    const toggleSidebar = useCallback(() => {
        if (isDesktop()) setDesktopOpen((o) => !o);
        else setMobileOpen((o) => !o);
    }, []);
    const closeMobile = useCallback(() => setMobileOpen(false), []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const t = e.target as HTMLElement | null;
            const typing =
                !!t &&
                (t.isContentEditable ||
                    /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
            const mod = e.ctrlKey || e.metaKey;

            if (mod && e.code === "KeyK") {
                e.preventDefault();
                setSearchOpen((o) => !o);
            } else if (mod && e.code === "KeyB") {
                e.preventDefault();
                toggleSidebar();
            } else if (e.key === "Escape") {
                setMobileOpen(false);
            } else if (!typing && !mod && !e.altKey && e.code === "Slash") {
                e.preventDefault();
                if (e.shiftKey) toggleSidebar();
                else setSearchOpen(true);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [toggleSidebar]);

    return (
        <div className="flex min-h-dvh">
            <div
                aria-hidden
                onClick={closeMobile}
                className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-300 lg:hidden ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
            />
            <aside
                id="sidebar"
                className={`bg-sidebar fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] overflow-hidden border-r transition-[translate,width,visibility] duration-300 ease-out lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:max-w-none lg:translate-x-0 ${mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"} ${desktopOpen ? "lg:visible lg:w-64" : "lg:invisible lg:w-0 lg:border-r-0"}`}
            >
                <div className="flex h-full w-72 max-w-full flex-col lg:w-64">
                    <div className="flex h-14 shrink-0 items-center justify-between border-b px-3">
                        <Link
                            href="/"
                            onClick={closeMobile}
                            className="flex items-center gap-2 font-semibold"
                        >
                            <ShieldCheck className="text-accent size-5" />
                            <span className="truncate">{siteName}</span>
                        </Link>
                        <button
                            type="button"
                            onClick={closeMobile}
                            aria-label="Close sidebar"
                            className="text-muted hover:bg-hover hover:text-foreground rounded-md p-2 lg:hidden"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                    <Sidebar nav={nav} onNavigate={closeMobile} />
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="bg-background/80 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-4 backdrop-blur">
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        aria-label="Toggle sidebar"
                        aria-controls="sidebar"
                        title={`Toggle sidebar (${modKey} B)`}
                        className="text-muted hover:bg-hover hover:text-foreground rounded-md p-2 transition-colors"
                    >
                        <PanelLeft className="size-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setSearchOpen(true)}
                        className="bg-card text-muted hover:text-foreground flex w-full max-w-xs items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors"
                    >
                        <Search className="size-4 shrink-0" />
                        <span className="flex-1 text-left">Search topics…</span>
                        <kbd className="bg-background hidden rounded border px-1.5 font-mono text-[11px] sm:inline">
                            {modKey} K
                        </kbd>
                    </button>
                    <div className="ml-auto">
                        <ThemeToggle />
                    </div>
                </header>
                <main className="flex-1">{children}</main>
            </div>

            <SearchDialog
                nav={nav}
                open={searchOpen}
                onOpenChange={setSearchOpen}
            />
        </div>
    );
}

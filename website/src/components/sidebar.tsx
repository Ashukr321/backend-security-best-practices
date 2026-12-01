"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavCategory } from "@/lib/content";

export function Sidebar({
    nav,
    onNavigate,
}: {
    nav: NavCategory[];
    onNavigate: () => void;
}) {
    const pathname = usePathname();
    return (
        <nav
            aria-label="Topics"
            className="flex-1 overflow-y-auto pb-6 text-sm"
        >
            {nav.map((cat) => (
                <SidebarCategory
                    key={cat.slug}
                    category={cat}
                    pathname={pathname}
                    onNavigate={onNavigate}
                />
            ))}
        </nav>
    );
}

function SidebarCategory({
    category,
    pathname,
    onNavigate,
}: {
    category: NavCategory;
    pathname: string;
    onNavigate: () => void;
}) {
    const isActive = category.items.some((i) => i.href === pathname);
    const [toggled, setToggled] = useState<boolean | null>(null);
    const open = toggled ?? isActive;

    return (
        <div className="border-b">
            <button
                type="button"
                onClick={() => setToggled(!open)}
                aria-expanded={open}
                className="hover:bg-hover flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left font-semibold transition-colors"
            >
                {category.title}
                <ChevronRight
                    className={`text-muted size-4 shrink-0 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
                />
            </button>
            <div
                inert={!open}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
                <ul className="overflow-hidden">
                    {category.items.map((item, i) => {
                        const active = item.href === pathname;
                        const showGroup =
                            item.group &&
                            item.group !== category.items[i - 1]?.group;
                        return (
                            <li key={item.href}>
                                {showGroup && (
                                    <p className="text-muted px-6 pt-3 pb-1 text-[11px] font-semibold tracking-wider uppercase">
                                        {item.group}
                                    </p>
                                )}
                                <Link
                                    href={item.href}
                                    onClick={onNavigate}
                                    aria-current={active ? "page" : undefined}
                                    className={`mx-2 mb-0.5 block rounded-md px-4 py-1.5 transition-colors ${active ? "bg-active text-foreground font-medium" : "text-muted hover:bg-hover hover:text-foreground"}`}
                                >
                                    {item.title}
                                </Link>
                            </li>
                        );
                    })}
                    <li aria-hidden className="h-2" />
                </ul>
            </div>
        </div>
    );
}

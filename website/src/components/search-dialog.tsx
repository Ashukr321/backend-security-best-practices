"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import type { NavCategory } from "@/lib/content";

// Every typed word must appear; cmdk's default fuzzy match lets "cors" hit "Overview".
function everyWord(value: string, search: string, keywords: string[] = []) {
    const haystack = [value, ...keywords].join(" ").toLowerCase();
    return search
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .every((w) => haystack.includes(w))
        ? 1
        : 0;
}

export function SearchDialog({
    nav,
    open,
    onOpenChange,
}: {
    nav: NavCategory[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const router = useRouter();

    return (
        <Command.Dialog
            open={open}
            onOpenChange={onOpenChange}
            label="Search topics"
            filter={everyWord}
            overlayClassName="fixed inset-0 z-50 bg-black/60"
            contentClassName="fixed left-1/2 top-[12vh] z-50 w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border bg-card text-foreground shadow-2xl"
        >
            <Command.Input
                placeholder="Search topics…"
                className="placeholder:text-muted w-full border-b bg-transparent px-4 py-3 text-sm outline-none"
            />
            <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                <Command.Empty className="text-muted px-3 py-6 text-center text-sm">
                    No topics found.
                </Command.Empty>
                {nav.map((cat) => (
                    <Command.Group
                        key={cat.slug}
                        heading={cat.title}
                        className="[&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:uppercase"
                    >
                        {cat.items.map((item) => (
                            <Command.Item
                                key={item.href}
                                value={item.href}
                                keywords={[
                                    item.title,
                                    item.group ?? "",
                                    cat.title,
                                ]}
                                onSelect={() => {
                                    onOpenChange(false);
                                    router.push(item.href);
                                }}
                                className="data-[selected=true]:bg-active flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-sm"
                            >
                                <span>{item.title}</span>
                                {item.group && (
                                    <span className="text-muted shrink-0 text-xs">
                                        {item.group}
                                    </span>
                                )}
                            </Command.Item>
                        ))}
                    </Command.Group>
                ))}
            </Command.List>
        </Command.Dialog>
    );
}

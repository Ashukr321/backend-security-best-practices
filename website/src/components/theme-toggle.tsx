"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
    });
    return () => observer.disconnect();
}

export function ThemeToggle() {
    const dark = useSyncExternalStore(
        subscribe,
        () => document.documentElement.classList.contains("dark"),
        () => true,
    );

    const toggle = () => {
        document.documentElement.classList.toggle("dark", !dark);
        try {
            localStorage.setItem("theme", dark ? "light" : "dark");
        } catch {}
    };

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="text-muted hover:bg-hover hover:text-foreground rounded-md p-2 transition-colors"
        >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
    );
}

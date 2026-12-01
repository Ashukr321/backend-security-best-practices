import { DocsShell } from "@/components/docs-shell";
import { getNav } from "@/lib/content";
import { siteName } from "@/lib/site";

export default function DocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <DocsShell nav={getNav()} siteName={siteName}>
            {children}
        </DocsShell>
    );
}

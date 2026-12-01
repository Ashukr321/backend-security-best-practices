import { getContent, readAsset } from "@/lib/content";

// Serves the repo's images and HTML visualizations. Only files listed below are
// prerendered; any other path (website/, ../, .git) is a 404.
export const dynamic = "force-static";
export const dynamicParams = false;

const TYPES: Record<string, string> = {
    svg: "image/svg+xml",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    html: "text/html; charset=utf-8",
};

export function generateStaticParams() {
    return getContent().assets.map((rel) => ({ path: rel.split("/") }));
}

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ path: string[] }> },
) {
    const joined = (await params).path.join("/");
    let decoded = joined;
    try {
        decoded = decodeURIComponent(joined);
    } catch {}
    const { assets } = getContent();
    const rel = [joined, decoded].find((p) => assets.includes(p));
    if (!rel) return new Response("Not found", { status: 404 });

    const type = TYPES[rel.split(".").pop()!.toLowerCase()];
    return new Response(new Uint8Array(readAsset(rel)), {
        headers: {
            "Content-Type": type,
            "Cache-Control": "public, max-age=3600",
        },
    });
}

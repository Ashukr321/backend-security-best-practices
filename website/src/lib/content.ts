import fs from "node:fs";
import path from "node:path";

// Reads the markdown notes from the repo root at build time. Every page is
// prerendered, so `/*turbopackIgnore: true*/` keeps Turbopack from tracing the repo.

export type Doc = {
    slug: string;
    title: string;
    description: string;
    body: string;
    categorySlug: string;
    categoryTitle: string;
    group?: string;
    /** Repo-relative `.md` path; undefined for an image-only folder page. */
    file?: string;
    /** Repo-relative folder the doc lives in ("" for the repo root). */
    dir: string;
    /** Repo-relative images placed on this page that its body doesn't link. */
    images: string[];
    /** Repo-relative `.html` visualizations embedded on this page. */
    visualizations: string[];
};

export type Category = { slug: string; title: string; docs: Doc[] };
export type Content = { categories: Category[]; docs: Doc[]; assets: string[] };

export type NavItem = { title: string; href: string; group?: string };
export type NavCategory = { slug: string; title: string; items: NavItem[] };

const SKIP = new Set(["website", "node_modules", ".git", ".claude"]);
const IMAGE_EXT = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif"]);

/** Repo-relative images unrelated to any note. Ask the repo owner before adding one. */
export const IGNORED_IMAGES: string[] = [];

const ACRONYMS = new Set(
    "API APIS XSS CSRF SSRF CSP CORS JWT SQL HTML CSS JS HTTP HTTPS URL URLS DNS TLS SSL OWASP IDOR MFA TOTP PWA SDLC SAST DAST JSON CI SSO OAUTH RBAC IAM WAF DOS DDOS PII GDPR AES RSA SVG REST DB AWS GCP SSH".split(
        " ",
    ),
);
const SMALL_WORDS = new Set(
    "a an and as at by for in of on or the to vs with".split(" "),
);
const NUMBER_PREFIX = /^\d+[-_.\s]+/;

const ext = (name: string) => path.extname(name).toLowerCase();
const isReadme = (file: string) =>
    /^readme\.md$/i.test(path.posix.basename(file));
const isImage = (file: string) => IMAGE_EXT.has(ext(file));
const isAsset = (file: string) => isImage(file) || ext(file) === ".html";
const parentDir = (dir: string) => {
    const p = path.posix.dirname(dir);
    return p === "." ? "" : p;
};
const words = (name: string) =>
    name
        .replace(NUMBER_PREFIX, "")
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);

export function contentRoot(): string {
    return process.env.CONTENT_DIR
        ? path.resolve(/*turbopackIgnore: true*/ process.env.CONTENT_DIR)
        : path.join(/*turbopackIgnore: true*/ process.cwd(), "..");
}

function listDir(root: string, rel: string) {
    return fs
        .readdirSync(
            /*turbopackIgnore: true*/ path.join(
                /*turbopackIgnore: true*/ root,
                rel,
            ),
            {
                withFileTypes: true,
            },
        )
        .filter((e) => !e.name.startsWith(".") && !SKIP.has(e.name))
        .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
}

function readText(root: string, rel: string): string {
    return fs.readFileSync(
        /*turbopackIgnore: true*/ path.join(
            /*turbopackIgnore: true*/ root,
            rel,
        ),
        "utf8",
    );
}

export function readAsset(rel: string): Buffer {
    return fs.readFileSync(
        /*turbopackIgnore: true*/ path.join(
            /*turbopackIgnore: true*/ contentRoot(),
            rel,
        ),
    );
}

export function titleize(name: string): string {
    return name
        .replace(/\.md$/i, "")
        .replace(NUMBER_PREFIX, "")
        .split(/[-_\s]+/)
        .filter(Boolean)
        .map((w, i) => {
            const lower = w.toLowerCase();
            if (ACRONYMS.has(lower.toUpperCase())) return lower.toUpperCase();
            if (i > 0 && SMALL_WORDS.has(lower)) return lower;
            return lower[0].toUpperCase() + lower.slice(1);
        })
        .join(" ");
}

const slugify = (name: string) =>
    name
        .replace(/\.md$/i, "")
        .replace(NUMBER_PREFIX, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "doc";

const fixAcronyms = (s: string) =>
    s.replace(/\b[a-z]+\b/gi, (w) =>
        ACRONYMS.has(w.toUpperCase()) ? w.toUpperCase() : w,
    );

const cleanHeading = (h: string) =>
    fixAcronyms(
        h
            .replace(/^\d+\s*[—–\-.:)]\s*/, "")
            .replace(/[*_`]/g, "")
            .trim(),
    );

/** Splits markdown into [text, code, text, code, …] so rewrites skip fenced code. */
const FENCE = /(^[ \t]*(?:```|~~~)[\s\S]*?^[ \t]*(?:```|~~~)[^\n]*$)/m;

function parseMarkdown(raw: string): { h1?: string; body: string } {
    const lines = raw.replace(/^﻿/, "").replace(/\r\n/g, "\n").split("\n");
    let inFence = false;
    for (let i = 0; i < lines.length; i++) {
        if (/^\s*(```|~~~)/.test(lines[i])) inFence = !inFence;
        if (inFence) continue;
        const m = /^#\s+(.+?)\s*#*\s*$/.exec(lines[i]);
        if (!m) continue;
        const h1 = cleanHeading(m[1]);
        if (h1.length > 60) break;
        return {
            h1,
            body: [...lines.slice(0, i), ...lines.slice(i + 1)]
                .join("\n")
                .trim(),
        };
    }
    return { body: lines.join("\n").trim() };
}

const STRUCTURAL = /^\s*(#|\||[-*+]\s|>|<|!\[|\d+\.\s|```|~~~|---|___|\*\*\*)/;

export function describeText(body: string): string {
    let inFence = false;
    let para: string[] = [];
    for (const line of [...body.split("\n"), ""]) {
        if (/^\s*(```|~~~)/.test(line)) {
            inFence = !inFence;
            continue;
        }
        if (inFence) continue;
        if (line.trim()) {
            if (!para.length && STRUCTURAL.test(line)) continue;
            para.push(line.trim());
            continue;
        }
        if (!para.length) continue;
        const text = para
            .join(" ")
            .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
            .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/[`*_]/g, "")
            .replace(/\s+/g, " ")
            .trim();
        para = [];
        if (!text) continue;
        if (text.length <= 160) return text;
        const cut = text.slice(0, 159);
        return (
            cut.slice(
                0,
                cut.lastIndexOf(" ") > 100 ? cut.lastIndexOf(" ") : 159,
            ) + "…"
        );
    }
    return "";
}

export const docUrl = (doc: Pick<Doc, "slug">) => `/docs/${doc.slug}`;
export const assetUrl = (rel: string) =>
    "/content/" + rel.split("/").map(encodeURIComponent).join("/");

function walkAssets(root: string, rel: string, out: string[]) {
    for (const e of listDir(root, rel)) {
        const child = path.posix.join(rel, e.name);
        if (e.isDirectory()) walkAssets(root, child, out);
        else if (isAsset(e.name) && !IGNORED_IMAGES.includes(child))
            out.push(child);
    }
}

function makeDoc(
    root: string,
    file: string,
    slugParts: string[],
    category: Category,
    group: string | undefined,
): Doc {
    const dir = parentDir(file);
    const { h1, body } = parseMarkdown(readText(root, file));
    const base = path.posix.basename(file);
    const fallback =
        isReadme(base) || /^concept\.md$/i.test(base)
            ? titleize(path.posix.basename(dir || category.title))
            : titleize(base);
    return {
        slug: slugParts.join("/"),
        title: h1 || fallback,
        description: describeText(body),
        body,
        categorySlug: category.slug,
        categoryTitle: category.title,
        group,
        file,
        dir,
        images: [],
        visualizations: [],
    };
}

function collect(
    root: string,
    rel: string,
    slugParts: string[],
    groups: string[],
    category: Category,
) {
    const entries = listDir(root, rel);
    const group = groups.length ? groups.join(" / ") : undefined;
    const mdFiles = entries
        .filter((e) => e.isFile() && ext(e.name) === ".md")
        .sort((a, b) => Number(isReadme(b.name)) - Number(isReadme(a.name)));

    for (const f of mdFiles) {
        const file = path.posix.join(rel, f.name);
        const slug = isReadme(f.name)
            ? slugParts
            : [...slugParts, slugify(f.name)];
        category.docs.push(makeDoc(root, file, slug, category, group));
    }

    const hasImages = entries.some(
        (e) =>
            e.isFile() &&
            isImage(e.name) &&
            !IGNORED_IMAGES.includes(path.posix.join(rel, e.name)),
    );
    if (!mdFiles.length && hasImages) {
        category.docs.push({
            slug: slugParts.join("/"),
            title: titleize(path.posix.basename(rel)),
            description: "",
            body: "",
            categorySlug: category.slug,
            categoryTitle: category.title,
            group,
            dir: rel,
            images: [],
            visualizations: [],
        });
    }

    for (const d of entries.filter((e) => e.isDirectory())) {
        collect(
            root,
            path.posix.join(rel, d.name),
            [...slugParts, slugify(d.name)],
            [...groups, titleize(d.name)],
            category,
        );
    }
}

function resolveTarget(
    dir: string,
    target: string,
): { rel: string; hash: string } | null {
    const t = target.replace(/^<|>$/g, "");
    if (
        /^[a-z][a-z0-9+.-]*:/i.test(t) ||
        t.startsWith("/") ||
        t.startsWith("#")
    )
        return null;
    const [p, hash = ""] = t.split("#");
    let decoded = p;
    try {
        decoded = decodeURIComponent(p);
    } catch {}
    const rel = path.posix
        .normalize(path.posix.join(dir, decoded))
        .replace(/\/$/, "");
    if (rel === ".." || rel.startsWith("../")) return null;
    return { rel: rel === "." ? "" : rel, hash: hash ? `#${hash}` : "" };
}

const MD_IMAGE = /!\[([^\]]*)\]\(\s*(<[^>]+>|[^)\s]+)(\s+"[^"]*")?\s*\)/g;
const HTML_IMAGE = /(<img\b[^>]*?\bsrc=)(["'])(.*?)\2/gi;
const MD_LINK = /(?<!!)\[([^\]]+)\]\(\s*(<[^>]+>|[^)\s]+)(\s+"[^"]*")?\s*\)/g;

function build(root: string): Content {
    let categories: Category[] = [];
    const rootEntries = listDir(root, "");

    for (const e of rootEntries.filter(
        (e) => e.isDirectory() && NUMBER_PREFIX.test(e.name),
    )) {
        const category: Category = {
            slug: slugify(e.name),
            title: titleize(e.name),
            docs: [],
        };
        collect(root, e.name, [category.slug], [], category);
        if (category.docs.length) categories.push(category);
    }

    const rootReadme = rootEntries.find((e) => e.isFile() && isReadme(e.name));
    if (rootReadme && categories.length) {
        const overview = makeDoc(
            root,
            rootReadme.name,
            ["overview"],
            categories[0],
            undefined,
        );
        overview.title = "Overview";
        categories[0].docs.unshift(overview);
    }

    let docs = categories.flatMap((c) => c.docs);
    const assets: string[] = [];
    walkAssets(root, "", assets);
    const assetSet = new Set(assets);
    const images = assets.filter(isImage);

    const byFile = new Map(docs.filter((d) => d.file).map((d) => [d.file!, d]));
    const byDir = new Map(
        docs.filter((d) => d.file && isReadme(d.file)).map((d) => [d.dir, d]),
    );
    const linkedIn = new Map<Doc, Set<string>>();
    const linkedAnywhere = new Set<string>();

    // Rewrite image and note links to site URLs; links to missing notes become plain text.
    for (const doc of docs) {
        const linked = new Set<string>();
        linkedIn.set(doc, linked);
        const toAsset = (target: string) => {
            const r = resolveTarget(doc.dir, target);
            if (!r || !assetSet.has(r.rel)) return null;
            if (isImage(r.rel)) {
                linked.add(r.rel);
                linkedAnywhere.add(r.rel);
            }
            return assetUrl(r.rel);
        };
        doc.body = doc.body
            .split(FENCE)
            .map((part, i) => {
                if (i % 2) return part;
                return part
                    .replace(
                        MD_IMAGE,
                        (all, alt: string, target: string, title = "") => {
                            const url = toAsset(target);
                            return url ? `![${alt}](${url}${title})` : all;
                        },
                    )
                    .replace(
                        HTML_IMAGE,
                        (all, pre: string, q: string, src: string) => {
                            const url = toAsset(src);
                            return url ? `${pre}${q}${url}${q}` : all;
                        },
                    )
                    .replace(
                        MD_LINK,
                        (all, text: string, target: string, title = "") => {
                            const r = resolveTarget(doc.dir, target);
                            if (!r) return all;
                            if (ext(r.rel) === ".md") {
                                const hit = byFile.get(r.rel);
                                return hit
                                    ? `[${text}](${docUrl(hit)}${r.hash}${title})`
                                    : text;
                            }
                            const url = toAsset(target);
                            if (url) return `[${text}](${url}${title})`;
                            const folder = byDir.get(r.rel);
                            return folder
                                ? `[${text}](${docUrl(folder)}${r.hash}${title})`
                                : all;
                        },
                    );
            })
            .join("");
    }

    // An image-only folder keeps its page only if some of its images aren't linked from a note.
    const redundant = (d: Doc) =>
        !d.file &&
        images.every((i) => parentDir(i) !== d.dir || linkedAnywhere.has(i));
    for (const c of categories) c.docs = c.docs.filter((d) => !redundant(d));
    categories = categories.filter((c) => c.docs.length);
    docs = categories.flatMap((c) => c.docs);

    const nearestDoc = (dir: string): Doc => {
        for (let d = dir; ; d = parentDir(d)) {
            const here = docs.filter((x) => x.dir === d);
            if (here.length)
                return here.find((x) => !x.file || isReadme(x.file)) ?? here[0];
            if (d === "") return docs[0];
        }
    };
    const place = (doc: Doc, img: string) => {
        if (!linkedIn.get(doc)!.has(img) && !doc.images.includes(img))
            doc.images.push(img);
    };
    const topFolder = (rel: string) => rel.split("/")[0];

    for (const img of images) {
        const imgWords = words(
            path.posix.basename(img, path.posix.extname(img)),
        );
        // Name match within the same top-level folder, e.g. validation.svg → validation-vs-…-escaping.md
        for (const doc of docs) {
            if (
                !doc.file ||
                !imgWords.length ||
                topFolder(doc.file) !== topFolder(img)
            )
                continue;
            const fileWords = words(path.posix.basename(doc.file));
            if (imgWords.every((w) => fileWords.includes(w))) place(doc, img);
        }
        if (!linkedAnywhere.has(img) && docs.length)
            place(nearestDoc(parentDir(img)), img);
    }

    for (const html of assets.filter((a) => ext(a) === ".html")) {
        const here = docs.filter((d) => d.dir === parentDir(html) && d.file);
        const target = here.find((d) => isReadme(d.file!)) ?? here[0];
        if (target) target.visualizations.push(html);
    }

    return { categories, docs, assets };
}

let cache: { root: string; content: Content } | undefined;

export function getContent(): Content {
    const root = contentRoot();
    if (cache?.root !== root) cache = { root, content: build(root) };
    return cache.content;
}

export const getDoc = (slug: string) =>
    getContent().docs.find((d) => d.slug === slug);

export function getNav(): NavCategory[] {
    return getContent().categories.map((c) => ({
        slug: c.slug,
        title: c.title,
        items: c.docs.map((d) => ({
            title: d.title,
            href: docUrl(d),
            group: d.group,
        })),
    }));
}

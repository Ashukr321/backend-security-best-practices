import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assetUrl, getContent, getDoc, type Content } from "@/lib/content";

const BLOCKED = /^(website|\.git|\.claude|node_modules)(\/|$)/;

function expectEveryImageShown(content: Content) {
    for (const img of content.assets.filter((a) => !a.endsWith(".html"))) {
        const shown = content.docs.some(
            (d) => d.images.includes(img) || d.body.includes(assetUrl(img)),
        );
        expect(shown, `${img} is not on any page`).toBe(true);
    }
}

describe("real notes", () => {
    const content = getContent();

    it("has unique, URL-safe slugs and a title on every doc", () => {
        const slugs = content.docs.map((d) => d.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const d of content.docs) {
            expect(d.slug).toMatch(
                /^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/,
            );
            expect(d.title.trim()).not.toBe("");
        }
    });

    it("maps a README to its folder URL and returns undefined for missing docs", () => {
        expect(getDoc("authentication")?.file).toBe(
            "01-authentication/README.md",
        );
        expect(getDoc("does-not-exist")).toBeUndefined();
    });

    it("turns the root README into an Overview page in the first category", () => {
        const overview = content.categories[0].docs[0];
        expect(overview).toMatchObject({
            slug: "overview",
            title: "Overview",
            file: "README.md",
        });
        expect(overview.body).toContain("](/docs/authentication)");
    });

    it("never titles a doc 'Concept'", () => {
        expect(content.docs.some((d) => d.title === "Concept")).toBe(false);
    });

    it("shows every repo image on at least one page", () =>
        expectEveryImageShown(content));

    it("never serves files from website/, .git or .claude", () => {
        expect(content.assets.filter((a) => BLOCKED.test(a))).toEqual([]);
    });
});

describe("fixture repo", () => {
    let dir: string;
    let content: Content;

    beforeAll(() => {
        dir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
        const files: Record<string, string> = {
            "README.md": "# Fixture\n\nRoot intro.",
            "01_Intro/README.md":
                "# Intro\n\nSee ![flow](img/flow%20chart.png) and [gone](nope.md) and [next](../02_Web/validation-vs-sanitization-vs-escaping.md).\n\n```md\n[kept](nope.md)\n```",
            "01_Intro/img/flow chart.png": "png",
            "01_Intro/concept.md": "",
            "01_Intro/demo.html": "<p>demo</p>",
            "02_Web/validation-vs-sanitization-vs-escaping.md":
                "# Validation vs sanitization vs escaping\n\nText.",
            "02_Web/validation.svg": "<svg/>",
            "02_Web/orphan.png": "png",
            "02_Web/sub/notes.md": '<img src="../orphan.png">',
            "03_Gallery/diagrams/a.png": "png",
            "website/leak.png": "png",
            ".claude/x.png": "png",
            ".git/y.png": "png",
        };
        for (const [rel, text] of Object.entries(files)) {
            fs.mkdirSync(path.dirname(path.join(dir, rel)), {
                recursive: true,
            });
            fs.writeFileSync(path.join(dir, rel), text);
        }
        process.env.CONTENT_DIR = dir;
        content = getContent();
    });

    afterAll(() => {
        delete process.env.CONTENT_DIR;
        fs.rmSync(dir, { recursive: true, force: true });
    });

    it("builds categories, groups and an Overview", () => {
        expect(content.categories.map((c) => c.title)).toEqual([
            "Intro",
            "Web",
            "Gallery",
        ]);
        expect(content.categories[0].docs.map((d) => d.slug)).toEqual([
            "overview",
            "intro",
            "intro/concept",
        ]);
        expect(getDoc("web/sub/notes")?.group).toBe("Sub");
    });

    it("rewrites links and images, leaving code blocks alone", () => {
        const body = getDoc("intro")!.body;
        expect(body).toContain("](/content/01_Intro/img/flow%20chart.png)");
        expect(body).toContain(
            "[next](/docs/web/validation-vs-sanitization-vs-escaping)",
        );
        expect(body).toContain("and gone and");
        expect(body).toContain("[kept](nope.md)");
        expect(getDoc("web/sub/notes")!.body).toContain(
            'src="/content/02_Web/orphan.png"',
        );
    });

    it("titles concept.md after its folder and keeps empty files", () => {
        expect(getDoc("intro/concept")).toMatchObject({
            title: "Intro",
            body: "",
        });
    });

    it("places images by name and by folder, and embeds visualizations", () => {
        expect(
            getDoc("web/validation-vs-sanitization-vs-escaping")!.images,
        ).toEqual(["02_Web/validation.svg"]);
        expect(getDoc("intro")!.visualizations).toEqual(["01_Intro/demo.html"]);
        expectEveryImageShown(content);
    });

    it("gives an image-only folder its own page", () => {
        expect(getDoc("gallery/diagrams")).toMatchObject({
            title: "Diagrams",
            images: ["03_Gallery/diagrams/a.png"],
        });
    });

    it("never serves files from website/, .git or .claude", () => {
        expect(content.assets.filter((a) => BLOCKED.test(a))).toEqual([]);
        expect(content.assets).toContain("02_Web/orphan.png");
    });
});

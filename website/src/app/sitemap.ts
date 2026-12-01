import type { MetadataRoute } from "next";
import { docUrl, getContent } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: siteUrl, changeFrequency: "monthly", priority: 1 },
        ...getContent().docs.map((doc) => ({
            url: `${siteUrl}${docUrl(doc)}`,
            changeFrequency: "monthly" as const,
            priority: 0.7,
        })),
    ];
}

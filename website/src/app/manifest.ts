import type { MetadataRoute } from "next";
import { shortName, siteDescription, siteName } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: siteName,
        short_name: shortName,
        description: siteDescription,
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#0a0a0a",
        theme_color: "#0a0a0a",
        icons: [
            {
                src: "/icons/icon-192x192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icons/icon-512x512.png",
                sizes: "512x512",
                type: "image/png",
            },
            {
                src: "/icons/icon-maskable-512x512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
    };
}

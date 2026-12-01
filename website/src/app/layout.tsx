import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { ServiceWorker } from "@/components/service-worker";
import { shortName, siteDescription, siteName, siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: { default: siteName, template: `%s | ${siteName}` },
    description: siteDescription,
    applicationName: siteName,
    keywords: [
        "backend security",
        "OWASP Top 10",
        "Node.js security",
        "Express security",
        "XSS",
        "CSRF",
        "SQL injection",
        "JWT",
        "SSRF",
        "interview notes",
    ],
    openGraph: {
        type: "website",
        siteName,
        title: siteName,
        description: siteDescription,
        url: "/",
    },
    twitter: { card: "summary", title: siteName, description: siteDescription },
    appleWebApp: {
        capable: true,
        title: shortName,
        statusBarStyle: "black-translucent",
    },
};

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    ],
};

// Dark by default; drop it before paint if the reader picked light.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch(e){}`;

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html
            lang="en"
            className="dark h-full antialiased"
            suppressHydrationWarning
        >
            <body className="bg-background text-foreground min-h-full font-sans">
                <Script id="theme" strategy="beforeInteractive">
                    {themeScript}
                </Script>
                {children}
                <ServiceWorker />
            </body>
        </html>
    );
}

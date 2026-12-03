import type { Metadata, Viewport } from "next";
import { THEME_INIT_SCRIPT } from "@/components/ui/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "API Everything — Every service. One API. Yours.",
    template: "%s — API Everything",
  },
  description:
    "Open-source, self-hostable connectors that turn closed services into one consistent HTTP API. Instagram, YouTube, LinkedIn, TikTok. No paid API key, no mandatory intermediary, MIT licensed.",
  openGraph: {
    type: "website",
    title: "API Everything — Every service. One API. Yours.",
    description:
      "Open-source, self-hostable connectors for the services that have no free API. Run them on your own machine.",
    url: "https://github.com/apieverything",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b101e" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="aedark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-base-100 text-base-content antialiased">
        <a
          href="#main"
          className="btn btn-primary btn-sm fixed left-3 top-3 z-[100] -translate-y-20 focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

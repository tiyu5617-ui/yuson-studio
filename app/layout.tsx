import type { Metadata, Viewport } from "next";
import { SiteEntry } from "../components/site-entry";
import "../components/site-entry.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "YUSON | Industrial Design Portfolio",
  description:
    "YUSON. Industrial design, intelligent hardware and everyday products.",
  icons: { icon: { url: "/favicon-96f5b806.png", type: "image/png", sizes: "1254x1254" } },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content", themeColor: "#121d22" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body><SiteEntry />{children}</body>
    </html>
  );
}

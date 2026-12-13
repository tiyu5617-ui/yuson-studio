import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YUSON | Industrial Design Portfolio",
  description:
    "YUSON. Industrial design, intelligent hardware and everyday products.",
  icons: { icon: { url: "/favicon-608987c6.png", type: "image/png", sizes: "64x64" } },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content", themeColor: "#121d22" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://www.oppo.com" crossOrigin="anonymous"/>
        <script dangerouslySetInnerHTML={{ __html: `(() => {
          const hour = new Date().getHours();
          let theme = hour < 6 || hour >= 18 ? 'black' : hour < 12 ? 'white' : 'gradient';
          try {
            const saved = localStorage.getItem('yuson-home-theme');
            if (saved === 'black' || saved === 'white' || saved === 'gradient') theme = saved;
          } catch {}
          document.documentElement.dataset.homeTheme = theme;
          const route = location.pathname.replace(/\\/$/, '');
          if (['', '/about', '/archive', '/cases', '/contact', '/resume'].includes(route)) {
            document.documentElement.setAttribute('data-home-boot', '');
          }
        })();` }}/>
      </head>
      <body>{children}</body>
    </html>
  );
}

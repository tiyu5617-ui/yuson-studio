import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YUSON | Industrial Design Portfolio",
  description:
    "YUSON. Industrial design, intelligent hardware and everyday products.",
  icons: {
    icon: { url: "/yuson-mark-64.png", type: "image/png", sizes: "64x64" },
    apple: { url: "/yuson-mark-180.png", type: "image/png", sizes: "180x180" },
  },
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
          if (route === '/project/visoo' || route === '/cases/visoo' || route === '/project/eufy-c15' || route === '/cases/eufy-c15' || route === '/project/qinliy' || route === '/cases/qinliy') {
            document.documentElement.setAttribute('data-visoo-boot', '');
          }
          if (!route && matchMedia('(max-width: 760px), (max-width: 980px) and (max-height: 480px) and (pointer: coarse)').matches) {
            const preloadImage = path => {
              const preload = document.createElement('link');
              preload.rel = 'preload';
              preload.as = 'image';
              preload.href = path;
              document.head.appendChild(preload);
            };
            preloadImage('/media/home-cutouts/visoo.webp');
            if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
              preloadImage('/media/visoo-phone-assembly-0.webp');
              preloadImage('/media/visoo-phone-assembly-1.webp');
            }
          }
        })();` }}/>
      </head>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getPosts, getProfile } from "@/lib/content";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { Cursor } from "@/components/cursor/Cursor";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

// Geist is the closest free match to firecrawl's Suisse; Geist Mono carries the small labels.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateMetadata(): Metadata {
  const profile = getProfile();
  return {
    metadataBase: new URL(profile.siteUrl),
    title: { default: `${profile.name} — ${profile.role}`, template: `%s · ${profile.name}` },
    description: profile.tagline,
    openGraph: { title: profile.name, description: profile.tagline, type: "website" },
    twitter: { card: "summary_large_image" },
  };
}

// Runs before first paint so a saved light preference never flashes dark (and vice versa).
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <MotionProvider>
        <SmoothScroll>
          <Navbar showBlog={getPosts().length > 0} />
          <div className="frame flex flex-1 flex-col">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </SmoothScroll>
        </MotionProvider>
        <Cursor />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Caveat, Geist, Geist_Mono } from "next/font/google";
import { getPosts, getProfile } from "@/lib/content";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { Cursor } from "@/components/cursor/Cursor";
import { ScrollProgress } from "@/components/ui/ScrollMotion";
import { Dock } from "@/components/layout/Dock";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false, // only the blog list uses it
});

// Only for the small handwritten asides (HandNote).
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

export function generateMetadata(): Metadata {
  const profile = getProfile();
  return {
    metadataBase: new URL(profile.siteUrl),
    title: { default: `${profile.name} | ${profile.role}`, template: `%s · ${profile.name}` },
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
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <MotionProvider>
        <SmoothScroll>
          <div className="frame flex flex-1 flex-col">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ScrollProgress />
          <Dock socials={getProfile().socials.filter((s) => s.icon !== "email")} showBlog={getPosts().length > 0} />
        </SmoothScroll>
        </MotionProvider>
        <Cursor />
      </body>
    </html>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs text-fg/45">[ <span className="text-accent">404</span> ]</p>
      <h1 className="mt-4 text-4xl font-medium tracking-tight text-fg">
        This page doesn&apos;t exist.
        <br />
        <span className="text-accent">Let&apos;s get you home.</span>
      </h1>
      <Link href="/" className="mt-8 rounded-[10px] bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-glow">
        Back home
      </Link>
    </section>
  );
}

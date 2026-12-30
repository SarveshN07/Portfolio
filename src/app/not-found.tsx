import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center px-6 text-center">
      <p className="text-sm text-muted">404</p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-fg">
        This page doesn&apos;t exist.
        <br />
        <span className="text-muted">Let&apos;s get you home.</span>
      </h1>
      <Link href="/" className="mt-8 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-fg/85">
        Back home
      </Link>
    </section>
  );
}

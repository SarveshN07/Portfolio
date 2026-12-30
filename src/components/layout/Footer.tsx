import { getProfile } from "@/lib/content";

export function Footer() {
  // Bottom padding keeps the last line clear of the dock.
  return (
    <footer className="border-t border-dashed border-line px-5 pt-6 pb-28 text-[13px] text-muted sm:px-8">
      © {new Date().getFullYear()} {getProfile().name}
    </footer>
  );
}

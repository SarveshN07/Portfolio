import { getProfile } from "@/lib/content";
import { SocialLinks } from "@/components/ui/SocialIcon";
import { Cross } from "@/components/ui/Section";

export function Footer() {
  const profile = getProfile();
  return (
    <footer className="relative border-t border-line">
      <Cross className="-left-[6px] -top-[6px]" />
      <Cross className="-right-[6px] -top-[6px]" />
      <div className="flex flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row sm:px-10">
        <p className="font-mono text-xs text-fg/45">
          © {new Date().getFullYear()} {profile.name}
        </p>
        <SocialLinks socials={profile.socials} />
      </div>
    </footer>
  );
}

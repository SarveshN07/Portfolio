import { getExperience, getFeaturedProjects, getPosts, getProfile, getSkills } from "@/lib/content";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { ExperienceTimeline } from "@/components/sections/Experience";
import { BlogPreview } from "@/components/sections/BlogPreview";
import { Contact } from "@/components/sections/Contact";
import { Section, SectionTitle } from "@/components/ui/Section";

export default function Home() {
  const profile = getProfile();
  const posts = getPosts();
  const total = posts.length ? 6 : 5;

  return (
    <>
      <Hero profile={profile} />
      <About profile={profile} index={1} total={total} />
      <Skills skills={getSkills()} index={2} total={total} />
      <FeaturedProjects projects={getFeaturedProjects()} index={3} total={total} />
      <Section id="experience" label="Experience" index={4} total={total}>
        <SectionTitle title="Where I've worked," accent="studied and published" />
        <ExperienceTimeline items={getExperience()} />
      </Section>
      <BlogPreview posts={posts} index={5} total={total} />
      <Contact profile={profile} index={total} total={total} />
    </>
  );
}

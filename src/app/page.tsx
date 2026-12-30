import { getExperience, getFeaturedProjects, getPosts, getProfile, getSkills } from "@/lib/content";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { ExperienceList } from "@/components/sections/Experience";
import { BlogPreview } from "@/components/sections/BlogPreview";
import { Contact } from "@/components/sections/Contact";
import { GithubActivity } from "@/components/sections/GithubActivity";
import { getContributions } from "@/lib/github";
import { Section } from "@/components/ui/Section";

export default async function Home() {
  const profile = getProfile();
  const contributions = await getContributions(profile);
  const experience = getExperience();
  const work = experience.filter((item) => item.type === "work");
  const credentials = experience.filter((item) => item.type !== "work");
  const posts = getPosts();

  return (
    <>
      <Hero profile={profile} />
      <About profile={profile} />
      <FeaturedProjects
        projects={getFeaturedProjects()}
        githubUrl={profile.socials.find((s) => s.icon === "github")?.url}
      />
      {work.length > 0 && (
        <Section id="experience" label="Experience">
          <ExperienceList items={work} openFirst />
        </Section>
      )}
      {credentials.length > 0 && (
        <Section id="education" label="Education & credentials">
          <ExperienceList items={credentials} />
        </Section>
      )}
      <Skills skills={getSkills()} />
      <GithubActivity data={contributions} />
      <BlogPreview posts={posts} />
      <Contact profile={profile} />
    </>
  );
}

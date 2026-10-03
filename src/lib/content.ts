import "server-only";
import { z } from "zod";
import profileJson from "@content/profile.json";
import skillsJson from "@content/skills.json";
import projectsJson from "@content/projects.json";
import experienceJson from "@content/experience.json";
import blogJson from "@content/blog.json";
import { experienceSchema, postsSchema, profileSchema, projectsSchema, skillsSchema } from "./schemas";

function parse<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid content in content/${file}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

// Content is static JSON, so parse + validate each file once per process, not once per call
// (layout, metadata, footer and pages all ask for the profile).
function once<T>(fn: () => T): () => T {
  let value: T | undefined;
  return () => (value ??= fn());
}

export const getProfile = once(() => parse(profileSchema, profileJson, "profile.json"));
export const getSkills = once(() => parse(skillsSchema, skillsJson, "skills.json"));
export const getExperience = once(() => parse(experienceSchema, experienceJson, "experience.json"));

// Shown in the same order as the file.
export const getProjects = once(() => parse(projectsSchema, projectsJson, "projects.json"));
export const getPosts = once(() => parse(postsSchema, blogJson, "blog.json"));

export const getFeaturedProjects = () => getProjects().filter((p) => p.featured);

export const getProject = (slug: string) => getProjects().find((p) => p.slug === slug);

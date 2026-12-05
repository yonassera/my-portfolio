import { z } from "zod";

export function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const err = new Error(
      result.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; "),
    );
    err.status = 400;
    err.publicMessage = result.error.issues[0].message;
    throw err;
  }
  return result.data;
}

const urlOrPath = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || v.startsWith("/") || /^https?:\/\/.+/i.test(v),
    "Must be a valid http(s) URL or relative path",
  );

function normalizeSocialUrl(raw, platform) {
  const v = (raw ?? "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("//")) return `https:${v}`;
  if (platform === "telegram" && v.startsWith("@")) {
    return `https://t.me/${v.slice(1)}`;
  }
  return `https://${v.replace(/^\/+/, "")}`;
}

const socialUrl = (platform) =>
  z
    .string()
    .trim()
    .max(200)
    .optional()
    .or(z.literal(""))
    .transform((v) => normalizeSocialUrl(v, platform))
    .refine(
      (v) => {
        if (v === "") return true;
        try {
          const parsed = new URL(v);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      `Must be a valid ${platform} URL`,
    );

const optionalStr = (max = 3000) =>
  z.string().trim().max(max).optional().or(z.literal(""));

export const projectSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1).max(1000),
  category: z.string().trim().max(60).default("Web App"),
  status: z
    .enum(["Completed", "In Progress", "Planned"])
    .default("In Progress"),
  coverImageUrl: urlOrPath.optional().default(""),
  images: z
    .array(urlOrPath)
    .max(20)
    .default([])
    .transform((arr) => arr.filter(Boolean)),
  technologies: z.array(z.string().trim().min(1).max(40)).max(30).default([]),
  githubUrl: urlOrPath.optional().default(""),
  demoUrl: urlOrPath.optional().default(""),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const skillSchema = z.object({
  category: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(60),
  order: z.number().int().min(0).default(0),
});

export const profileSchema = z.object({
  brandName: optionalStr(60),
  name: z.string().trim().min(1).max(100),
  monogram: optionalStr(4),
  title: z.string().trim().min(1).max(150),
  heroGreeting: optionalStr(120),
  heroIntro: optionalStr(500),
  availability: optionalStr(200),
  location: optionalStr(150),
  photoUrl: urlOrPath.optional().default(""),
  cvUrl: urlOrPath.optional().default(""),
  githubUsername: optionalStr(60),
  socials: z
    .object({
      github: socialUrl("github"),
      linkedin: socialUrl("linkedin"),
      telegram: socialUrl("telegram"),
      email: z.string().trim().email().max(200).optional().or(z.literal("")),
    })
    .default({ github: "", linkedin: "", telegram: "", email: "" }),
  projectsEyebrow: optionalStr(60),
  projectsTitle: optionalStr(120),
  projectsDescription: optionalStr(500),
  skillsEyebrow: optionalStr(60),
  skillsTitle: optionalStr(120),
  skillsDescription: optionalStr(500),
  contactEyebrow: optionalStr(60),
  contactTitle: optionalStr(120),
  contactDescription: optionalStr(500),
  footerMessage: optionalStr(200),
});

export const messageSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().email("A valid email is required").max(200),
    subject: z.string().trim().min(1, "Subject is required").max(150),
    message: z
      .string()
      .trim()
      .min(10, "Message must be at least 10 characters")
      .max(3000),
  })
  .strip();

export const reorderSchema = z.object({
  ids: z
    .array(z.string().regex(/^[a-f\d]{24}$/i))
    .min(1)
    .max(200),
});

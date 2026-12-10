import { z } from "zod";

export const SECTION_TYPES = ["ABOUT", "SCHEDULE", "SPEAKERS", "SPONSORS", "VENUE", "FAQS", "CONTACT"] as const;
export const FONT_OPTIONS = ["sans", "serif", "mono"] as const;
export const APPEARANCE_OPTIONS = ["light", "dark"] as const;
export const TEMPLATE_OPTIONS = ["classic"] as const;

const MAX_ITEMS = 30;

/**
 * Images must be files this app stored itself: either a local upload or one of its own Cloudinary files
 * (convene/<uuid>). The server additionally checks that a Cloudinary URL belongs to this app's account.
 */
const uploadedImageUrl = z.union([
  z.literal(""),
  z.string().regex(/^\/uploads\/[0-9a-f-]{36}\.(png|jpg|webp)$/, "Invalid image"),
  z.string().regex(/^https:\/\/res\.cloudinary\.com\/[a-z0-9_-]+\/image\/upload\/(v\d+\/)?convene\/[0-9a-f-]{36}\.(png|jpg|webp)$/, "Invalid image"),
]);

/** Only http(s) links, which rules out javascript: and data: URLs. */
const httpUrl = z.union([
  z.literal(""),
  z
    .string()
    .trim()
    .max(500)
    .url("Enter a valid link")
    .refine((value) => /^https?:\/\//i.test(value), "Link must start with http:// or https://"),
]);

const text = (max: number) => z.string().trim().max(max);
const sectionBase = { id: z.string().min(1).max(64), title: text(80) };

const aboutSection = z.object({
  ...sectionBase,
  type: z.literal("ABOUT"),
  content: z.object({ body: text(5000), highlights: z.array(text(200)).max(12) }),
});

const scheduleSection = z.object({
  ...sectionBase,
  type: z.literal("SCHEDULE"),
  content: z.object({
    items: z.array(z.object({ time: text(40), title: text(120), description: text(500) })).max(MAX_ITEMS),
  }),
});

const speakersSection = z.object({
  ...sectionBase,
  type: z.literal("SPEAKERS"),
  content: z.object({
    items: z.array(z.object({ name: text(100), role: text(100), bio: text(500), imageUrl: uploadedImageUrl })).max(MAX_ITEMS),
  }),
});

const sponsorsSection = z.object({
  ...sectionBase,
  type: z.literal("SPONSORS"),
  content: z.object({
    items: z.array(z.object({ name: text(100), websiteUrl: httpUrl, logoUrl: uploadedImageUrl })).max(MAX_ITEMS),
  }),
});

const venueSection = z.object({
  ...sectionBase,
  type: z.literal("VENUE"),
  content: z.object({ details: text(2000), mapUrl: httpUrl }),
});

const faqsSection = z.object({
  ...sectionBase,
  type: z.literal("FAQS"),
  content: z.object({ items: z.array(z.object({ question: text(200), answer: text(1000) })).max(MAX_ITEMS) }),
});

const contactSection = z.object({
  ...sectionBase,
  type: z.literal("CONTACT"),
  content: z.object({ email: z.union([z.literal(""), z.string().trim().email().max(254)]), phone: text(30), note: text(500) }),
});

export const sectionSchema = z.discriminatedUnion("type", [
  aboutSection,
  scheduleSection,
  speakersSection,
  sponsorsSection,
  venueSection,
  faqsSection,
  contactSection,
]);

export const landingPageConfigSchema = z.object({
  template: z.enum(TEMPLATE_OPTIONS),
  hero: z.object({ heading: text(120), subheading: text(250), imageUrl: uploadedImageUrl }),
  theme: z.object({
    primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #008080"),
    font: z.enum(FONT_OPTIONS),
    appearance: z.enum(APPEARANCE_OPTIONS),
  }),
  sections: z
    .array(sectionSchema)
    .max(SECTION_TYPES.length)
    .refine((sections) => new Set(sections.map((section) => section.type)).size === sections.length, "Each section can be added once"),
});

export type LandingPageConfig = z.infer<typeof landingPageConfigSchema>;
export type LandingSection = z.infer<typeof sectionSchema>;
export type SectionType = (typeof SECTION_TYPES)[number];
export type SectionOfType<T extends SectionType> = Extract<LandingSection, { type: T }>;

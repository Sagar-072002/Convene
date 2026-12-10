/**
 * Seeds demo data so every screen has something to show: several organizations (one deactivated),
 * an admin account, and events in every status, each with a landing page, form, ticket categories
 * and registrations spread over the last weeks.
 *
 * Run with `npm run db:seed`. Safe to run repeatedly: it resets only the demo accounts' own data.
 */
import { randomUUID } from "node:crypto";

import { PrismaClient, type EventMode, type EventStatus, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

import { landingPageConfigSchema, type LandingPageConfig } from "../src/lib/validations/landing-page";
import { generateRegistrationCode } from "../src/modules/registration/code";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Demo@12345";
const ADMIN = { email: "admin@example.com", password: "Admin@12345", name: "Convene Admin" } as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const BCRYPT_COST = 12;

interface OrganizationSpec {
  email: string;
  name: string;
  description: string;
  isActive?: boolean;
  events: EventSpec[];
}

interface EventSpec {
  name: string;
  slug: string;
  description: string;
  category: string;
  /** Days from today; negative for past events. */
  dayOffset: number;
  mode: EventMode;
  venue?: string;
  status: EventStatus;
  registrations: number;
  /** How many days back registrations are spread over. */
  registrationSpanDays: number;
  tickets: { name: string; quantity: number }[];
  maxRegistrations?: number;
  /** Include every landing page section, instead of a short page. */
  fullPage?: boolean;
}

const ORGANIZATIONS: OrganizationSpec[] = [
  {
    email: "demo@example.com",
    name: "Demo Events Club",
    description: "The main demo account: a student club that runs tech events.",
    events: [
      {
        name: "TechFest Demo 2027",
        slug: "techfest-demo",
        description: "Two days of talks, workshops and a 24-hour hackathon for students and builders.",
        category: "Conference",
        dayOffset: 60,
        mode: "OFFLINE",
        venue: "City Convention Centre, Hall A, Bengaluru",
        status: "PUBLISHED",
        registrations: 45,
        registrationSpanDays: 25,
        tickets: [{ name: "General", quantity: 100 }, { name: "Student Pass", quantity: 50 }, { name: "VIP", quantity: 20 }],
        maxRegistrations: 150,
        fullPage: true,
      },
      {
        name: "Intro to Machine Learning (Online)",
        slug: "intro-to-ml-online",
        description: "A beginner-friendly live workshop covering the core ideas of machine learning, with hands-on exercises.",
        category: "Workshop",
        dayOffset: 14,
        mode: "ONLINE",
        venue: "Zoom (link sent after registration)",
        status: "PUBLISHED",
        registrations: 18,
        registrationSpanDays: 10,
        tickets: [{ name: "Participant", quantity: 40 }],
      },
      {
        name: "Open Source Meetup (Past)",
        slug: "open-source-meetup-past",
        description: "A community meetup for open source contributors.",
        category: "Meetup",
        dayOffset: -20,
        mode: "OFFLINE",
        venue: "Community Hub, Pune",
        status: "CLOSED",
        registrations: 22,
        registrationSpanDays: 30,
        tickets: [{ name: "General", quantity: 30 }],
      },
      {
        name: "Design Sprint Workshop (Draft)",
        slug: "design-sprint-draft",
        description: "A hands-on workshop on running a design sprint. Not published yet.",
        category: "Workshop",
        dayOffset: 90,
        mode: "ONLINE",
        status: "DRAFT",
        registrations: 0,
        registrationSpanDays: 0,
        tickets: [],
      },
    ],
  },
  {
    email: "demo2@example.com",
    name: "Green Campus Club",
    description: "An environmental club organizing cleanups, talks and quizzes.",
    events: [
      {
        name: "Campus Cleanup Drive",
        slug: "campus-cleanup-drive",
        description: "Join us for a morning of cleaning up the campus and nearby lake. Gloves and refreshments provided.",
        category: "Other",
        dayOffset: 21,
        mode: "OFFLINE",
        venue: "Main Gate, Riverside Campus, Mysuru",
        status: "PUBLISHED",
        registrations: 30,
        registrationSpanDays: 14,
        tickets: [{ name: "Volunteer", quantity: 80 }, { name: "Team Lead", quantity: 10 }],
        fullPage: true,
      },
      {
        name: "Eco Quiz Night",
        slug: "eco-quiz-night",
        description: "A fun team quiz on the environment, with prizes for the top three teams.",
        category: "Cultural",
        dayOffset: 35,
        mode: "OFFLINE",
        venue: "Auditorium B, Riverside Campus",
        status: "PUBLISHED",
        registrations: 12,
        registrationSpanDays: 8,
        tickets: [{ name: "Team of 4", quantity: 25 }],
      },
    ],
  },
  {
    email: "demo3@example.com",
    name: "Startup Hub",
    description: "A co-working community for early-stage founders.",
    events: [
      {
        name: "Founders Meetup",
        slug: "founders-meetup",
        description: "An evening of lightning talks and networking for founders and early employees.",
        category: "Meetup",
        dayOffset: 9,
        mode: "OFFLINE",
        venue: "Startup Hub, 4th Floor, Koramangala, Bengaluru",
        status: "PUBLISHED",
        registrations: 35,
        registrationSpanDays: 20,
        tickets: [{ name: "Founder", quantity: 40 }, { name: "Guest", quantity: 20 }],
        maxRegistrations: 50,
        fullPage: true,
      },
      {
        name: "Pitch Night (Cancelled)",
        slug: "pitch-night-cancelled",
        description: "A monthly pitch night, cancelled because of a venue clash.",
        category: "Conference",
        dayOffset: 12,
        mode: "OFFLINE",
        venue: "Startup Hub",
        status: "CANCELLED",
        registrations: 6,
        registrationSpanDays: 5,
        tickets: [{ name: "Attendee", quantity: 50 }],
      },
      {
        name: "Win a Free Phone Giveaway",
        slug: "win-a-free-phone",
        description: "Register now to win a free phone. (Example of an event an admin has taken down.)",
        category: "Other",
        dayOffset: 30,
        mode: "ONLINE",
        status: "TAKEN_DOWN",
        registrations: 4,
        registrationSpanDays: 3,
        tickets: [{ name: "Entry", quantity: 500 }],
      },
    ],
  },
  {
    email: "demo4@example.com",
    name: "Old Org Inc (Deactivated)",
    description: "A deactivated account, to show how the admin panel handles them.",
    isActive: false,
    events: [
      {
        name: "Legacy Conference",
        slug: "legacy-conference",
        description: "An event from an organization that has since been deactivated. Its public page is offline.",
        category: "Conference",
        dayOffset: 40,
        mode: "OFFLINE",
        venue: "Grand Hotel",
        status: "PUBLISHED",
        registrations: 8,
        registrationSpanDays: 10,
        tickets: [{ name: "General", quantity: 100 }],
      },
    ],
  },
];

const FIRST_NAMES = ["Aarav", "Diya", "Kabir", "Meera", "Ishaan", "Anaya", "Vihaan", "Saanvi", "Arjun", "Tara", "Neel", "Riya", "Rohan", "Priya", "Aditya", "Kavya", "Dev", "Nisha", "Karan", "Pooja", "Sameer", "Ananya", "Yash", "Isha"];
const LAST_NAMES = ["Sharma", "Patel", "Singh", "Iyer", "Gupta", "Reddy", "Joshi", "Rao", "Nair", "Menon", "Desai", "Kapoor", "Verma", "Mehta", "Bose", "Das"];
const COLLEGES = ["City Institute of Technology", "State University", "National College of Engineering", "Riverside Arts College"];
const INTERESTS = ["Web", "Mobile", "AI / ML", "Cloud", "Design"];

/** Small deterministic generator, so re-running the seed produces the same demo data. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function utcMidnight(daysFromNow: number): Date {
  const date = new Date(Date.now() + daysFromNow * DAY_MS);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function buildLandingPage(event: EventSpec, contactEmail: string): LandingPageConfig {
  const sections: unknown[] = [
    {
      id: `${event.slug}-about`,
      type: "ABOUT",
      title: "About the Event",
      content: { body: event.description, highlights: ["Free to attend", "Open to everyone", "Certificates for participants"] },
    },
    {
      id: `${event.slug}-schedule`,
      type: "SCHEDULE",
      title: "Event Schedule",
      content: {
        items: [
          { time: "09:30 AM", title: "Registration and welcome", description: "" },
          { time: "10:00 AM", title: "Opening session", description: "An introduction from the organizers." },
          { time: "12:30 PM", title: "Lunch and networking", description: "" },
          { time: "02:00 PM", title: "Main activity", description: "" },
        ],
      },
    },
  ];

  if (event.fullPage) {
    sections.push(
      {
        id: `${event.slug}-speakers`,
        type: "SPEAKERS",
        title: "Speakers / Guests",
        content: {
          items: [
            { name: "Asha Verma", role: "Staff Engineer", bio: "Builds large-scale distributed systems and mentors early-career engineers.", imageUrl: "" },
            { name: "Rohan Mehta", role: "Founder", bio: "Two-time founder working on developer tools.", imageUrl: "" },
            { name: "Priya Nair", role: "Researcher", bio: "Works on applied machine learning for healthcare.", imageUrl: "" },
          ],
        },
      },
      {
        id: `${event.slug}-sponsors`,
        type: "SPONSORS",
        title: "Sponsors",
        content: { items: [{ name: "Northwind", websiteUrl: "https://example.com", logoUrl: "" }, { name: "Lumen Labs", websiteUrl: "https://example.com", logoUrl: "" }, { name: "Cloudwave", websiteUrl: "", logoUrl: "" }] },
      },
    );
  }

  sections.push(
    { id: `${event.slug}-venue`, type: "VENUE", title: "Venue Details", content: { details: event.venue ?? "This is an online event. A joining link is sent after registration.", mapUrl: event.mode === "OFFLINE" ? "https://maps.google.com" : "" } },
    {
      id: `${event.slug}-faqs`,
      type: "FAQS",
      title: "FAQs",
      content: {
        items: [
          { question: "Is registration free?", answer: "Yes. All tickets are free, but seats are limited, so register early." },
          { question: "Will I get a confirmation?", answer: "Yes. You get a confirmation page with your registration ID and a downloadable ticket." },
        ],
      },
    },
    { id: `${event.slug}-contact`, type: "CONTACT", title: "Contact Information", content: { email: contactEmail, phone: "+919876543210", note: "Questions? We reply within one working day." } },
  );

  const colors = ["#008080", "#b4451f", "#2f6f4f", "#3b5b92"];
  return landingPageConfigSchema.parse({
    template: "classic",
    hero: { heading: event.name, subheading: event.description.slice(0, 120), imageUrl: "" },
    // Full pages use the brand teal; the others vary so the demo shows different looks.
    theme: { primaryColor: event.fullPage ? "#008080" : colors[event.slug.length % colors.length], font: "sans", appearance: "light" },
    sections,
  });
}

async function upsertAccount(email: string, name: string, password: string, role: "ORGANIZER" | "ADMIN", extra: { description?: string; isActive?: boolean } = {}) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const isActive = extra.isActive ?? true;
  return prisma.organization.upsert({
    where: { email },
    create: { email, name, phone: "+919876543210", passwordHash, role, isActive, description: extra.description ?? "Demo account created by the seed script." },
    update: { name, passwordHash, role, isActive, description: extra.description ?? "Demo account created by the seed script." },
  });
}

async function seedEvent(organization: { id: string; email: string; name: string }, spec: EventSpec, eventIndex: number) {
  const event = await prisma.event.create({
    data: {
      organizationId: organization.id,
      name: spec.name,
      slug: spec.slug,
      description: spec.description,
      category: spec.category,
      date: utcMidnight(spec.dayOffset),
      startTime: "10:00",
      endTime: "17:00",
      mode: spec.mode,
      venue: spec.venue ?? null,
      organizerName: organization.name,
      contactEmail: organization.email,
      contactPhone: "+919876543210",
      status: spec.status,
      maxRegistrations: spec.maxRegistrations ?? null,
      registrationStart: spec.status === "PUBLISHED" ? new Date(Date.now() - 30 * DAY_MS) : null,
      registrationEnd: spec.status === "PUBLISHED" ? new Date(Date.now() + Math.max(spec.dayOffset - 1, 1) * DAY_MS) : null,
    },
  });
  if (spec.tickets.length === 0) return event;

  const categories = spec.tickets.map((ticket, position) => ({ id: randomUUID(), eventId: event.id, position, ...ticket }));
  await prisma.ticketCategory.createMany({ data: categories });

  const fieldIds = { name: randomUUID(), email: randomUUID(), phone: randomUUID(), college: randomUUID(), year: randomUUID(), interests: randomUUID() };
  const fields: Prisma.FormFieldCreateManyInput[] = [
    { id: fieldIds.name, eventId: event.id, label: "Full name", type: "SHORT_TEXT", required: true, presetKey: "fullName", position: 0 },
    { id: fieldIds.email, eventId: event.id, label: "Email", type: "EMAIL", required: true, presetKey: "email", position: 1 },
    { id: fieldIds.phone, eventId: event.id, label: "Phone", type: "PHONE", required: false, presetKey: "phone", position: 2 },
    { id: fieldIds.college, eventId: event.id, label: "College / University", type: "SHORT_TEXT", required: false, presetKey: "college", position: 3 },
    { id: fieldIds.year, eventId: event.id, label: "Year of study", type: "DROPDOWN", required: false, presetKey: "yearOfStudy", options: ["1st year", "2nd year", "3rd year", "4th year", "Other"], position: 4 },
    { id: fieldIds.interests, eventId: event.id, label: "Areas of interest", type: "CHECKBOX", required: false, options: INTERESTS, position: 5 },
  ];
  await prisma.formField.createMany({ data: fields });

  const landing = buildLandingPage(spec, organization.email);
  await prisma.landingPage.create({ data: { eventId: event.id, template: landing.template, hero: landing.hero, theme: landing.theme, sections: landing.sections } });

  const random = createRandom(1000 + eventIndex);
  const seatsTaken = categories.map(() => 0);
  const registrations: Prisma.RegistrationCreateManyInput[] = Array.from({ length: spec.registrations }, (_, index) => {
    const first = FIRST_NAMES[Math.floor(random() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(random() * LAST_NAMES.length)];
    const fullName = `${first} ${last}`;
    const email = `${first}.${last}.${index}@example.com`.toLowerCase();
    const phone = `9${String(Math.floor(random() * 1_000_000_000)).padStart(9, "0")}`;
    // Later registrations are more likely: most people sign up close to the event.
    const daysAgo = Math.floor((1 - Math.sqrt(random())) * Math.max(spec.registrationSpanDays, 1));
    // Only pick categories that still have seats, so the demo data never exceeds any capacity.
    const open = categories.map((_, position) => position).filter((position) => seatsTaken[position] < categories[position].quantity);
    const categoryIndex = open[Math.floor(random() * open.length)];
    seatsTaken[categoryIndex] += 1;
    const category = categories[categoryIndex];
    const interests = INTERESTS.filter(() => random() < 0.35);
    // Events that already happened have most attendees checked in, so check-in numbers look real.
    const checkedInAt = spec.dayOffset < 0 && random() < 0.8 ? new Date(utcMidnight(spec.dayOffset).getTime() + 10 * 60 * 60 * 1000 + Math.floor(random() * 90 * 60 * 1000)) : null;

    return {
      registrationCode: generateRegistrationCode(),
      eventId: event.id,
      ticketCategoryId: category.id,
      fullName,
      email,
      phone,
      createdAt: new Date(Date.now() - daysAgo * DAY_MS - Math.floor(random() * DAY_MS)),
      checkedInAt,
      answers: {
        [fieldIds.name]: fullName,
        [fieldIds.email]: email,
        [fieldIds.phone]: phone,
        [fieldIds.college]: COLLEGES[Math.floor(random() * COLLEGES.length)],
        [fieldIds.year]: ["1st year", "2nd year", "3rd year", "4th year"][Math.floor(random() * 4)],
        [fieldIds.interests]: interests.length > 0 ? interests : [INTERESTS[0]],
      },
    };
  });
  if (registrations.length > 0) await prisma.registration.createMany({ data: registrations });
  return event;
}

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW_PRODUCTION !== "1") {
    throw new Error("Refusing to seed demo accounts with known passwords in production. Set SEED_ALLOW_PRODUCTION=1 to override.");
  }

  await upsertAccount(ADMIN.email, ADMIN.name, ADMIN.password, "ADMIN");

  let eventIndex = 0;
  for (const spec of ORGANIZATIONS) {
    const organization = await upsertAccount(spec.email, spec.name, DEMO_PASSWORD, "ORGANIZER", { description: spec.description, isActive: spec.isActive });
    // Remove this organization's earlier demo data so the seed can be re-run.
    await prisma.registration.deleteMany({ where: { event: { organizationId: organization.id } } });
    await prisma.event.deleteMany({ where: { organizationId: organization.id } });

    for (const eventSpec of spec.events) {
      await seedEvent(organization, eventSpec, eventIndex++);
      console.log(`  ${spec.name}: ${eventSpec.name} (${eventSpec.status}, ${eventSpec.registrations} registrations)`);
    }
  }

  console.log("\nSeed complete.");
  console.log(`  Organizer logins (password ${DEMO_PASSWORD}): ${ORGANIZATIONS.filter((org) => org.isActive !== false).map((org) => org.email).join(", ")}`);
  console.log(`  Admin login: ${ADMIN.email} / ${ADMIN.password}`);
  console.log("  Public event: /event/techfest-demo");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

/**
 * Seeds demo data: an organizer account, an admin account, and a published sample event with
 * a complete landing page, registration form, ticket categories and registrations.
 *
 * Run with `npm run db:seed`. Safe to run repeatedly: it resets only the demo accounts' own data.
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

import { landingPageConfigSchema, type LandingPageConfig } from "../src/lib/validations/landing-page";
import { generateRegistrationCode } from "../src/modules/registration/code";

const prisma = new PrismaClient();

const DEMO_ORGANIZER = { email: "demo@example.com", password: "Demo@12345", name: "Demo Events Club" } as const;
const DEMO_ADMIN = { email: "admin@example.com", password: "Admin@12345", name: "Convene Admin" } as const;
const DEMO_EVENT_SLUG = "techfest-demo";

const DAY_MS = 24 * 60 * 60 * 1000;
const BCRYPT_COST = 12;

function utcMidnight(daysFromNow: number): Date {
  const date = new Date(Date.now() + daysFromNow * DAY_MS);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function buildLandingPage(): LandingPageConfig {
  return landingPageConfigSchema.parse({
    template: "classic",
    hero: { heading: "TechFest Demo 2027", subheading: "Two days of talks, workshops and a 24-hour hackathon for students and builders.", imageUrl: "" },
    theme: { primaryColor: "#4f46e5", font: "sans", appearance: "light" },
    sections: [
      {
        id: "seed-about",
        type: "ABOUT",
        title: "About the Event",
        content: {
          body: "TechFest Demo brings together students, developers and founders for two days of learning and building. Attend expert talks, join hands-on workshops, and compete in our 24-hour hackathon.",
          highlights: ["20+ expert speakers", "Hands-on workshops", "24-hour hackathon with prizes", "Career fair with 15 companies"],
        },
      },
      {
        id: "seed-schedule",
        type: "SCHEDULE",
        title: "Event Schedule",
        content: {
          items: [
            { time: "09:00 AM", title: "Registration and welcome", description: "Collect your badge and grab some coffee." },
            { time: "10:00 AM", title: "Keynote: Building for the next billion users", description: "" },
            { time: "12:30 PM", title: "Lunch and networking", description: "" },
            { time: "02:00 PM", title: "Workshops (three parallel tracks)", description: "Web, mobile and machine learning." },
            { time: "06:00 PM", title: "Hackathon kick-off", description: "" },
          ],
        },
      },
      {
        id: "seed-speakers",
        type: "SPEAKERS",
        title: "Speakers / Guests",
        content: {
          items: [
            { name: "Asha Verma", role: "Staff Engineer, Northwind", bio: "Builds large-scale distributed systems and mentors early-career engineers.", imageUrl: "" },
            { name: "Rohan Mehta", role: "Founder, Lumen Labs", bio: "Two-time founder working on developer tools.", imageUrl: "" },
            { name: "Priya Nair", role: "ML Researcher", bio: "Works on applied machine learning for healthcare.", imageUrl: "" },
          ],
        },
      },
      {
        id: "seed-sponsors",
        type: "SPONSORS",
        title: "Sponsors",
        content: {
          items: [
            { name: "Northwind", websiteUrl: "https://example.com", logoUrl: "" },
            { name: "Lumen Labs", websiteUrl: "https://example.com", logoUrl: "" },
            { name: "Cloudwave", websiteUrl: "", logoUrl: "" },
          ],
        },
      },
      {
        id: "seed-venue",
        type: "VENUE",
        title: "Venue Details",
        content: { details: "City Convention Centre, Hall A\n12 Innovation Road, Bengaluru\nFree parking is available on site.", mapUrl: "https://maps.google.com" },
      },
      {
        id: "seed-faqs",
        type: "FAQS",
        title: "FAQs",
        content: {
          items: [
            { question: "Is registration free?", answer: "Yes. All tickets are free, but seats are limited, so register early." },
            { question: "Do I need to bring a laptop?", answer: "Bring one for the workshops and the hackathon. Talks need nothing." },
            { question: "Will food be provided?", answer: "Lunch and snacks are included for both days." },
          ],
        },
      },
      {
        id: "seed-contact",
        type: "CONTACT",
        title: "Contact Information",
        content: { email: DEMO_ORGANIZER.email, phone: "+919876543210", note: "Questions? We reply within one working day." },
      },
    ],
  });
}

async function resetOrganization(email: string, name: string, password: string, role: "ORGANIZER" | "ADMIN") {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  return prisma.organization.upsert({
    where: { email },
    create: { email, name, phone: "+919876543210", passwordHash, role, description: "Demo account created by the seed script." },
    update: { name, passwordHash, role, isActive: true },
  });
}

async function seedDemoEvent(organizationId: string) {
  // Delete this organization's previous demo data so the seed can be re-run.
  await prisma.registration.deleteMany({ where: { event: { organizationId } } });
  await prisma.event.deleteMany({ where: { organizationId } });

  const event = await prisma.event.create({
    data: {
      organizationId,
      name: "TechFest Demo 2027",
      slug: DEMO_EVENT_SLUG,
      description: "Two days of talks, workshops and a 24-hour hackathon for students and builders.",
      category: "Conference",
      date: utcMidnight(60),
      startTime: "09:00",
      endTime: "18:00",
      mode: "OFFLINE",
      venue: "City Convention Centre, Hall A, Bengaluru",
      organizerName: DEMO_ORGANIZER.name,
      contactEmail: DEMO_ORGANIZER.email,
      contactPhone: "+919876543210",
      status: "PUBLISHED",
      maxRegistrations: 150,
      registrationStart: new Date(Date.now() - 14 * DAY_MS),
      registrationEnd: new Date(Date.now() + 55 * DAY_MS),
    },
  });

  // A draft and a finished event so the dashboard lists show every state.
  await prisma.event.create({
    data: {
      organizationId,
      name: "Design Sprint Workshop (Draft)",
      slug: "design-sprint-draft",
      description: "A hands-on workshop on running a design sprint. Not published yet.",
      category: "Workshop",
      date: utcMidnight(90),
      startTime: "10:00",
      endTime: "16:00",
      mode: "ONLINE",
      organizerName: DEMO_ORGANIZER.name,
      contactEmail: DEMO_ORGANIZER.email,
      status: "DRAFT",
    },
  });
  await prisma.event.create({
    data: {
      organizationId,
      name: "Open Source Meetup (Past)",
      slug: "open-source-meetup-past",
      description: "A community meetup for open source contributors.",
      category: "Meetup",
      date: utcMidnight(-20),
      startTime: "17:00",
      endTime: "20:00",
      mode: "OFFLINE",
      venue: "Community Hub, Pune",
      organizerName: DEMO_ORGANIZER.name,
      contactEmail: DEMO_ORGANIZER.email,
      status: "CLOSED",
    },
  });

  const [general, student, vip] = await Promise.all(
    [
      { name: "General", quantity: 100 },
      { name: "Student Pass", quantity: 50 },
      { name: "VIP", quantity: 20 },
    ].map((category, position) => prisma.ticketCategory.create({ data: { eventId: event.id, position, ...category } })),
  );

  const fieldDefinitions: Prisma.FormFieldUncheckedCreateWithoutEventInput[] = [
    { label: "Full name", type: "SHORT_TEXT", required: true, presetKey: "fullName", position: 0 },
    { label: "Email", type: "EMAIL", required: true, presetKey: "email", position: 1 },
    { label: "Phone", type: "PHONE", required: false, presetKey: "phone", position: 2 },
    { label: "College / University", type: "SHORT_TEXT", required: false, presetKey: "college", position: 3 },
    { label: "Year of study", type: "DROPDOWN", required: false, presetKey: "yearOfStudy", options: ["1st year", "2nd year", "3rd year", "4th year", "Other"], position: 4 },
    { label: "Areas of interest", type: "CHECKBOX", required: false, options: ["Web", "Mobile", "AI / ML", "Cloud", "Design"], position: 5 },
  ];
  const fields = await Promise.all(fieldDefinitions.map((data) => prisma.formField.create({ data: { ...data, eventId: event.id } })));
  const byKey = Object.fromEntries(fields.map((field) => [field.label, field.id]));

  const landing = buildLandingPage();
  await prisma.landingPage.create({ data: { eventId: event.id, template: landing.template, hero: landing.hero, theme: landing.theme, sections: landing.sections } });

  const people = [
    ["Aarav Sharma", "aarav@example.com", general, 1], ["Diya Patel", "diya@example.com", student, 1], ["Kabir Singh", "kabir@example.com", general, 2],
    ["Meera Iyer", "meera@example.com", vip, 2], ["Ishaan Gupta", "ishaan@example.com", student, 3], ["Anaya Reddy", "anaya@example.com", general, 3],
    ["Vihaan Joshi", "vihaan@example.com", student, 4], ["Saanvi Rao", "saanvi@example.com", general, 5], ["Arjun Nair", "arjun@example.com", student, 5],
    ["Tara Menon", "tara@example.com", vip, 6], ["Neel Desai", "neel@example.com", general, 7], ["Riya Kapoor", "riya@example.com", student, 8],
  ] as const;

  for (const [index, [fullName, email, category, daysAgo]] of people.entries()) {
    await prisma.registration.create({
      data: {
        registrationCode: generateRegistrationCode(),
        eventId: event.id,
        ticketCategoryId: category.id,
        fullName,
        email,
        phone: `98765432${String(index).padStart(2, "0")}`,
        createdAt: new Date(Date.now() - daysAgo * DAY_MS - index * 60 * 60 * 1000),
        answers: {
          [byKey["Full name"]]: fullName,
          [byKey["Email"]]: email,
          [byKey["Phone"]]: `98765432${String(index).padStart(2, "0")}`,
          [byKey["College / University"]]: index % 2 === 0 ? "City Institute of Technology" : "State University",
          [byKey["Year of study"]]: ["1st year", "2nd year", "3rd year", "4th year"][index % 4],
          [byKey["Areas of interest"]]: index % 3 === 0 ? ["Web", "Cloud"] : ["AI / ML"],
        },
      },
    });
  }
  return event;
}

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW_PRODUCTION !== "1") {
    throw new Error("Refusing to seed demo accounts with known passwords in production. Set SEED_ALLOW_PRODUCTION=1 to override.");
  }

  const organizer = await resetOrganization(DEMO_ORGANIZER.email, DEMO_ORGANIZER.name, DEMO_ORGANIZER.password, "ORGANIZER");
  await resetOrganization(DEMO_ADMIN.email, DEMO_ADMIN.name, DEMO_ADMIN.password, "ADMIN");
  const event = await seedDemoEvent(organizer.id);

  console.log("Seed complete.");
  console.log(`  Organizer login: ${DEMO_ORGANIZER.email} / ${DEMO_ORGANIZER.password}`);
  console.log(`  Admin login:     ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}`);
  console.log(`  Public event:    /event/${event.slug}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

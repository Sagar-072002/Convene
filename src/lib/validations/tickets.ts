import { z } from "zod";

export const MAX_TICKET_CATEGORIES = 10;

export const ticketCategorySchema = z.object({
  id: z.string().min(8).max(64),
  name: z.string().trim().min(1, "Every ticket category needs a name").max(60, "Keep category names under 60 characters"),
  quantity: z
    .number("Enter a quantity for every category")
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(100000, "Quantity is too large"),
});

export const ticketSettingsSchema = z
  .object({
    maxRegistrations: z.number().int("Maximum registrations must be a whole number").min(1, "Maximum registrations must be at least 1").max(1000000).nullable(),
    registrationStart: z.iso.datetime("Enter a valid start date").nullable(),
    registrationEnd: z.iso.datetime("Enter a valid end date").nullable(),
  })
  .refine(
    ({ registrationStart, registrationEnd }) => !registrationStart || !registrationEnd || Date.parse(registrationEnd) > Date.parse(registrationStart),
    { path: ["registrationEnd"], message: "Registration must end after it starts" },
  );

export const ticketsPayloadSchema = z
  .object({
    settings: ticketSettingsSchema,
    categories: z.array(ticketCategorySchema).min(1, "Add at least one ticket category").max(MAX_TICKET_CATEGORIES, `At most ${MAX_TICKET_CATEGORIES} categories`),
  })
  .superRefine(({ categories }, context) => {
    const names = categories.map((category) => category.name.toLowerCase());
    if (new Set(names).size !== names.length) {
      context.addIssue({ code: "custom", path: ["categories"], message: "Ticket category names must be unique" });
    }
    if (new Set(categories.map((category) => category.id)).size !== categories.length) {
      context.addIssue({ code: "custom", path: ["categories"], message: "Duplicate category ids" });
    }
  });

export type TicketCategoryInput = z.infer<typeof ticketCategorySchema>;
export type TicketSettingsInput = z.infer<typeof ticketSettingsSchema>;
export type TicketsPayload = z.infer<typeof ticketsPayloadSchema>;

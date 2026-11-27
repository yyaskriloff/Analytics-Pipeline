import { z } from "zod";

/** Shared fields present on every analytics event. */
export const eventEnvelopeFields = {
  event_id: z.string().min(1),
  occurred_at: z.string().datetime({ offset: true }),
  user_id: z.string().min(1),
  session_id: z.string().min(1),
  schema_version: z.literal(1),
} as const;

export const EventTypeSchema = z.enum([
  "page_view",
  "product_view",
  "add_to_cart",
  "purchase",
]);

export type EventType = z.infer<typeof EventTypeSchema>;

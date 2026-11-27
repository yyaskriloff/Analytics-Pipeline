import { z } from "zod";
import { eventEnvelopeFields } from "./envelope.js";

export const PageViewPropertiesSchema = z.object({
  path: z.string().min(1),
  referrer: z.string().optional(),
});

export const ProductViewPropertiesSchema = z.object({
  product_id: z.string().min(1),
  category: z.string().min(1),
  name: z.string().min(1).optional(),
  price: z.number().nonnegative().optional(),
});

export const AddToCartPropertiesSchema = z.object({
  product_id: z.string().min(1),
  category: z.string().min(1),
  quantity: z.number().int().positive(),
  price: z.number().nonnegative(),
});

export const PurchasePropertiesSchema = z.object({
  order_id: z.string().min(1),
  product_id: z.string().min(1),
  category: z.string().min(1),
  quantity: z.number().int().positive(),
  revenue: z.number().nonnegative(),
  currency: z.string().length(3).default("USD"),
});

export const PageViewEventSchema = z.object({
  ...eventEnvelopeFields,
  event_type: z.literal("page_view"),
  properties: PageViewPropertiesSchema,
});

export const ProductViewEventSchema = z.object({
  ...eventEnvelopeFields,
  event_type: z.literal("product_view"),
  properties: ProductViewPropertiesSchema,
});

export const AddToCartEventSchema = z.object({
  ...eventEnvelopeFields,
  event_type: z.literal("add_to_cart"),
  properties: AddToCartPropertiesSchema,
});

export const PurchaseEventSchema = z.object({
  ...eventEnvelopeFields,
  event_type: z.literal("purchase"),
  properties: PurchasePropertiesSchema,
});

/** Discriminated union of all supported event types. */
export const AnalyticsEventSchema = z.discriminatedUnion("event_type", [
  PageViewEventSchema,
  ProductViewEventSchema,
  AddToCartEventSchema,
  PurchaseEventSchema,
]);

export type PageViewEvent = z.infer<typeof PageViewEventSchema>;
export type ProductViewEvent = z.infer<typeof ProductViewEventSchema>;
export type AddToCartEvent = z.infer<typeof AddToCartEventSchema>;
export type PurchaseEvent = z.infer<typeof PurchaseEventSchema>;
export type AnalyticsEvent = z.infer<typeof AnalyticsEventSchema>;

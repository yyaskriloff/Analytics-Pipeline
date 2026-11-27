import { AnalyticsEventSchema, type AnalyticsEvent } from "./events.js";

/** Parse unknown input into a typed analytics event. Throws on invalid data. */
export function parseAnalyticsEvent(input: unknown): AnalyticsEvent {
  return AnalyticsEventSchema.parse(input);
}

/** Soft-parse unknown input; returns success/error without throwing. */
export function safeParseAnalyticsEvent(input: unknown) {
  return AnalyticsEventSchema.safeParse(input);
}

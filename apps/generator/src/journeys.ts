import type { AnalyticsEvent } from "@analytics/event-schemas";
import {
  productPath,
  randomCategoryPath,
  randomProduct,
  type Product,
} from "./catalog.js";
import { newEventId, newOrderId, newSessionId } from "./ids.js";
import type { SimulatedUser } from "./users.js";

export type JourneyOptions = {
  purchaseProbability: number;
  addToCartProbability: number;
};

function nowIso(offsetMs = 0): string {
  return new Date(Date.now() + offsetMs).toISOString();
}

function envelope(user: SimulatedUser, sessionId: string, offsetMs: number) {
  return {
    event_id: newEventId(),
    occurred_at: nowIso(offsetMs),
    user_id: user.user_id,
    session_id: sessionId,
    schema_version: 1 as const,
  };
}

/**
 * Builds a realistic browse → view → (optional cart) → (optional purchase) journey.
 */
export function generateJourney(
  user: SimulatedUser,
  options: JourneyOptions,
): AnalyticsEvent[] {
  const sessionId = newSessionId();
  const events: AnalyticsEvent[] = [];
  let t = 0;

  events.push({
    ...envelope(user, sessionId, t),
    event_type: "page_view",
    properties: {
      path: Math.random() < 0.5 ? "/" : randomCategoryPath(),
      referrer: Math.random() < 0.4 ? "https://google.com" : undefined,
    },
  });

  t += 1_000 + Math.floor(Math.random() * 2_000);

  const viewed: Product[] = [];
  const viewCount = 1 + Math.floor(Math.random() * 3);

  for (let i = 0; i < viewCount; i++) {
    const product = randomProduct();
    viewed.push(product);

    events.push({
      ...envelope(user, sessionId, t),
      event_type: "page_view",
      properties: { path: productPath(product) },
    });
    t += 500 + Math.floor(Math.random() * 1_500);

    events.push({
      ...envelope(user, sessionId, t),
      event_type: "product_view",
      properties: {
        product_id: product.product_id,
        category: product.category,
        name: product.name,
        price: product.price,
      },
    });
    t += 1_000 + Math.floor(Math.random() * 3_000);
  }

  const cartCandidate =
    viewed[Math.floor(Math.random() * viewed.length)] ?? randomProduct();

  if (Math.random() < options.addToCartProbability) {
    const quantity = 1 + Math.floor(Math.random() * 2);

    events.push({
      ...envelope(user, sessionId, t),
      event_type: "add_to_cart",
      properties: {
        product_id: cartCandidate.product_id,
        category: cartCandidate.category,
        quantity,
        price: cartCandidate.price,
      },
    });
    t += 2_000 + Math.floor(Math.random() * 4_000);

    if (Math.random() < options.purchaseProbability) {
      events.push({
        ...envelope(user, sessionId, t),
        event_type: "purchase",
        properties: {
          order_id: newOrderId(),
          product_id: cartCandidate.product_id,
          category: cartCandidate.category,
          quantity,
          revenue: Number((cartCandidate.price * quantity).toFixed(2)),
          currency: "USD",
        },
      });
    }
  }

  return events;
}

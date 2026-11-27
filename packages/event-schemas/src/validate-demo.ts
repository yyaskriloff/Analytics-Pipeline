import { parseAnalyticsEvent, safeParseAnalyticsEvent } from "./parse.js";
import type { AnalyticsEvent } from "./events.js";

const samples: AnalyticsEvent[] = [
  {
    event_id: "evt_page_001",
    event_type: "page_view",
    occurred_at: "2026-11-27T12:30:00.000Z",
    user_id: "user_123",
    session_id: "session_456",
    schema_version: 1,
    properties: {
      path: "/home",
      referrer: "https://google.com",
    },
  },
  {
    event_id: "evt_product_001",
    event_type: "product_view",
    occurred_at: "2026-11-27T12:30:05.000Z",
    user_id: "user_123",
    session_id: "session_456",
    schema_version: 1,
    properties: {
      product_id: "product_789",
      category: "electronics",
      name: "Wireless Headphones",
      price: 129.99,
    },
  },
  {
    event_id: "evt_cart_001",
    event_type: "add_to_cart",
    occurred_at: "2026-11-27T12:30:20.000Z",
    user_id: "user_123",
    session_id: "session_456",
    schema_version: 1,
    properties: {
      product_id: "product_789",
      category: "electronics",
      quantity: 1,
      price: 129.99,
    },
  },
  {
    event_id: "evt_purchase_001",
    event_type: "purchase",
    occurred_at: "2026-11-27T12:31:00.000Z",
    user_id: "user_123",
    session_id: "session_456",
    schema_version: 1,
    properties: {
      order_id: "order_42",
      product_id: "product_789",
      category: "electronics",
      quantity: 1,
      revenue: 129.99,
      currency: "USD",
    },
  },
];

console.log("Validating sample events...\n");

for (const sample of samples) {
  const parsed = parseAnalyticsEvent(sample);
  console.log(`✓ ${parsed.event_type.padEnd(14)} ${parsed.event_id}`);
}

const invalid = safeParseAnalyticsEvent({
  event_id: "evt_bad",
  event_type: "product_view",
  occurred_at: "not-a-date",
  user_id: "user_123",
  session_id: "session_456",
  schema_version: 1,
  properties: { product_id: "p1" },
});

if (!invalid.success) {
  console.log("\n✓ Invalid event correctly rejected");
  console.log(`  ${invalid.error.issues[0]?.message ?? "validation failed"}`);
} else {
  throw new Error("Expected invalid event to fail validation");
}

console.log("\nAll four event types construct and validate successfully.");

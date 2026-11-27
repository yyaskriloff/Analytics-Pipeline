/** Shared utilities, configuration, and types for the analytics pipeline. */

export const KAFKA_TOPIC_EVENTS = "ecommerce.events" as const;

export type KafkaTopic = typeof KAFKA_TOPIC_EVENTS;

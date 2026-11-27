function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid ${name}=${raw}`);
  }
  return value;
}

function floatEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid ${name}=${raw}`);
  }
  return value;
}

export const config = {
  users: intEnv("USERS", 1000),
  eventsPerSecond: floatEnv("EVENTS_PER_SECOND", 100),
  purchaseProbability: floatEnv("PURCHASE_PROBABILITY", 0.05),
  addToCartProbability: floatEnv("ADD_TO_CART_PROBABILITY", 0.25),
  kafkaBrokers: (process.env.KAFKA_BROKERS ?? "localhost:19092").split(","),
  kafkaClientId: process.env.KAFKA_CLIENT_ID ?? "analytics-generator",
} as const;

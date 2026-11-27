import { config } from "./config.js";
import { createUserPool, pickUser } from "./users.js";
import { generateJourney } from "./journeys.js";
import { createProducer, publishEvents } from "./producer.js";

async function main(): Promise<void> {
  console.log("Event generator starting");
  console.log(
    JSON.stringify(
      {
        users: config.users,
        eventsPerSecond: config.eventsPerSecond,
        purchaseProbability: config.purchaseProbability,
        addToCartProbability: config.addToCartProbability,
        brokers: config.kafkaBrokers,
      },
      null,
      2,
    ),
  );

  const users = createUserPool(config.users);
  const { producer, topic, disconnect } = await createProducer({
    brokers: config.kafkaBrokers,
    clientId: config.kafkaClientId,
  });

  let published = 0;
  let running = true;

  const shutdown = async (signal: string) => {
    if (!running) return;
    running = false;
    console.log(`\nReceived ${signal}, shutting down...`);
    await disconnect();
    console.log(`Published ${published} events total. Bye.`);
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  // Accumulate a fractional event budget each tick so throughput ≈ EVENTS_PER_SECOND.
  let eventBudget = 0;
  const tickMs = 100;

  console.log(`Publishing to topic "${topic}" (Ctrl+C to stop)\n`);

  while (running) {
    eventBudget += (config.eventsPerSecond * tickMs) / 1000;

    while (running && eventBudget >= 1) {
      const journey = generateJourney(pickUser(users), {
        purchaseProbability: config.purchaseProbability,
        addToCartProbability: config.addToCartProbability,
      });

      if (journey.length === 0) break;

      // Keep sessions together; wait if the next journey would overshoot a lot.
      if (journey.length > eventBudget + 5) break;

      await publishEvents(producer, topic, journey);
      published += journey.length;
      eventBudget -= journey.length;

      const last = journey[journey.length - 1]!;
      if (published % 50 < journey.length) {
        console.log(
          `published=${published} last=${last.event_type} user=${last.user_id}`,
        );
      }
    }

    await sleep(tickMs);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main().catch((error) => {
  console.error("Generator failed:", error);
  process.exit(1);
});

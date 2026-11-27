import { Kafka, Partitioners, logLevel, type Producer } from "kafkajs";
import { KAFKA_TOPIC_EVENTS } from "@analytics/shared";
import type { AnalyticsEvent } from "@analytics/event-schemas";
import { parseAnalyticsEvent } from "@analytics/event-schemas";

export type ProducerConfig = {
  brokers: string[];
  clientId: string;
};

export async function createProducer(cfg: ProducerConfig): Promise<{
  producer: Producer;
  topic: string;
  disconnect: () => Promise<void>;
}> {
  const kafka = new Kafka({
    clientId: cfg.clientId,
    brokers: cfg.brokers,
    logLevel: logLevel.WARN,
    retry: { retries: 8 },
  });

  const admin = kafka.admin();
  const producer = kafka.producer({
    allowAutoTopicCreation: true,
    createPartitioner: Partitioners.DefaultPartitioner,
  });

  await admin.connect();
  try {
    const existing = await admin.listTopics();
    if (!existing.includes(KAFKA_TOPIC_EVENTS)) {
      await admin.createTopics({
        topics: [{ topic: KAFKA_TOPIC_EVENTS, numPartitions: 3, replicationFactor: 1 }],
        waitForLeaders: true,
      });
      console.log(`Created topic ${KAFKA_TOPIC_EVENTS}`);
    }
  } finally {
    await admin.disconnect();
  }

  await producer.connect();
  console.log(`Connected to Kafka at ${cfg.brokers.join(", ")}`);

  return {
    producer,
    topic: KAFKA_TOPIC_EVENTS,
    disconnect: async () => {
      await producer.disconnect();
    },
  };
}

export async function publishEvents(
  producer: Producer,
  topic: string,
  events: AnalyticsEvent[],
): Promise<void> {
  const messages = events.map((event) => {
    const validated = parseAnalyticsEvent(event);
    return {
      key: validated.user_id,
      value: JSON.stringify(validated),
      headers: {
        event_type: validated.event_type,
        schema_version: String(validated.schema_version),
      },
    };
  });

  await producer.send({ topic, messages });
}

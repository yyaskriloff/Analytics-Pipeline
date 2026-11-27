# Building an Event-Driven Analytics Pipeline

## Project Overview

Build a small e-commerce analytics platform to learn how to generate, ingest, process, store, and visualize event data using a modern data pipeline.

The project will simulate users interacting with an online store. Their activity will generate events that flow through a message broker, get processed by an ETL worker, and eventually land in ClickHouse for analytical queries.

The final result will be a live analytics dashboard displaying traffic, user activity, purchases, revenue, and conversion rates.

### Learning objectives

By completing this project, you'll gain practical experience with:

- Event generation and event schemas
- Message brokers and streaming ingestion
- Kafka topics, partitions, offsets, and consumer groups
- ETL processing and data enrichment
- Batch processing and bulk inserts
- ClickHouse data modeling and querying
- Data aggregation and materialized views
- Idempotency and duplicate handling
- Historical data replay and backfilling
- Data pipeline monitoring and reliability

---

# 1. Technology Stack

Use one language throughout the application layer: TypeScript running on regular Node.js.

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Language | TypeScript |
| Package manager | npm |
| Event generator | Node.js |
| Message broker | Redpanda |
| Kafka client | KafkaJS |
| ETL worker | Node.js |
| Event validation | Zod |
| Analytics database | ClickHouse |
| ClickHouse client | @clickhouse/client |
| Dashboard | Metabase |
| Infrastructure | Docker Compose |

### Why these technologies?

**Redpanda:** Kafka-compatible message broker that provides a relatively simple way to experiment with streaming infrastructure.

**KafkaJS:** Node.js client for producing and consuming Kafka messages.

**ClickHouse:** Column-oriented analytical database designed for high-volume analytical queries.

**Metabase:** Lets us build dashboards without spending time developing a custom frontend.

**Zod:** Provides runtime validation of incoming events.

---

# 2. High-Level Architecture

The application will consist of three Node.js services and three infrastructure services.

```text
                   NODE.JS APPLICATIONS

    ┌──────────────────────────────┐
    │       Event Generator        │
    │                              │
    │ Simulates users and activity │
    └──────────────┬───────────────┘
                   │
                   ▼
    ┌──────────────────────────────┐
    │          Redpanda            │
    │                              │
    │       Kafka-compatible       │
    │        Message Broker        │
    └──────────────┬───────────────┘
                   │
                   ▼
    ┌──────────────────────────────┐
    │          ETL Worker          │
    │                              │
    │  Validate                    │
    │  Transform                   │
    │  Enrich                      │
    │  Batch                       │
    └──────────────┬───────────────┘
                   │
                   ▼
    ┌──────────────────────────────┐
    │          ClickHouse          │
    │                              │
    │  Raw Events                  │
    │  Processed Events            │
    │  Aggregated Metrics          │
    └──────────────┬───────────────┘
                   │
                   ▼
    ┌──────────────────────────────┐
    │           Metabase           │
    │                              │
    │       Analytics Dashboard    │
    └──────────────────────────────┘
```

The important distinction is that the event generator doesn't communicate directly with ClickHouse.

It publishes events to the message broker. The ETL worker is responsible for consuming and processing those events.

This separation allows us to scale ingestion and processing independently.

---

# 3. Project Structure

Create the following repository:

```text
analytics-playground/
│
├── apps/
│   ├── generator/
│   │   └── src/
│   │
│   └── etl-worker/
│       └── src/
│
├── packages/
│   ├── event-schemas/
│   │   └── src/
│   │
│   └── shared/
│       └── src/
│
├── infrastructure/
│   └── docker-compose.yml
│
├── clickhouse/
│   └── migrations/
│
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

### Responsibilities

**generator**

Simulates user activity and publishes events to Redpanda.

**etl-worker**

Consumes events, validates them, transforms them, and writes them to ClickHouse.

**event-schemas**

Contains shared event definitions and Zod schemas.

**shared**

Common utilities, configuration, and types.

**clickhouse/migrations**

Database schema definitions and migrations.

---

# 4. Set Up the Infrastructure

Start by getting the infrastructure running before writing any application code.

Create a Docker Compose configuration with:

1. Redpanda
2. ClickHouse
3. Metabase

Use persistent Docker volumes for ClickHouse and Redpanda so that restarting containers doesn't destroy your data.

### Verify the infrastructure

Once everything is running:

- Access the Redpanda console.
- Verify that you can connect to the Kafka broker.
- Access the ClickHouse HTTP interface.
- Execute a basic SQL query.
- Access the Metabase setup screen.

**Milestone:** All infrastructure services are running and accessible.

Don't move on until you can connect to ClickHouse from outside the container.

---

# 5. Define the Event Schema

Before generating events, establish a common event envelope.

All events should share a common structure.

Example:

```json
{
  "event_id": "evt_12345",
  "event_type": "product_view",
  "occurred_at": "2026-11-27T12:30:00.000Z",
  "user_id": "user_123",
  "session_id": "session_456",
  "schema_version": 1,
  "properties": {
    "product_id": "product_789",
    "category": "electronics"
  }
}
```

### Common fields

| Field | Description |
|---|---|
| event_id | Unique event identifier |
| event_type | Type of event |
| occurred_at | When the event happened |
| user_id | User associated with event |
| session_id | User session |
| schema_version | Version of the event schema |
| properties | Event-specific information |

### Event types

Start with four events:

| Event | Description |
|---|---|
| page_view | User visits a page |
| product_view | User views a product |
| add_to_cart | User adds a product to cart |
| purchase | User completes a purchase |

Use Zod to define and validate the event schemas.

**Important:** Keep the common envelope consistent while allowing different properties for each event type.

**Milestone:** You can construct and validate all four event types using the shared schema package.

---

# 6. Build the Event Generator

The generator simulates an e-commerce application.

It should generate realistic user journeys rather than completely random events.

For example:

```text
User 123
   │
   ├── page_view
   │
   ├── product_view
   │
   ├── add_to_cart
   │
   └── purchase
```

### Generator responsibilities

- Generate simulated users.
- Generate user sessions.
- Simulate browsing behavior.
- Generate product views.
- Generate cart activity.
- Generate purchases.
- Publish events to Redpanda.

### Configuration

Make the generator configurable:

```text
USERS=1000
EVENTS_PER_SECOND=100
PURCHASE_PROBABILITY=0.05
```

These are initial simulation parameters, not strict requirements.

### Implementation

1. Create a simulated product catalog.
2. Create a pool of simulated users.
3. Generate user sessions.
4. Generate events based on user behavior.
5. Assign unique event IDs.
6. Validate generated events.
7. Publish events to Redpanda.

Use a single Kafka topic initially:

`ecommerce.events`

Later, experiment with separating event types into different topics.

**Milestone:** You can run the generator and watch events appear in Redpanda.

---

# 7. Understand the Message Broker

Before building the ETL worker, spend some time understanding Redpanda.

Experiment with:

- Topics
- Partitions
- Producers
- Consumers
- Consumer groups
- Offsets
- Message retention

### Exercises

1. Create a topic with multiple partitions.
2. Publish events to it.
3. Create a consumer that prints events.
4. Start two consumers in the same consumer group.
5. Observe how partitions are distributed.
6. Stop and restart a consumer.
7. Observe what happens to its offsets.

Understand the difference between publishing a message and successfully processing a message.

This becomes particularly important when designing reliable data pipelines.

**Milestone:** You understand how events move through Redpanda and how consumers track their progress.

---

# 8. Build the ETL Worker

This is the most important application in the project.

The worker consumes events from Redpanda and processes them before inserting them into ClickHouse.

### ETL responsibilities

**Extract**

- Subscribe to the event topic.
- Consume events.
- Deserialize messages.
- Collect events into batches.

**Transform**

- Validate event schemas.
- Normalize timestamps.
- Validate required fields.
- Enrich events with product information.
- Extract event-specific properties.
- Calculate derived values.
- Handle invalid events.

**Load**

- Insert original events into the raw events table.
- Insert transformed events into the analytics events table.
- Update or populate aggregate data.

### Batching

Don't insert one event at a time.

Accumulate events into batches and insert them using ClickHouse's bulk insert functionality.

Start with configurable batch settings:

```text
BATCH_SIZE=1000
BATCH_INTERVAL_MS=1000
```

Flush when either threshold is reached.

### Error handling

Implement:

- Invalid event handling
- Retry logic
- Failed insert handling
- Graceful shutdown
- Logging
- Consumer offset management

Initially, use at-least-once processing semantics.

Only commit Kafka offsets after the corresponding ClickHouse writes have succeeded.

Be aware that ClickHouse writes and Kafka offset commits aren't one atomic transaction. A crash between those operations can cause an event to be processed again.

We'll address duplicate handling in a later milestone.

**Milestone:** Events flow from Redpanda through your ETL worker into ClickHouse.

---

# 9. Design the ClickHouse Database

Start with three tables.

### Table 1: raw_events

Stores the original event payload.

Suggested columns:

- event_id
- event_type
- occurred_at
- ingested_at
- payload (JSON)

The objective is to preserve the original event so that you can reprocess it later.

### Table 2: events

Stores validated and transformed events.

Suggested columns:

- event_id
- event_type
- occurred_at
- ingested_at
- user_id
- session_id
- product_id
- category
- revenue

Use appropriate ClickHouse types, including DateTime64, UUID or String identifiers, and numeric types for monetary values.

### Table 3: hourly_metrics

Stores pre-aggregated analytics.

Suggested metrics:

- Total page views
- Unique visitors
- Product views
- Add-to-cart count
- Purchases
- Revenue

Group by hour.

### ClickHouse concepts to explore

As you build these tables, learn:

1. MergeTree
2. ReplacingMergeTree
3. Partitioning
4. ORDER BY and primary indexes
5. Materialized views
6. Aggregate functions
7. Aggregate states
8. TTL policies

Start with MergeTree. Don't prematurely introduce complicated table engines.

**Milestone:** You can query raw events, transformed events, and aggregate metrics independently.

---

# 10. Implement Aggregations

Once events are landing in ClickHouse, build analytical queries.

Start with ordinary SQL queries before introducing materialized views.

Examples:

### Total revenue

```sql
SELECT sum(revenue)
FROM events
WHERE event_type = 'purchase';
```

### Unique visitors

```sql
SELECT uniqExact(user_id)
FROM events;
```

### Events per hour

```sql
SELECT
    toStartOfHour(occurred_at) AS hour,
    count() AS total_events
FROM events
GROUP BY hour
ORDER BY hour;
```

### Purchases by product

```sql
SELECT
    product_id,
    count() AS purchases,
    sum(revenue) AS revenue
FROM events
WHERE event_type = 'purchase'
GROUP BY product_id
ORDER BY revenue DESC;
```

After these queries work, experiment with materialized views and aggregate tables.

Compare the performance of querying raw event data against querying pre-aggregated data.

**Milestone:** You can calculate useful analytics directly from ClickHouse.

---

# 11. Build the Dashboard

Connect Metabase to ClickHouse.

Create a dashboard called E-commerce Analytics.

### Overview

- Total revenue
- Total purchases
- Unique visitors
- Average order value
- Conversion rate

### Traffic

- Visitors over time
- Page views over time
- Sessions over time
- Events per hour

### Sales

- Revenue over time
- Purchases over time
- Best-selling products
- Revenue by category

### Conversion funnel

```text
Page Views
    │
    ▼
Product Views
    │
    ▼
Add to Cart
    │
    ▼
Purchases
```

Add time filters and configure the dashboard to refresh periodically.

**Milestone:** You have a working dashboard that updates as the generator produces new events.

---

# 12. Reliability and Failure Testing

Once the entire pipeline works, deliberately break it.

This is where you'll learn the difference between a working demo and a reliable data pipeline.

### Exercise 1: Duplicate events

Publish the same event multiple times.

Observe what happens to your counts and revenue.

Implement a deduplication strategy and understand the limitations of ClickHouse's eventual background merges.

### Exercise 2: Worker downtime

Stop the ETL worker while the generator continues publishing events.

Restart the worker.

Verify that it resumes processing from its committed Kafka offsets.

### Exercise 3: Invalid events

Generate malformed events.

Ensure they don't crash the worker or silently disappear.

Introduce a dead-letter topic for events that cannot be processed.

### Exercise 4: Out-of-order events

Publish events with timestamps that don't match their arrival order.

Verify that your analytics use event occurrence time rather than ingestion time.

### Exercise 5: Historical replay

Stop the generator and replay previously stored raw events through a new version of your ETL logic.

Verify that you can rebuild your analytics tables.

### Exercise 6: Schema evolution

Introduce a new event type or add a field to an existing event.

Explore how schema versions and backward compatibility affect your pipeline.

---

# 13. Final Architecture

By the end, you should have:

```text
                    EVENT GENERATOR
                           │
                           ▼
                        REDPANDA
                           │
                           ▼
                        ETL WORKER
                           │
                  ┌────────┴────────┐
                  ▼                 ▼
             RAW EVENTS        TRANSFORMED EVENTS
                  │                 │
                  │                 ▼
                  │            AGGREGATIONS
                  │                 │
                  └────────┬────────┘
                           ▼
                       CLICKHOUSE
                           │
                           ▼
                        METABASE
                           │
                           ▼
                    LIVE DASHBOARD
```

The raw event store gives you the ability to replay and reprocess data, while the transformed tables and aggregations provide efficient analytical queries.

---

# 14. Definition of Done

The project is complete when you can:

- [ ] Start the entire infrastructure with Docker Compose.
- [ ] Generate realistic simulated user activity.
- [ ] Publish events to Redpanda.
- [ ] Consume events with a Node.js worker.
- [ ] Validate and transform incoming events.
- [ ] Batch insert events into ClickHouse.
- [ ] Query raw and transformed events.
- [ ] Build analytical aggregations.
- [ ] Display analytics in Metabase.
- [ ] Recover from worker downtime.
- [ ] Handle duplicate and malformed events.
- [ ] Replay historical events.
- [ ] Evolve event schemas without losing historical data.

## Implementation Philosophy

Keep the project intentionally small.

Don't introduce Airflow, Spark, Flink, Kubernetes, or additional orchestration infrastructure.

The objective isn't to build a production-scale analytics platform. It's to understand the fundamental concepts and get hands-on experience with the technologies.

Build each component independently, verify it works, and then connect it to the next component.

By the end, you should have a practical understanding of the complete event ingestion, ETL, analytical storage, and visualization lifecycle.
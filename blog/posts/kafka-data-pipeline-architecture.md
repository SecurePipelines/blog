---
title: "Data Pipeline Architecture with Apache Kafka"
author: "DevCloudX Team"
date: "2026-03-23"
category: "Automation"
excerpt: "Build scalable event streaming pipelines with Kafka"
tags: ["kafka", "data-pipeline", "streaming", "automation"]
slug: "kafka-data-pipeline-architecture"
---

# Data Pipeline Architecture with Apache Kafka

Apache Kafka provides distributed event streaming for building real-time pipelines.

## Architecture

### Components
```
Producers → Kafka Brokers → Consumers
              ├→ Topics
              ├→ Partitions
              └→ Consumer Groups
```

## Topics and Partitions

### Setup
```bash
# Create topic with 3 partitions
kafka-topics --create \
  --bootstrap-server localhost:9092 \
  --topic user-events \
  --partitions 3 \
  --replication-factor 3
```

### Partitioning Strategy
```
Key-based partitioning:
- Same key → same partition
- Guarantees ordering per key
- Example: user_id as key
```

## Producer Implementation

```python
from kafka import KafkaProducer
import json

producer = KafkaProducer(
    bootstrap_servers=['localhost:9092'],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

# Send event
producer.send(
    'user-events',
    key='user-123'.encode(),
    value={
        'event': 'purchase',
        'amount': 99.99,
        'timestamp': '2024-03-23T10:30:00Z'
    }
)

producer.flush()
```

## Consumer Implementation

```python
from kafka import KafkaConsumer
import json

consumer = KafkaConsumer(
    'user-events',
    bootstrap_servers=['localhost:9092'],
    group_id='analytics-group',
    value_deserializer=lambda m: json.loads(m.decode('utf-8')),
    auto_offset_reset='earliest'
)

for message in consumer:
    process_event(message.value)
```

## Stream Processing

### Kafka Streams
```java
StreamsBuilder builder = new StreamsBuilder();

builder
    .stream("user-events")
    .filter((key, event) -> event.getAmount() > 100)
    .to("high-value-events");

KafkaStreams topology = new KafkaStreams(
    builder.build(),
    properties
);

topology.start();
```

### Aggregation
```python
from kafka import KafkaProducer, KafkaConsumer
from collections import defaultdict
import time

# Aggregate purchase amounts per user per minute
windows = defaultdict(lambda: {'amount': 0, 'count': 0})

for message in consumer:
    user_id = message.key.decode()
    event = message.value
    
    # Window key: user + minute
    window_key = f"{user_id}_{int(time.time() / 60)}"
    
    windows[window_key]['amount'] += event['amount']
    windows[window_key]['count'] += 1
```

## Scaling Considerations

### Consumer Groups
```
Parallel processing:
- Consumer 1: Processes partition 0
- Consumer 2: Processes partition 1
- Consumer 3: Processes partition 2

Scalability: Add consumers = add parallelism
```

### Retention
```
Default: 7 days
Configurable per topic:
- High volume topics: 1 day
- Critical topics: 30 days
- Archive: Send to S3
```

## Best Practices

1. **Idempotent producers** - Avoid duplicates
2. **Unique consumer group IDs** - Avoid conflicts
3. **Monitor lag** - Ensure processing keeps up
4. **Schema registry** - Version message formats
5. **Disaster recovery** - Backup critical topics

## Common Patterns

### Event Sourcing
```
All changes as events → Event log
Rebuild state from events
```

### CQRS (Command Query Responsibility Segregation)
```
Commands → Event stream → Read models
          Write DB      Query DB
```

## Conclusion

Kafka provides foundation for:
- Real-time analytics
- Event-driven architecture
- Distributed pipelines
- Event sourcing

Essential for modern data platforms.

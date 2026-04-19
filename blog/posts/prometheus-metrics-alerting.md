---
title: "Prometheus Metrics and Alerting Strategy"
author: "DevCloudX Team"
date: "2026-04-02"
category: "DevOps"
excerpt: "Design and implement Prometheus monitoring and alerting"
tags: ["prometheus", "monitoring", "devops", "metrics"]
slug: "prometheus-metrics-alerting"
---

# Prometheus Metrics and Alerting Strategy

Prometheus provides time-series metrics collection with powerful alerting capabilities.

## Metric Types

### Counter
```
Increases monotonically
Example: Total requests, errors, logins
PromQL: rate(requests_total[5m])
```

### Gauge
```
Can go up or down
Example: CPU usage, memory, active connections
PromQL: node_memory_MemFree_bytes
```

### Histogram
```
Distribution of values
Example: Request latency, response size
PromQL: histogram_quantile(0.95, request_duration_seconds)
```

### Summary
```
Distribution with percentiles
Example: Response time quantiles
PromQL: request_duration_seconds{quantile="0.99"}
```

## Instrumentation

### Python Example
```python
from prometheus_client import Counter, Gauge, Histogram, start_http_server

# Counter: Total requests
requests_total = Counter(
    'http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint']
)

# Gauge: Active connections
active_connections = Gauge('active_connections', 'Active connections')

# Histogram: Request latency
request_duration = Histogram(
    'request_duration_seconds',
    'Request latency',
    ['method']
)

# Usage
requests_total.labels(method='GET', endpoint='/api/users').inc()
active_connections.set(42)

with request_duration.labels(method='GET').time():
    handle_request()

# Expose metrics
start_http_server(8000)  # /metrics endpoint
```

## PromQL Queries

### Rate of Change
```
rate(requests_total[5m])      # Requests per second over last 5 min
increase(errors_total[1h])    # Total increase in 1 hour
```

### Percentiles
```
histogram_quantile(0.95, request_duration_seconds)    # p95 latency
histogram_quantile(0.99, http_request_size_bytes)     # p99 response size
```

### Aggregation
```
sum(requests_total)           # Total all requests
avg(node_cpu_seconds_total)   # Average CPU
topk(5, requests_total)       # Top 5 metrics
```

## Alerting

### Alert Rules
```yaml
groups:
- name: application
  rules:
  - alert: HighErrorRate
    expr: rate(errors_total[5m]) > 0.05
    for: 5m
    annotations:
      summary: "High error rate detected"
      
  - alert: DatabaseDown
    expr: up{job="postgres"} == 0
    for: 1m
    annotations:
      summary: "Database service is down"
      
  - alert: DiskSpaceLow
    expr: node_filesystem_avail_bytes / node_filesystem_size_bytes < 0.1
    annotations:
      summary: "Disk space below 10%"
```

### Alert Notification
```
Alert Rule fires → Alertmanager → Notification Channels
                                 ├→ Slack
                                 ├→ PagerDuty
                                 ├→ Email
                                 └→ Webhook
```

## Best Practices

### Metric Naming
```
<service>_<subsystem>_<metric>_<unit>

Examples:
- http_requests_total (counter)
- http_request_duration_seconds (histogram)
- node_memory_MemFree_bytes (gauge)
- cache_hits_total (counter)
```

### Label Strategy
```
Labels for dimensionality:
- method (GET, POST, etc.)
- endpoint (/api/users, /api/orders, etc.)
- status (200, 404, 500)
- instance (server hostname)

Caution: Too many label values = cardinality explosion
```

### Retention
```
Global retention: 30 days
Remove old metrics: promtool query instant 'timestamp() > 1609459200'
```

## Architecture

### Single Prometheus
```
Best for: Small deployments (< 1M metrics)
Timeline: Evaluates every 15s
Retention: 30 days on local disk
```

### Distributed Prometheus
```
Multiple Prometheus instances
  ├→ Each scrapes subset of targets
  ├→ Remote storage (Thanos, Cortex)
  └→ High availability

Benefits:
- Scale to billions of metrics
- Cross-cluster querying
- Long-term retention
```

### Thanos Setup
```
Prometheus → Sidecar → Object Storage
                       ↓
                   Query Frontend
                       ↓
                   Thanos Query
```

## Common Challenges

### Challenge: Cardinality Explosion
**Problem**: Too many label combinations
**Solution**: Limit labels, use hashmod relabeling, remove low-value labels

### Challenge: Query Performance
**Problem**: Slow large range queries
**Solution**: Increase retention periods, use recording rules, federation

### Challenge: Storage
**Problem**: Metric storage grows rapidly
**Solution**: Compression, downsampling, remote storage

## Optimization

### Recording Rules
```yaml
groups:
- name: cpu_recording
  interval: 30s
  rules:
  - record: instance:node_cpu:rate5m
    expr: rate(node_cpu_seconds_total[5m])
    
  - record: job:node_cpu:avg
    expr: avg(instance:node_cpu:rate5m) by (job)
```

### Relabeling
```yaml
scrape_configs:
- job_name: 'kubernetes'
  kubernetes_sd_configs:
  - role: pod
  relabel_configs:
  - source_labels: [__meta_kubernetes_namespace]
    target_label: namespace
```

## Conclusion

Prometheus provides:
- Easy metric collection
- Powerful querying
- Flexible alerting
- Simple architecture

Start with basic metrics, graduate to distributed monitoring as scale grows.

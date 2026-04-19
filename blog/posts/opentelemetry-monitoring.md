---
title: "Monitoring and Observability at Scale: OpenTelemetry Guide"
author: "DevCloudX Team"
date: "2026-04-10"
category: "DevOps"
excerpt: "Implement comprehensive monitoring with OpenTelemetry for modern applications"
tags: ["observability", "monitoring", "opentelemetry", "devops"]
slug: "opentelemetry-monitoring-guide"
---

# Monitoring and Observability at Scale: OpenTelemetry Guide

OpenTelemetry provides unified instrumenting for logs, metrics, and traces. This guide covers implementation for production systems.

## The Three Pillars

### 1. Metrics
Quantitative measurements of system behavior:
- Request rate, latency, error rate
- CPU, memory, disk usage
- Business metrics (orders, revenue)
- Application-specific counters

### 2. Logs
Detailed event records:
- Application events
- Error stack traces  
- Security events
- Audit trails

### 3. Traces
Request journey through system:
- Request timing across services
- Service dependencies
- Performance bottlenecks
- Error propagation

## OpenTelemetry Architecture

```
Application Code
     ↓
OpenTelemetry SDK
     ↓
Exporters (OTLP)
     ↓
Collectors
     ↓
Backends (Datadog, Jaeger, Prometheus)
```

## Instrumentation

### Automatic Instrumentation
```python
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor
from opentelemetry.exporter.jaeger.thrift import JaegerExporter
from opentelemetry.instrumentation.flask import FlaskInstrumentor
from opentelemetry.instrumentation.requests import RequestsInstrumentor

jaeger_exporter = JaegerExporter(
    agent_host_name="localhost",
    agent_port=6831,
)

trace_provider = TracerProvider()
trace_provider.add_span_processor(
    SimpleSpanProcessor(jaeger_exporter)
)

# Auto-instrument Flask
FlaskInstrumentor().instrument()
RequestsInstrumentor().instrument()
```

### Manual Instrumentation
```python
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

with tracer.start_as_current_span("process_payment") as span:
    span.set_attribute("payment.amount", 100.00)
    span.set_attribute("payment.currency", "USD")
    
    try:
        result = process_payment()
        span.set_attribute("payment.status", "success")
    except Exception as e:
        span.record_exception(e)
        span.set_attribute("payment.status", "failed")
        raise
```

## Setup Guide

### 1. Deploy OpenTelemetry Collector
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: otel-collector
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: otel-collector
        image: otel/opentelemetry-collector:latest
        ports:
        - containerPort: 4317  # OTLP gRPC
        - containerPort: 4318  # OTLP HTTP
        volumeMounts:
        - name: config
          mountPath: /etc/collector
      volumes:
      - name: config
        configMap:
          name: otel-config
```

### 2. Configure Collector
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-config
data:
  config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    
    processors:
      batch:
        send_batch_size: 100
        timeout: 10s
    
    exporters:
      jaeger:
        endpoint: jaeger:14250
      prometheusremotewrite:
        endpoint: prometheus:9090/api/v1/write
    
    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [batch]
          exporters: [jaeger]
        metrics:
          receivers: [otlp]
          processors: [batch]
          exporters: [prometheusremotewrite]
```

### 3. Application Configuration
```python
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter

otlp_exporter = OTLPSpanExporter(
    endpoint="otel-collector:4317",
    insecure=True,
)

trace_provider = TracerProvider()
trace_provider.add_span_processor(
    SimpleSpanProcessor(otlp_exporter)
)
```

## Metrics Collection

### Counter Example
```python
from opentelemetry import metrics

meter = metrics.get_meter(__name__)

# Counter for requests
request_counter = meter.create_counter(
    name="http_requests_total",
    description="Total HTTP requests",
    unit="1",
)

# Usage
request_counter.add(1, {"method": "GET", "status": 200})
```

### Histogram Example
```python
# Histogram for request duration
request_duration = meter.create_histogram(
    name="http_request_duration_seconds",
    description="HTTP request latency",
    unit="s",
)

# Usage
start_time = time.time()
handle_request()
duration = time.time() - start_time
request_duration.record(duration, {"endpoint": "/api/users"})
```

## Trace Sampling

### Head-Based Sampling
```python
from opentelemetry.sdk.trace.sampling import TraceIdRatioBased

sampler = TraceIdRatioBased(0.1)  # Sample 10% of traces

trace_provider = TracerProvider(sampler=sampler)
```

### Tail-Based Sampling
```yaml
# Collector tail sampler
processors:
  tail_sampling:
    policies:
    - name: error_traces
      type: status_code
      status_code:
        status: [ERROR]
    - name: slow_traces
      type: latency
      latency:
        threshold_ms: 5000
```

## Performance Optimization

### Batch Processor
```
Benefits:
- Reduces API calls
- Improves network efficiency
- Lowers memory usage

Configuration:
- batch_send_size: 100
- max_queue_size: 2048
- timeout: 10s
```

### Sampling Strategy
```
- Production: 10-20% trace sampling
- Staging: 50% sampling
- Development: 100% sampling

Cost Impact:
- 10% sampling = 90% cost reduction
- Maintains visibility with reduced overhead
```

## Best Practices

1. **Use resource attributes**: Identify your service
2. **Semantic conventions**: Follow OTEL standards
3. **Sampling policy**: Balance cost and visibility
4. **Structured logging**: JSON format for parsing
5. **Error handling**: Always record exceptions
6. **Performance**: Async exporters in production

## Troubleshooting

Common issues and solutions:
- **Missing traces**: Check sampler configuration
- **High latency**: Enable batch processor
- **Memory growth**: Reduce sampling or metric cardinality
- **Lost data**: Increase queue size, add retries

Conclusion: OpenTelemetry unifies observability across your platform.

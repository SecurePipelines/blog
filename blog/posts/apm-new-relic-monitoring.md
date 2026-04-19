---
title: "Application Performance Management with New Relic"
author: "DevCloudX Team"
date: "2026-03-24"
category: "DevOps"
excerpt: "Monitor application performance metrics and optimize efficiently"
tags: ["apm", "monitoring", "devops", "performance"]
slug: "apm-new-relic-monitoring"
---

# Application Performance Management with New Relic

New Relic provides comprehensive APM for monitoring application performance.

## Agent Installation

### Python Agent
```python
# pip install newrelic

import newrelic.agent
newrelic.agent.initialize('newrelic.ini')

@newrelic.agent.function_trace(name='process_payment')
def process_payment(amount):
    # Your code
    pass
```

### Node.js Agent
```javascript
// npm install newrelic
require('newrelic');

const express = require('express');
const app = express();

// Rest of app code
```

## Key Metrics

### Apdex Score
```
Application Performance Index
- Satisfying: Response < 1 second
- Tolerating: 1-4 seconds
- Frustrated: > 4 seconds

Apdex = (Satisfied + Tolerating/2) / Total
```

### Web Transactions
```
- Throughput (requests/min)
- Response time (p50, p95, p99)
- Error rate
- Errors by type
```

### Database Performance
```
- Slow query list
- Slow database hosts
- Database throughput
- Connections
```

## Custom Metrics

```python
import newrelic.agent as newrelic

@newrelic.function_trace()
def checkout(user_id, items):
    # Record custom metric
    newrelic.agent.record_custom_metric(
        'business/checkout_amount',
        total_price
    )
    
    # Record with attributes
    @newrelic.agent.function_trace()
    def payment():
        pass
```

## Monitoring and Alerts

### Application Alert
```
Condition: Error rate > 5%
Threshold: For more than 5 minutes
Notify: PagerDuty, Slack
Action: Page on-call
```

### Synthetic Monitoring
```
Ping critical endpoints:
- Every 1 minute
- From multiple locations
- Alert on failure
- Track performance degradation
```

## Troubleshooting

### High Response Time
```
Investigate:
- Database slow queries
- External API latency
- CPU saturation
- Memory issues
- Network I/O
```

### Error Investigation
```
Trace:
- Error messages
- Stack traces
- Request parameters
- User context
- Reproduction steps
```

## Conclusion

APM tools provide visibility into application health essential for production systems.

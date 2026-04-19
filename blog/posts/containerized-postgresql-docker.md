---
title: "Containerized Database Solutions: PostgreSQL in Docker"
author: "DevCloudX Team"
date: "2026-03-22"
category: "DevOps"
excerpt: "Run production PostgreSQL databases in containers"
tags: ["docker", "postgresql", "devops"]
slug: "containerized-postgresql-docker"
---

# Containerized Database Solutions: PostgreSQL in Docker

Running PostgreSQL in containers enables consistency, scalability, and simplified deployment.

## Production-Ready Dockerfile

```dockerfile
FROM postgres:15-alpine

# Add backup tools
RUN apk add --no-cache pg_dump postgresql-client openssh

# Health check
HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
  CMD pg_isready -U postgres

VOLUME ["/var/lib/postgresql/data"]
EXPOSE 5432
```

## Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: myapp
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-db.sql:/docker-entrypoint-initdb.d/
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

## Kubernetes StatefulSet

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:15-alpine
        ports:
        - containerPort: 5432
        env:
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: postgres-secret
              key: password
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
        livenessProbe:
          exec:
            command:
            - /bin/sh
            - -c
            - pg_isready -U postgres
          initialDelaySeconds: 30
          periodSeconds: 10
  volumeClaimTemplates:
  - metadata:
      name: postgres-storage
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 10Gi
```

## Backup Strategy

```bash
# Backup script
#!/bin/bash

pg_dump -h postgres -U postgres > backup_$(date +%Y%m%d_%H%M%S).sql

# Upload to S3
aws s3 cp backup_*.sql s3://my-backups/postgres/
```

## Performance Optimization

```yaml
Environment Variables:
  shared_buffers: 256MB
  effective_cache_size: 1GB
  maintenance_work_mem: 64MB
  checkpoint_completion_target: 0.9
  wal_buffers: 16MB
  default_statistics_target: 100
  random_page_cost: 1.1
```

## Security

```dockerfile
# Non-root user
RUN useradd -m -s /bin/bash postgres

USER postgres
WORKDIR /home/postgres
```

## Monitoring

```yaml
# Prometheus exporter
docker run -d \
  --name postgres_exporter \
  -e DATA_SOURCE_NAME="postgresql://user:password@postgres:5432/" \
  prometheuscommunity/postgres-exporter
```

## Conclusion

Containerized PostgreSQL offers production-ready solution with:
- Consistency
- Easy scaling
- Backup automation
- Monitoring integration

Suitable for non-critical workloads. Use managed services for critical production.

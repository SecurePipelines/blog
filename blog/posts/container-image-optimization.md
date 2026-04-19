---
title: "Container Image Optimization: Reducing Size and Scan Time"
author: "DevCloudX Team"
date: "2026-03-21"
category: "DevOps"
excerpt: "Optimize container images for faster builds and deployments"
tags: ["docker", "containers", "optimization"]
slug: "container-image-optimization"
---

# Container Image Optimization: Reducing Size and Scan Time

Smaller container images reduce storage, bandwidth, and security scan time.

## Multi-Stage Builds

### Before: 500MB
```dockerfile
FROM ubuntu:22.04
RUN apt-get update && apt-get install -y build-essential gcc
COPY app.c .
RUN gcc app.c -o app
COPY run.sh .
ENTRYPOINT ["./run.sh"]
```

### After: 50MB
```dockerfile
FROM ubuntu:22.04 as builder
RUN apt-get update && apt-get install -y build-essential gcc
COPY app.c .
RUN gcc app.c -o app

FROM ubuntu:22.04
COPY --from=builder /app /app
ENTRYPOINT ["/app"]
```

## Base Image Selection

```
Full OS: 200-400MB
Alpine: 5-10MB
Distroless: 10-15MB
Scratch: < 1MB (binaries only)

Recommendation: Distroless for production
```

## Layer Optimization

```dockerfile
# ❌ Bad: Multiple RUN create layers
RUN apt-get update
RUN apt-get install -y curl
RUN apt-get install -y git

# ✅ Good: Single RUN combines
RUN apt-get update && \
    apt-get install -y curl git && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*
```

## Dependency Management

```dockerfile
# Copy requirements first (skip if unchanged)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source (changes frequently)
COPY . .
RUN python setup.py build
```

## Size Reduction Techniques

```dockerfile
# 1. Remove package manager cache
RUN apt-get clean && rm -rf /var/lib/apt/lists/*

# 2. Remove unnecessary files
RUN find . -type f -name "*.pyc" -delete

# 3. Use minimal base
FROM python:3.11-slim-alpine

# 4. Remove documentation
RUN rm -rf /usr/share/doc /usr/share/man

# 5. Don't install recommended packages
RUN apt-get install --no-install-recommends curl
```

## Image Size Comparison

```
Traditional Python image: 300MB
Alpine-based: 50MB
Distroless: 60MB
Scratch with binary: 10MB

Scan time:
Traditional: ~2 minutes
Distroless: ~30 seconds
Scratch: ~10 seconds
```

## Practical Example

```dockerfile
# Python app optimized
FROM python:3.11-slim as builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY app.py .
ENV PATH=/root/.local/bin:$PATH
USER 1000:1000
CMD ["python", "app.py"]
```

## Scanning Speed Impact

Smaller images scan faster:
- 500MB image: 5 min scan
- 50MB image: 30 sec scan
- Savings: 9.5 minutes per push

Over 100 pushes/month: 950 minutes saved (15 hours)

## Best Practices

1. **Use .dockerignore** - Exclude unnecessary files
2. **Multi-stage builds** - Separate build and runtime
3. **Minimal base images** - Alpine or distroless
4. **Compress layers** - Remove build dependencies
5. **Don't run as root** - Create dedicated user

## Conclusion

Image optimization:
- Reduces bandwidth
- Speeds up deployments
- Faster security scanning
- Lower storage costs

Worth 10-20% time investment for significant gains.

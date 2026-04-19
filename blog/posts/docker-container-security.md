---
title: "Docker Container Security: From Build to Runtime"
author: "DevCloudX Team"
date: "2026-04-13"
category: "DevSecOps"
excerpt: "Comprehensive docker security practices across the entire container lifecycle"
tags: ["docker", "containers", "security", "devsecops", "devops"]
slug: "docker-container-security"
---

# Docker Container Security: From Build to Runtime

Container security spans multiple phases: image creation, registry storage, deployment, and runtime. This guide covers comprehensive Docker security practices.

## Security Phases

### 1. Build Phase Security
Focus on creating secure container images from the start.

```dockerfile
# ✅ GOOD: Minimal, secure Dockerfile
FROM python:3.11-alpine
RUN apk add --no-cache gcc musl-dev

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=1000:1000 app.py .
USER 1000

EXPOSE 8000
CMD ["python", "app.py"]
```

```dockerfile
# ❌ BAD: Unnecessary, insecure Dockerfile
FROM ubuntu:latest
RUN apt-get update && apt-get install -y python3 pip

WORKDIR /app
COPY . .
RUN pip install -r requirements.txt

EXPOSE 8000
CMD ["python", "app.py"]
```

### Key Build Practices
- Use small base images (Alpine, Distroless)
- One process per container
- Minimize layers to reduce surface area
- Non-root user for application
- No secrets in Dockerfile
- Remove package manager caches

### 2. Registry Phase Security

#### Image Signing
```bash
# Generate signing key
cosign generate-key-pair

# Sign image during push
cosign sign --key cosign.key myregistry.azurecr.io/myapp:v1.0

# Verify signature before pull
cosign verify --key cosign.pub myregistry.azurecr.io/myapp:v1.0
```

#### Access Control
```
Private registries:
- Restrict access to authorized users
- Use registry access tokens
- Rotate credentials regularly
- Audit all registry access
```

### 3. Deployment Phase Security

#### Image Scanning Before Deployment
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: secure-deployment
  annotations:
    image-scan-result: passed
spec:
  containers:
  - name: app
    image: myapp:v1.0@sha256:abc123...  # Use digest!
    imagePullPolicy: Always
    securityContext:
      runAsNonRoot: true
      readOnlyRootFilesystem: true
      allowPrivilegeEscalation: false
```

#### Use Image Digests
```
❌ Tag reference (mutable):
docker run myapp:latest

✅ Digest reference (immutable):
docker run myapp@sha256:abc123def456...

Benefit: Exact image verification, prevents tag overwrite
```

### 4. Runtime Phase Security

#### Process Isolation
```bash
# Run with minimal capabilities
docker run \
  --cap-drop=ALL \
  --cap-add=NET_BIND_SERVICE \
  --security-opt no-new-privileges \
  myapp:latest
```

#### Resource Limits
```bash
# Prevent resource exhaustion attacks
docker run \
  --memory="512m" \
  --memory-swap="512m" \
  --cpus="0.5" \
  --pids-limit 100 \
  myapp:latest
```

#### Read-Only Filesystem
```bash
docker run \
  --read-only \
  --tmpfs /tmp \
  --tmpfs /var/run \
  myapp:latest
```

## Vulnerability Scanning

### Trivy Image Scanning
```bash
# Scan local image
trivy image myapp:latest

# Output format
myapp:latest
====================
Total: 15 vulnerabilities

CRITICAL: 2
HIGH: 8
MEDIUM: 5

Examples:
  CVE-2024-1234: openssl vulnerability
  Severity: CRITICAL
  Remediation: Update to version X.X.X
```

### Scanning Strategy
```
Frequency:
- Development: Every commit
- Registry: On push
- Production: Continuous scanning
- Daily: Rescan for new vulnerabilities

Action Levels:
- Critical: Immediate action
- High: Within 24 hours
- Medium: Within 1 week
- Low: Next release cycle
```

## Network Security

### Container Network Isolation
```bash
# Network namespace per container
docker run --network mynetwork myapp:latest

# Host network (avoid for untrusted images)
docker run --network host myapp:latest
```

### Network Policy
```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
```

## Secret Management

### ❌ DO NOT: Store Secrets in Images
```dockerfile
# ❌ WRONG: Secrets in Dockerfile
ENV DATABASE_PASSWORD="secret123"
```

### ✅ DO: Use Secret Management
```bash
# Mount secrets at runtime
docker run \
  --env-file secrets.env \
  --secrets db_password \
  myapp:latest

# Or use orchestration secrets
kubectl create secret generic db-secret \
  --from-literal=password=mypassword
```

## Logging and Monitoring

### Container Log Monitoring
```bash
# View container logs
docker logs --follow mycontainer

# Forwarding logs
docker logs mycontainer | \
  fluentd/fluent-bit → centralized logging
```

### Runtime Monitoring with Falco
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: falco-rules
data:
  custom-rules.yaml: |
    - rule: Suspicious Process
      desc: Detect unusual process execution
      condition: spawned_process and container
      output: Process started (user=%user.name command=%proc.cmdline)

    - rule: File Write Outside Workdir
      desc: Detect files written outside app directory
      condition: write and container and not /app/
      output: Suspicious file write detected
```

## Key Important Files and Permissions

### Protect Sensitive Mounts
```bash
# ❌ Avoid mounting
/etc/shadow
/root/.ssh
/root/.aws
docker.sock (privilege escalation risk)

# ✅ Mount safely
docker run \
  --read-only \
  -v /config:/etc/myapp:ro \
  myapp:latest
```

## Container Image Best Practices

### Multi-Stage Builds
```dockerfile
# Build stage
FROM golang:1.21 as builder
WORKDIR /app
COPY . .
RUN go build -o app

# Runtime stage - minimal image
FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/app .
USER 1000
CMD ["./app"]

# Result: Small, secure final image without build tools
```

### Distroless Images
```dockerfile
FROM python:3.11 as builder
# ... build application ...

FROM gcr.io/distroless/python3.11
COPY --from=builder /app /app
USER 1000

# No shell, no package manager, minimal tools
# Reduces attack surface significantly
```

## Supply Chain Security

### SBOM (Software Bill of Materials)
```bash
# Generate SBOM
syft myapp:latest -o json > sbom.json

# Contents:
{
  "packages": [
    {
      "name": "openssl",
      "version": "1.1.1k",
      "license": "Apache-2.0"
    }
  ]
}

# Benefits:
- Supply chain transparency
- License compliance
- Vulnerability tracking
```

## Docker Daemon Security

### Secure Docker Socket
```bash
# ❌ Avoid mounting docker.sock to untrusted containers
docker run -v /var/run/docker.sock:/var/run/docker.sock untrusted:latest

# ✅ Use container registry API instead

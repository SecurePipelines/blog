---
title: "Securing Container Supply Chain from Image to Runtime"
author: "DevCloudX Team"
date: "2026-04-05"
category: "DevSecOps"
excerpt: "Comprehensive container security across build, registry, and runtime phases"
tags: ["devsecops", "containers", "supply-chain", "security"]
slug: "container-supply-chain-security"
---

# Securing Container Supply Chain from Image to Runtime

Container security requires vigilance across build, registry, deployment, and runtime phases.

## Build Phase

### Code Scanning
```
Static Analysis (SAST):
- SonarQube: Code quality and security issues
- Checkmarx: Security vulnerabilities
- GitHub CodeQL: Query-based scanning

Find issues BEFORE containerization
```

### Dependency Scanning
```bash
# Scan known vulnerabilities
npm audit
pip install safety && safety check
gradle dependencyCheck

# Generate SBOM
syft myapp:latest -o cyclonedx > sbom.xml

# Check licenses
pip-licenses --format=csv --with-urls
```

### Container Image Build Security
```dockerfile
# Secure Dockerfile practices
FROM python:3.11-alpine@sha256:abc123...  # Pin digest

RUN apk add --no-cache --virtual .build-deps \
    gcc=11.2.1_git20220219-r2 \
    && pip install --no-cache-dir gunicorn \
    && apk del .build-deps

# Run as non-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser:appgroup

COPY --chown=appuser:appgroup app.py /app/
WORKDIR /app

CMD ["gunicorn", "app.py"]
```

### Image Signing
```bash
# Generate signing key
cosign generate-key-pair

# Sign image during push
cosign sign --key cosign.key \
  myregistry.azurecr.io/myapp:v1.0

# Sign attestation (proof of build)
cosign attest --key cosign.key \
  --attestation provenance.json \
  myregistry.azurecr.io/myapp:v1.0
```

## Registry Phase

### Access Control
```yaml
Registry Configuration:
- Require authentication
- Use service principals/tokens
- Rotate credentials every 90 days
- Audit all pull/push operations
- Geo-location restrictions if needed
```

### Image Scanning at Push
```yaml
Registry Scanning Rules:
- Trigger: Every image push
- Scanners: Trivy, Clair, Snyk
- Vulnerability DB: Daily updates

Critical vulnerabilities:
  Action: BLOCK push
  Notify: Security team
  Example: RCE in base library

High vulnerabilities:
  Action: Warn and allow
  Require: Manual approval
  Timeline: Fix within 24 hours

Medium/Low:
  Action: Log and track
  Timeline: Fix with next release
```

### Registry Policies
```
Image naming conventions:
- myregistry.azurecr.io/team/service:version
- Enforce versioning (no 'latest')
- Semantic versioning (v1.2.3)

Retention policies:
- Keep last 10 production images
- Delete images > 1 year old
- Expire untagged images after 30 days
```

## Deployment Phase

### Image Verification
```yaml
admission:
  - type: ImageVerification
    rules:
    - imagePath: "*/prod/*"
      keySecret:
        name: cosign-key
        namespace: security
      
      # Allow only signed images
      signedBy: 
        - securityteam@company.com
        - devops@company.com
      
      # Require specific registries
      allowedRegistries:
        - myregistry.azurecr.io
        - docker.io/company/*
      
      # Enforce immutable digests
      requireDigest: true
```

### Pod Security Policies
```yaml
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: restricted
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  runAsUser:
    rule: 'MustRunAsNonRoot'
  readOnlyRootFilesystem: true
  fsGroup:
    rule: 'MustRunAs'
    ranges:
      - min: 1000
        max: 65535
```

## Runtime Security

### System Call Monitoring
```
Falco Rules Example:
- Privilege escalation attempts
- Container escape attempts
- Network anomalies
- Unusual process execution
- File access violations

Alert: Immediate notification
Response: Automated containment
Logging: Full forensic collection
```

### Network Policies
```yaml
ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 8080

egress:
  - to:
    - podSelector:
        matchLabels:
          app: database
    ports:
    - protocol: TCP
      port: 5432
  - to:
    - namespaceSelector:
        matchLabels:
          name: kube-system
```

### Runtime Scanning
```
Continuous scanning tools:
- Trivy: Recurring image scans
- Falco: Behavioral monitoring
- Kubewarden: Policy enforcement
- OPA: Admission control

Detection:
- New vulnerabilities in running images
- Suspicious process execution
- Unauthorized file modifications
```

## Example: Complete Pipeline

### Step 1: Build
```yaml
# GitHub Actions
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Run SAST
      run: |
        npm audit
        pip install bandit && bandit -r .
    
    - name: Build image
      run: docker build -t myapp:${{ github.sha }} .
    
    - name: Scan image
      run: trivy image myapp:${{ github.sha }}
    
    - name: Sign image
      run: cosign sign --key ${{ secrets.COSIGN_KEY }} myapp:${{ github.sha }}
    
    - name: Push to registry
      run: |
        docker tag myapp:${{ github.sha }} myregistry.azurecr.io/myapp:${{ github.sha }}
        docker push myregistry.azurecr.io/myapp:${{ github.sha }}
```

### Step 2: Deploy
```yaml
# GitOps (ArgoCD)
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: myapp
spec:
  source:
    repoURL: https://github.com/company/manifests
    targetRevision: main
  
  # Enforce image signature verification
  syncPolicy:
    syncOptions:
    - RespectIgnoreDifferences=true
    - PruneLast=true
```

### Step 3: Monitor
```yaml
dapr.cluster.monitoring/enabled: "true"
falco.enabled: "true"
trivy.schedule: "0 */6 * * *"  # Every 6 hours
```

## Incident Response

### Detection Flow
```
Vulnerability Detected
    ↓
Check affected images
    ↓
Find running containers
    ↓
Alert security team
    ↓
Pause deployments
    ↓
Update image
    ↓
Rescan and verify
    ↓
Resume deployments
```

### Response Playbook
```
Critical Vulnerability Timeline:
- T+0: Detection and alert
- T+15min: Assessment and scope
- T+30min: Patched image available
- T+45min: Updated images deployed
- T+60min: Verification complete
```

## Compliance

### Standards
- **NIST**: Secure supply chain practices
- **CISA**: Supply chain risk management
- **PCI-DSS**: Container image requirements
- **SOC2**: Security controls validation

### Audit Trail
```
Every action logged:
- Image build triggers
- Build artifacts
- Vulnerability scans
- Image signing
- Registry access
- Deployment approvals
```

## Conclusion

Container supply chain security requires:

1. **Build**: Scan code and dependencies
2. **Image formation**: Minimal, signed images
3. **Registry**: Access control and scanning
4. **Deployment**: Verify authenticity
5. **Runtime**: Monitor and respond

Security is a journey, not a destination. Implement layered defenses and iterate based on threat landscape.

---
title: "GitOps: Declarative Infrastructure and Application Delivery"
author: "DevCloudX Team"
date: "2026-04-07"
category: "Automation"
excerpt: "Implement GitOps workflow for automated, auditable infrastructure management"
tags: ["gitops", "automation", "kubernetes", "devops"]
slug: "gitops-declarative-delivery"
---

# GitOps: Declarative Infrastructure and Application Delivery

GitOps treats Git as the source of truth for infrastructure and applications, enabling automated, auditable deployments.

## Core Principles

### 1. Declarative Description
```yaml
# kubernetes/deployments/app.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
      - name: app
        image: myregistry.azurecr.io/myapp:v1.2.3
        ports:
        - containerPort: 8080
        resources:
          requests:
            cpu: "100m"
            memory: "128Mi"
          limits:
            cpu: "500m"
            memory: "512Mi"
```

### 2. Version Control
```
Git Repository Structure:
├── base/
│   ├── namespace.yaml
│   ├── deployment.yaml
│   ├── service.yaml
│   └── configmap.yaml
├── overlays/
│   ├── dev/
│   │   ├── kustomization.yaml
│   │   └── env.yaml
│   ├── staging/
│   │   ├── kustomization.yaml
│   │   └── env.yaml
│   └── prod/
│       ├── kustomization.yaml
│       └── env.yaml
└── .github/workflows/
    └── deploy.yaml
```

### 3. Automated Synchronization
```
Git State ← Source of Truth
   ↓
Sync Controller (ArgoCD, Flux)
   ↓
Kubernetes Cluster ← Always matches Git
```

### 4. Audit and Compliance
```
Every change:
- Recorded in Git history
- Author identification
- Review and approval trail
- Clear reasoning in commit messages
```

## Implementation with ArgoCD

### Installation
```bash
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Get password
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d
```

### Application Definition
```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: myapp
  namespace: argocd
spec:
  project: default
  
  source:
    repoURL: https://github.com/company/k8s-configs
    targetRevision: main
    path: overlays/prod

  destination:
    server: https://kubernetes.default.svc
    namespace: production

  syncPolicy:
    automated:
      prune: true      # Delete resources not in Git
      selfHeal: true   # Sync if cluster drifts
    syncOptions:
    - CreateNamespace=true
    retry:
      limit: 5
      backoff:
        duration: 5s
        factor: 2
        maxDuration: 3m
```

## Workflow

### Step 1: Developer Makes Changes
```bash
git clone https://github.com/company/k8s-configs.git
cd k8s-configs

# Update deployment
kubectl set image deployment/myapp \
  myapp=myregistry.azurecr.io/myapp:v1.2.4 \
  --record --dry-run=client -o yaml > overlays/prod/deployment-patch.yaml

# Or edit directly
vim overlays/prod/deployment.yaml
```

### Step 2: Code Review
```
Pull Request created
  ↓
Automatic checks run
  - YAML validation
  - Kustomize build verification
  - Policy checks (OPA, Kubewarden)
  ↓
Peer review
  ↓
Approval and merge
```

### Step 3: Automatic Deployment
```
Merge to main branch
  ↓
Webhook triggers
  ↓
ArgoCD detects changes
  ↓
Automatic sync to correct environment
  ↓
Resources updated in cluster
```

## Example: Multi-Environment Deployment

### Directory Structure
```
overlays/
├── dev/
│   ├── kustomization.yaml
│   └── params.yaml
├── staging/
│   ├── kustomization.yaml
│   └── params.yaml
└── prod/
    ├── kustomization.yaml
    └── params.yaml
```

### Base Configuration
```yaml
# base/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization

commonLabels:
  app: myapp

resources:
- deployment.yaml
- service.yaml
- ingress.yaml

configMapGenerator:
- name: app-config
  files:
  - config=config.properties
```

### Production Overlay
```yaml
# overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization

bases:
- ../../base

replicas:
- name: myapp
  count: 5

patches:
- target:
    kind: Deployment
    name: myapp
  patch: |-
    - op: replace
      path: /spec/template/spec/containers/0/image
      value: myregistry.azurecr.io/myapp:v1.2.4
    - op: replace
      path: /spec/template/spec/containers/0/resources/limits/memory
      value: 1Gi

configMapGenerator:
- name: app-config
  behavior: merge
  literals:
  - LOG_LEVEL=INFO
  - DB_POOL_SIZE=20
```

## Pull Request Workflow

### Automated PR Checks
```yaml
# .github/workflows/validate.yaml
name: Validate Kubernetes Manifests

on: [pull_request]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Kustomize Build
      run: |
        for env in dev staging prod; do
          kustomize build overlays/$env > /tmp/manifest-$env.yaml
          kubectl --dry-run=client apply -f /tmp/manifest-$env.yaml
        done
    
    - name: Policy Validation (OPA)
      uses: instrumenta/conftest-action@master
      with:
        files: overlays/*/
        policy: policies/
    
    - name: Comment PR
      if: failure()
      run: |
        gh pr comment -b "❌ Manifest validation failed. See logs above."
```

### Approval and Merge
```
1. Automated checks pass
2. Manual code review
3. Approved by 2+ reviewers
4. Code owner approval (for critical paths)
5. Merge automatically when ready
```

## Monitoring and Alerts

### ArgoCD Dashboard
```
Shows:
- Application sync status
- Resource health
- Last sync time
- Comparison: Git vs Cluster
- Revision history
- Logs for all operations
```

### Sync Alerts
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-notifications
data:
  trigger.sync-failed: |
    - when: app.status.operationState.phase in ['Error', 'Failed'] and
            app.status.operationState.finishedAt != ''
      oncePer: app.status.operationState.finishedAt
      send: [app-sync-failed]

  service.slack: |
    token: $slack-token
  template.app-sync-failed: |
    message: |
      ⚠️ {{.app.metadata.name}} sync failed
      Revision: {{.app.status.sync.revision}}
      {{.app.status.operationState.syncResult.resources}}
```

## Best Practices

### 1. Branches Strategy
```
main/master → Production
staging → Staging environment
develop → Dev environment

Rule: Never deploy without PR and review
```

### 2. Commit Messages
```
✅ GOOD:
feat(prod): Scale webserver replicas to 5 for load
Reason: Expected 40% traffic spike on Black Friday

❌ BAD:
updated deployment
changed config
fixed issue
```

### 3. Testing Before Merge
```
Pre-deployment checks:
- YAML validation
- Kustomize build success
- OPA policy compliance
- Dry-run apply
- Cost estimation
```

### 4. Rollback Strategy
```
Easy rollback via Git:
git revert <commit-hash>
git push origin main

ArgoCD automatically syncs
Cluster state reverts within 2 minutes
```

## Challenges

### Challenge: Configuration Drift
**Problem**: Manual changes to cluster bypass Git
**Solution**: 
- ArgoCD self-healing (auto-revert)
- admission controllers
- Regular drift detection reports

### Challenge: Secrets Management
**Problem**: Can't store secrets in Git
**Solution**:
- Sealed Secrets encryption
- External Secrets Operator
- HashiCorp Vault integration
- AWS Secrets Manager sync

### Challenge: Large Teams
**Problem**: Merge conflicts in shared configs
**Solution**:
- Team-specific overlays
- Helm subchart separation
- Strict namespacing

## Metrics and Benefits

### Speed
- Lead time: < 5 minutes (from commit to production)
- Deployment frequency: Multiple per day
- MTTR: < 5 minutes (via quick rollback)

### Quality
- Audit trail: Every change logged
- Compliance: Policy enforcement
- Reliability: Drift detection

### Efficiency
- Reduced manual operations: 80%
- Self-service deployments: Teams deploy independently
- Visibility: Real-time status dashboard

## Conclusion

GitOps transforms deployment practices by:
1. Making Git the source of truth
2. Automating synchronization
3. Providing audit trails
4. Enabling rapid rollbacks
5. Self-healing infrastructure

Start with development environment, expand to staging, graduate to production as team gains confidence.

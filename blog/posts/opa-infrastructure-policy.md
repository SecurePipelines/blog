---
title: "Infrastructure Policy as Code with OPA/Rego"
author: "DevCloudX Team"
date: "2026-03-31"
category: "DevSecOps"
excerpt: "Enforce infrastructure policies using OPA and Rego language"
tags: ["devsecops", "opa", "policy", "automation"]
slug: "opa-infrastructure-policy"
---

# Infrastructure Policy as Code with OPA/Rego

Open Policy Agent (OPA) enables declarative policy enforcement across infrastructure.

## Core Concepts

### Rego Language
```rego
# Simple policy: Allow images only from approved registries
package kubernetes

deny[msg] {
    image := input.request.object.spec.containers[_].image
    not startswith(image, "myregistry.azurecr.io/")
    msg := sprintf("Image %v from unapproved registry", [image])
}

# Block privileged containers
deny[msg] {
    input.request.object.spec.containers[_].securityContext.privileged == true
    msg := "Privileged containers not allowed"
}

# Require resource limits
deny[msg] {
    container := input.request.object.spec.containers[_]
    not container.resources.limits.cpu
    msg := sprintf("Container %v missing CPU limit", [container.name])
}
```

## Use Cases

### Kubernetes Admission Control
```yaml
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: ConstraintTemplate
metadata:
  name: k8srequiredlabels
spec:
  crd:
    spec:
      names:
        kind: K8sRequiredLabels
      validation:
        openAPIV3Schema:
          properties:
            requiredLabels:
              type: array
              items:
                type: string
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package k8srequiredlabels
        
        violation[{"msg": msg}] {
            labels := input.review.object.metadata.labels
            required := {"app", "owner", "environment"}
            missing := required - object.keys(labels)
            count(missing) > 0
            msg := sprintf("Missing labels: %v", [missing])
        }
```

### Infrastructure Validation
```rego
package terraform

# Enforce encryption on S3 buckets
deny[msg] {
    resource := input.resources["aws_s3_bucket"][_]
    not resource.server_side_encryption_configuration
    msg := "S3 bucket must have encryption enabled"
}

# Require tags on all resources
deny[msg] {
    resource := input.resources["aws_instance"][_]
    not resource.tags["Environment"]
    msg := "All EC2 instances must have Environment tag"
}
```

## Admission Controller Integration

### Kubernetes Gatekeeper
```yaml
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sRequiredLabels
metadata:
  name: require-labels
spec:
  match:
    kinds:
    - apiGroups: [""]
      kinds: ["Pod"]
    excludedNamespaces: ["kube-system"]
  parameters:
    labels:
    - owner
    - app
    - environment
```

### Policy Results
```
✅ Pod passes policy
❌ Pod missing "owner" label → Admission denied
⚠️ Warning: Pod has deprecated label format
```

## Data-Driven Policies

### Load External Data
```rego
package kubernetes

import data.company_config

# Use approved registry list from external data
deny[msg] {
    image := input.request.object.spec.containers[_].image
    registry := extract_registry(image)
    not registry in company_config.approved_registries
    msg := sprintf("Registry %v not approved", [registry])
}

extract_registry(image) = registry {
    parts := split(image, "/")
    registry := parts[0]
}
```

## Production Deployment

### Policy Enforcement
```yaml
apiVersion: constraints.gatekeeper.sh/v1beta1
kind: K8sRequiredLabels
metadata:
  name: require-labels
spec:
  enforcementAction: deny  # deny or dryrun
  match:
    kinds:
    - apiGroups: ["apps"]
      kinds: ["Deployment"]
  parameters:
    requiredLabels: ["app", "owner", "environment"]
```

### Gradual Rollout
```
Phase 1: dryrun - Audit violations
Phase 2: dryrun - Notify teams
Phase 3: deny - Enforce strictly
```

## Common Policies

### Security
```rego
# Require PCI compliance
- No root user
- Encryption at rest
- Encryption in transit
- No hardcoded secrets
```

### Cost
```rego
# Limit resource sizes
- Max CPU: 4 cores
- Max Memory: 8Gi
- Require resource requests
- Enforce instance types
```

### Governance
```rego
# Organizational requirements
- All resources tagged
- Standard naming convention
- Owner contact required
- Cost center assignment
```

## Best Practices

### 1. Clear Policies
```rego
# ✅ Clear message
deny[msg] {
    msg := "Pod must have CPU limit set under spec.containers[*].resources.limits.cpu"
}

# ❌ Vague message
deny[msg] {
    msg := "Invalid configuration"
}
```

### 2. Exceptions
```rego
# Allow exceptions for specific cases
allow {
    input.request.namespace == "kube-system"
}

deny[msg] {
    not allow
    msg := "Policy violation"
}
```

### 3. Testing
```bash
# Test policies locally
opa test -v kubernetes_test.rego

# Validate policy syntax
opa build .

# Run against sample input
opa eval -d kubernetes.rego 'data.kubernetes.deny' -i sample_pod.json
```

## Challenges

### Performance
- Too many policies slow admission
- Solution: Optimize Rego code, use efficient queries

### Complexity
- Policy logic becomes hard to maintain
- Solution: Modular policies, clear documentation

### Debugging
- When denied, unclear why
- Solution: Clear error messages, policy audit logs

## Metrics

Track:
- Policy violations over time
- Most common violations
- Exception requests
- Policy audit trail

## Conclusion

OPA provides:
- Flexible policy definition
- Multi-purpose (Kubernetes, Terraform, AWS)
- Enforcement without code changes
- Compliance automation

Essential for enterprise governance.

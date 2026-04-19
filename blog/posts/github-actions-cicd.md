---
title: "GitHub Actions for Production-Grade CI/CD"
author: "DevCloudX Team"
date: "2026-03-25"
category: "Automation"
excerpt: "Build robust CI/CD pipelines using GitHub Actions"
tags: ["github", "actions", "automation", "cicd"]
slug: "github-actions-cicd"
---

# GitHub Actions for Production-Grade CI/CD

GitHub Actions provides integrated CI/CD directly in GitHub repositories.

## Basic Workflow

```yaml
name: Build and Deploy
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install dependencies
      run: |
        pip install -r requirements.txt
    
    - name: Run tests
      run: pytest
    
    - name: Build image
      run: docker build -t myapp:${{ github.sha }} .
    
    - name: Push image
      run: docker push myapp:${{ github.sha }}
```

## Advanced Features

### Matrix Testing
```yaml
test:
  runs-on: ${{ matrix.os }}
  strategy:
    matrix:
      os: [ubuntu-latest, windows-latest, macos-latest]
      python-version: ['3.9', '3.10', '3.11']
  steps:
    - run: pytest
```

### Conditional Steps
```yaml
- name: Deploy to production
  if: github.ref == 'refs/heads/main' && github.event_name == 'push'
  run: kubectl apply -f deploy.yaml
```

### Environment Variables
```yaml
env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    environment: production
    steps:
    - run: echo ${{ secrets.DATABASE_PASSWORD }}
```

## Reusable Workflows

```yaml
# .github/workflows/deploy.yaml
name: Reusable Deploy
on:
  workflow_call:
    inputs:
      environment:
        required: true
        type: string
    secrets:
      deploy_token:
        required: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - name: Deploy
      run: |
        echo "Deploying to ${{ inputs.environment }}"
```

## Custom Actions

```yaml
# .github/actions/notify/action.yaml
name: Notify Team
description: Send deployment notification
inputs:
  status:
    description: Deployment status
    required: true
runs:
  using: node16
  main: index.js
```

## Release Management

```yaml
name: Release
on:
  push:
    tags: ['v*']

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Create Release
      uses: actions/create-release@v1
      with:
        tag_name: ${{ github.ref }}
        release_name: Release ${{ github.ref }}
        draft: false
        prerelease: false
```

## Security

### Protected Environments
```yaml
environment:
  name: production
  deployment-branch-policy:
    protected-branches: true
    custom-deployment-branch-policies: false
  reviewers:
    - type: Team
      id: 12345
```

### Secret Scanning
```yaml
- name: Run secret scan
  run: |
    pip install detect-secrets
    detect-secrets scan > .secrets.baseline
```

## Optimization

### Caching
```yaml
- uses: actions/cache@v3
  with:
    path: ~/.cache/pip
    key: ${{ runner.os }}-pip-${{ hashFiles('**/requirements.txt') }}
    restore-keys: ${{ runner.os }}-pip-
```

### Concurrency Control
```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

## Cost Management

### Self-Hosted Runners
```yaml
runs-on: [self-hosted, Linux, docker]
```

### Timeout
```yaml
timeout-minutes: 60
```

## Best Practices

1. **Use starter workflows** - GitHub provides templates
2. **Reuse workflows** - DRY principle
3. **Secure secrets** - Never in code
4. **Monitor usage** - Avoid unnecessary runs
5. **Regular updates** - Action versions

## Common Use Cases

### Auto-Merge
```yaml
- uses: pascalgn/automerge-action@v0.15.3
  with:
    github_token: ${{ secrets.GITHUB_TOKEN }}
```

### Container Build/Push
```yaml
- uses: docker/build-push-action@v4
  with:
    push: true
    tags: myapp:latest
```

### Deploy to Kubernetes
```yaml
- uses: Azure/k8s-deploy@v4
  with:
    manifests: k8s/
    images: myimage:latest
```

## Conclusion

GitHub Actions:
- Tight GitHub integration
- No external CI/CD needed
- Good for GitHub-first teams
- Cost-effective for public repos
- Sufficient for most needs

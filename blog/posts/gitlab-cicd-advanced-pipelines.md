---
title: "GitLab CI/CD: Advanced Pipelines and Deployment Strategies"
author: "DevCloudX Team"
date: "2026-03-29"
category: "Automation"
excerpt: "Master GitLab CI/CD for sophisticated deployment pipelines"
tags: ["gitlab", "cicd", "automation", "devops"]
slug: "gitlab-cicd-advanced-pipelines"
---

# GitLab CI/CD: Advanced Pipelines and Deployment Strategies

GitLab CI/CD provides integrated pipeline capabilities with Kubernetes, Docker, and deployment flexibility.

## Basic Pipeline

### .gitlab-ci.yml
```yaml
stages:
  - build
  - test
  - deploy

build:
  stage: build
  image: docker:latest
  services:
    - docker:dind
  script:
    - docker build -t myapp:$CI_COMMIT_SHA .
    - docker push myapp:$CI_COMMIT_SHA

test:
  stage: test
  image: python:3.11
  script:
    - pip install -r requirements.txt
    - pytest tests/

deploy:
  stage: deploy
  image: kubectl:latest
  script:
    - kubectl set image deployment/myapp myapp=myapp:$CI_COMMIT_SHA
```

## Advanced Features

### Environment-Specific Deployment
```yaml
deploy_staging:
  stage: deploy
  environment:
    name: staging
    url: https://staging.example.com
  script:
    - kubectl --context=staging apply -f k8s/
  only:
    - develop

deploy_production:
  stage: deploy
  environment:
    name: production
    url: https://example.com
  script:
    - kubectl --context=production apply -f k8s/
  only:
    - main
  when: manual  # Require manual trigger
```

### Matrix Builds
```yaml
test:
  stage: test
  parallel:
    matrix:
    - PYTHON_VERSION: ["3.9", "3.10", "3.11"]
      DJANGO_VERSION: ["3.2", "4.0", "4.1"]
  image: python:$PYTHON_VERSION
  script:
    - pip install Django==$DJANGO_VERSION
    - pytest
```

### Artifacts and Caching
```yaml
build:
  stage: build
  artifacts:
    paths:
    - build/
    - dist/
    expire_in: 1 week
  cache:
    paths:
    - .cargo/
    - target/
  script:
    - cargo build --release
```

## Deployment Strategies

### Blue-Green Deployment
```yaml
deploy_green:
  stage: deploy
  script:
    - kubectl apply -f green-deployment.yaml
    - sleep 60  # Wait for health checks
    - kubectl patch service myapp -p '{"spec":{"selector":{"version":"green"}}}'
    - kubectl delete deployment green-old
```

### Canary Deployment
```yaml
deploy_canary:
  stage: deploy
  script:
    - kubectl apply -f canary-deployment.yaml
    - kubectl patch virtualservice myapp --type merge -p '{"spec":{"hosts":[{"name":"myapp","http":[{"match":[{"uri":{"prefix":"/"}}],"route":[{"destination":{"host":"myapp","subset":"stable"},"weight":95},{"destination":{"host":"myapp","subset":"canary"},"weight":5}]}]}]}}'
    - wait_for_canary_metrics()
    - if canary_healthy; then promote_to_stable; else rollback; fi
```

### Rolling Deployment
```yaml
deploy:
  stage: deploy
  script:
    - kubectl set image deployment/myapp myapp=myapp:$CI_COMMIT_SHA
    - kubectl rollout status deployment/myapp
```

## Security

### Secrets Management
```yaml
deploy:
  script:
    # GITLAB_CI_TOKEN is protected, masked variable
    - curl -H "PRIVATE-TOKEN: $GITLAB_CI_TOKEN" https://gitlab.com/api/v4/projects
  variables:
    DATABASE_PASSWORD: $DB_PASS  # Protected variable
```

### Dependency Scanning
```yaml
dependency:
  stage: test
  image: python:3.11
  script:
    - pip install safety
    - safety check --json > dependency-report.json
  artifacts:
    reports:
      dependency_scanning: dependency-report.json
```

### Container Scanning
```yaml
scan:
  stage: test
  script:
    - docker pull $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
    - trivy image $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
  artifacts:
    reports:
      container_scanning: gl-container-scanning-report.json
```

## Approval and Gating

### Merge Request Approvals
```yaml
deploy_production:
  stage: deploy
  environment:
    name: production
  script:
    - kubectl apply -f prod-deployment.yaml
  only:
    - main
  when: manual
  allow_failure: false
```

### Protected Environment
```
Environment: production
Protection:
- Require approval before deployment
- Restrict to specific users/groups
- Required CI pipeline status
- Allow list of deployment zones
```

## Performance Optimization

### Parallel Execution
```yaml
test:
  stage: test
  parallel: 5  # Run in 5 parallel jobs
  script:
    - pytest tests/unit/
  
  test_integration:
    script:
      - pytest tests/integration/
```

### Caching Strategy
```yaml
cache:
  key:
    files:
    - Gemfile.lock
  paths:
  - vendor/
```

## Monitoring and Logging

### Job Artifacts
```yaml
test:
  script:
    - pytest --junitxml=report.xml
  artifacts:
    reports:
      junit: report.xml
      coverage_report:
        coverage_format: cobertura
        path: coverage.xml
```

### Job Trace
```
View real-time logs under "Jobs" section
Debug failed jobs with full execution trace
```

## Best Practices

### 1. Keep .gitlab-ci.yml DRY
```yaml
.deploy_template: &deploy_template
  stage: deploy
  image: kubectl:latest
  script:
    - kubectl apply -f k8s/

deploy_staging:
  <<: *deploy_template
  environment: staging

deploy_prod:
  <<: *deploy_template
  environment: production
```

### 2. Use Templates
```yaml
include:
  - template: Auto-DevOps.gitlab-ci.yml
  - project: 'company/ci-templates'
    ref: main
    file: '/base.yml'
```

### 3. Failure Handling
```yaml
deploy:
  script:
    - kubectl apply -f deployment.yaml
  after_script:
    - |
      if [ $? -ne 0 ]; then
        kubectl rollback deployment/myapp
        send_alert "Deployment failed - rolled back"
      fi
```

## Conclusion

GitLab CI/CD provides:
- Integrated VCS and CI/CD
- Flexible pipelines
- Deployment strategies
- Security scanning
- Enterprise features

Ideal for organizations with all-in-one platform needs.

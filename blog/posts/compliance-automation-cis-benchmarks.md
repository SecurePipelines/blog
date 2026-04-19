---
title: "Compliance Automation: CIS Benchmarks in Terraform"
author: "DevCloudX Team"
date: "2026-03-20"
category: "DevSecOps"
excerpt: "Automate compliance checks for cloud infrastructure"
tags: ["devops", "compliance", "terraform"]
slug: "compliance-automation-cis-benchmarks"
---

# Compliance Automation: CIS Benchmarks in Terraform

Integrate CIS Benchmarks into IaC to maintain compliance automatically.

## CIS Benchmark Checks

### EC2 Instance Hardening
```hcl
resource "aws_instance" "compliant" {
  # Enforce IMDSv2
  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"  # IMDSv2
    http_put_response_hop_limit = 1
  }

  # Disable public IP
  associate_public_ip_address = false

  # Enable detailed monitoring
  monitoring = true

  # Encrypted root volume
  root_block_device {
    volume_type = "gp3"
    encrypted   = true
  }

  tags = {
    CISCompliance = "true"
  }
}
```

### Security Group Compliance
```hcl
resource "aws_security_group" "compliant" {
  name = "app-sg"

  # Deny by default
  ingress = [
    {
      from_port   = 443
      to_port     = 443
      protocol    = "tcp"
      cidr_blocks = ["10.0.0.0/8"]  # Specific CIDR
      description = "HTTPS from internal"
    }
  ]

  egress = [
    {
      from_port   = 0
      to_port     = 0
      protocol    = "-1"
      cidr_blocks = ["0.0.0.0/0"]
      description = "All outbound"
    }
  ]
}
```

### S3 Bucket Compliance
```hcl
resource "aws_s3_bucket" "compliant" {
  bucket = "my-compliant-bucket"

  versioning {
    enabled = true
  }

  server_side_encryption_configuration {
    rule {
      apply_server_side_encryption_by_default {
        sse_algorithm = "AES256"
      }
    }
  }

  logging {
    target_bucket = aws_s3_bucket.logs.id
    target_prefix = "access-logs/"
  }

  public_access_block_configuration {
    block_public_acls       = true
    block_public_policy     = true
    ignore_public_acls      = true
    restrict_public_buckets = true
  }
}
```

## Automated Validation

### TFLint
```bash
# Install
curl https://raw.githubusercontent.com/terraform-linters/tflint/master/install_linux.sh | bash

# Check compliance
tflint --init
tflint --format json > report.json
```

### Checkov
```bash
# Install
pip install checkov

# Scan Terraform
checkov -d . --framework terraform --output json
```

## Policy as Code

### OPA/Rego for Terraform
```rego
package terraform

deny[msg] {
    resource := input.resource.aws_instance[_]
    resource.instance_type == "t2.micro"
    msg = "t2.micro instance type not allowed in production"
}

deny[msg] {
    resource := input.resource.aws_s3_bucket[_]
    not resource.server_side_encryption_configuration
    msg = "S3 bucket must have encryption"
}
```

## Continuous Compliance

### GitOps Validation
```yaml
# .gitlab-ci.yml
compliance_check:
  stage: validate
  script:
    - checkov -d . --framework terraform
    - tflint
  allow_failure: false  # Block if non-compliant
```

## Test Compliance

```python
# terraform_compliance_test.py
import pytest
from terraform_compliance.runner import Runner

def test_ec2_compliant():
    runner = Runner(root_dir="./terraform")
    runner.run()
    
    # Verify all EC2 instances have IMDSv2
    assert runner.check_attribute(
        resource_type="aws_instance",
        attribute_path="metadata_options.http_tokens",
        expected_value="required"
    )
```

## Monitoring Compliance

### AWS Config Rules
```yaml
# Automatic compliance monitoring
- EC2 instances must use IMDSv2
- S3 buckets must be encrypted
- CloudTrail must be enabled
- VPC Flow Logs must be enabled
- RDS encryption must be enabled

Real-time compliance dashboard
Alert on violations
```

## Reporting

### Compliance Score
```
Total resources: 150
Compliant: 140
Non-compliant: 10
Compliance score: 93.3%

Top violations:
1. Missing encryption (5 resources)
2. Public access enabled (3 resources)
3. Logging disabled (2 resources)
```

## Remediation

### Auto-Remediation Terraform
```hcl
resource "aws_security_group" "remediate" {
  # Remove insecure rule
  dynamic "ingress" {
    for_each = [for rule in this.existing_rules : rule if rule.cidr != "0.0.0.0/0"]
    content {
      from_port = ingress.value.from_port
      to_port   = ingress.value.to_port
      # ...
    }
  }
}
```

## Conclusion

Compliance automation:
- Prevents violations before deployment
- Maintains audit trail
- Reduces manual reviews
- Ensures consistency
- Enables rapid remediation

Essential for regulated industries.

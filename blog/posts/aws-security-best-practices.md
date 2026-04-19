---
title: "AWS Security Best Practices: Defense in Depth"
author: "DevCloudX Team"
date: "2026-04-09"
category: "Cloud"
excerpt: "Implement comprehensive security across AWS infrastructure and services"
tags: ["aws", "cloud", "security", "best-practices"]
slug: "aws-security-best-practices"
---

# AWS Security Best Practices: Defense in Depth

AWS security requires a multi-layered approach spanning identity, applications, data, and network.

## Identity and Access Management (IAM)

### Principle of Least Privilege
```yaml
# ❌ TOO PERMISSIVE
Version: '2012-10-17'
Statement:
- Effect: Allow
  Action: '*'
  Resource: '*'

# ✅ LEAST PRIVILEGE
Version: '2012-10-17'
Statement:
- Effect: Allow
  Action:
  - ec2:DescribeInstances
  - ec2:DescribeSecurityGroups
  Resource: '*'
- Effect: Allow
  Action:
  - s3:GetObject
  - s3:PutObject
  Resource: arn:aws:s3:::my-bucket/app/*
```

### IAM Best Practices
- Use roles instead of IAM users for services
- Enable MFA for all human users
- Rotate access keys every 90 days
- Use temporary credentials via STS
- Enable CloudTrail for IAM activity

## Network Security

### VPC Architecture
```
Internet Gateway
    ↓
Public Subnet (NAT Gateway, Bastion)
    ↓
Private Subnet (Application Servers)
    ↓
Isolated Subnet (Databases, Secrets)
```

### Security Groups
```yaml
SecurityGroup:
  Description: Application tier
  VpcId: vpc-12345
  SecurityGroupIngress:
  - IpProtocol: tcp
    FromPort: 8080
    ToPort: 8080
    SourceSecurityGroupId: sg-alb  # From ALB only
  - IpProtocol: tcp
    FromPort: 443
    ToPort: 443
    SourceSecurityGroupId: sg-alb

  SecurityGroupEgress:
  - IpProtocol: tcp
    FromPort: 3306
    ToPort: 3306
    DestinationSecurityGroupId: sg-database  # To DB only
```

### Network ACLs
```
Default: Allow all traffic
Production: Explicit allow list
- Allow HTTP from ALB
- Allow HTTPS from ALB
- Allow database connections
- Deny everything else
```

## Data Protection

### Encryption at Rest
```
S3:
- Enable default encryption (KMS)
- Block public access
- Enable versioning
- Enable MFA delete

RDS:
- Enable encryption at rest
- Use AWS KMS keys
- Automatic backups encrypted
- Instance level encryption

EBS:
- Enable encryption by default
- Use customer-managed KMS keys
- Encrypt snapshots
```

### Encryption in Transit
```
Implementation:
- TLS 1.2+ for all communications
- HTTPS only for web applications
- VPN or private links for service communication
- Rotate TLS certificates before expiry
```

## Secrets Management

### AWS Secrets Manager
```python
import boto3
import json

client = boto3.client('secretsmanager')

# Store secret
client.create_secret(
    Name='prod/database/password',
    SecretString=json.dumps({
        'username': 'admin',
        'password': 'secret123'
    }),
    KmsKeyId='arn:aws:kms:...'
)

# Retrieve secret
response = client.get_secret_value(SecretId='prod/database/password')
secret = json.loads(response['SecretString'])
```

### Rotation Strategy
```yaml
Secret: Database password
RotationRules:
  AutomaticallyAfterDays: 30
RotationLambdaFunction: rotate-db-password
  - Generate new password
  - Update in database
  - Update in Secrets Manager
  - Verify connectivity
```

## Logging and Monitoring

### CloudTrail Configuration
```yaml
CloudTrail:
  S3Bucket: audit-logs
  IncludeGlobalServiceEvents: true
  IsLogging: true
  EventSelectors:
    - IncludeManagementEvents: true
      ReadWriteType: All
    - DataResources:
      - Type: AWS::S3::Object
        Values: ['arn:aws:s3:::*']
```

### CloudWatch Monitoring
```
Create alarms for:
- Unauthorized API calls
- Root account usage
- IAM policy changes
- Security group modifications
- Network ACL changes
- Critical failed login attempts
```

## Application Security

### Web Application Firewall (WAF)
```yaml
WebACL:
  Rules:
  - Name: RateLimitRule
    Type: RATE_BASED
    RateLimit: 2000
    Action: BLOCK
  
  - Name: SQLInjectionRule
    Type: MANAGED
    VendorName: AWS
    Name: AWSManagedRulesSQLiRuleSet
    Action: BLOCK
  
  - Name: XSSRule
    Type: MANAGED
    VendorName: AWS
    Name: AWSManagedRulesKnownBadInputsRuleSet
    Action: BLOCK
```

## API Security

### API Gateway Security
```python
# Implement request validation
api = apigateway.RestApi(
    validation_schema=apigateway.JsonSchema(
        type=apigateway.JsonSchemaType.OBJECT,
        properties={
            'username': {
                'type': apigateway.JsonSchemaType.STRING,
                'min_length': 3
            },
            'password': {
                'type': apigateway.JsonSchemaType.STRING,
                'min_length': 8
            }
        },
        required=['username', 'password']
    )
)

# Enable throttling
api.add_stage(
    stage_name='prod',
    throttle_settings=apigateway.ThrottleSettings(
        rate_limit=10000,
        burst_limit=50000
    )
)
```

## Compliance

### CIS AWS Foundations Benchmark
```
Monitor score for:
- Ensure MFA is enabled for all IAM users
- Ensure CloudTrail is enabled
- Ensure S3 bucket versioning is enabled  
- Ensure RDS encryption is enabled
- Ensure VPC Flow Logs enabled

Use AWS Config Rules for automated checking
```

### Regular Audits
```
Quarterly:
- Security group rule review
- IAM policy review
- S3 bucket ACL review
- Network architecture review

Annually:
- Penetration testing
- Security assessment
- Disaster recovery testing
- Compliance audit
```

## Incident Response

### Preparation
- Create incident response playbook
- Establish communication plan
- Define escalation paths
- Pre-create forensics tools

### Detection
- CloudTrail analysis
- VPC Flow Logs review
- GuardDuty findings
- CloudWatch alarms

### Response
- Isolate compromised resources
- Preserve forensic evidence
- Notify stakeholders
- Begin investigation

### Recovery
- Restore from backups
- Patch vulnerabilities
- Validate integrity
- Monitor closely

## Conclusion

AWS security is a continuous journey requiring:
1. Strong identity controls
2. Network segmentation
3. Data encryption
4. Comprehensive logging
5. Regular monitoring
6. Incident response capability

Security is everyone's responsibility—build secure by default.

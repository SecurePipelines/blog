---
title: "Secrets Rotation and Management in Production"
author: "DevCloudX Team"
date: "2026-03-27"
category: "DevSecOps"
excerpt: "Implement automated secrets rotation for database credentials and API keys"
tags: ["devsecops", "secrets", "security", "automation"]
slug: "secrets-rotation-management"
---

# Secrets Rotation and Management in Production

Automated secrets rotation prevents credential exposure and reduces breach impact.

## Rotation Strategy

### Lifecycle
```
1. Generate new secret
2. Store in vault
3. Update application
4. Test connectivity
5. Monitor usage
6. Retire old secret
7. Archive for audit
```

### Timeline
```
Database passwords: Every 30 days
API keys: Every 90 days
TLS certificates: Every 270 days
SSH keys: Every 180 days
```

## Implementation with Vault

### Enable Rotation
```bash
vault write -f transit/rotate/mykey

vault write database/rotate-root/postgres
```

### Automatic Rotation
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: postgres-secret
  annotations:
    secrets.hashicorp.com/rotation-period: "30d"
type: Opaque
data:
  username: cG9zdGdyZXM=
  password: c2VjcmV0
```

## Zero-Downtime Rotation

### Dual-Credential Approach
```
Time: T+0

Step 1: Create new credential
- Old password still works
- New password created
- Both valid

Step 2: Update application (rolling)
- Pod 1: Switch to new password
- Pod 2: Switch to new password
- Pod 3: Switch to new password

Step 3: Continue serving requests
- No downtime
- Gradual transition
- Rollback possible

Step 4: Retire old credential
- After all pods transitioned
- Wait 24 hours
- Remove old password
```

## Database Password Rotation

### PostgreSQL Example
```python
class PostgresRotator:
    def rotate(self, user, new_password):
        # 1. Connect with admin
        conn = psycopg2.connect(
            dbname='postgres',
            user='admin',
            password=os.getenv('ADMIN_PASSWORD')
        )
        cursor = conn.cursor()
        
        # 2. Create new password
        cursor.execute(
            f"ALTER ROLE {user} WITH PASSWORD %s",
            (new_password,)
        )
        
        # 3. Test connection with new password
        try:
            test_conn = psycopg2.connect(
                dbname='postgres',
                user=user,
                password=new_password
            )
            test_conn.close()
        except:
            # Revert if test fails
            raise
        
        # 4. Update vault
        vault.write(f'secret/postgres/{user}', password=new_password)
        
        # 5. Signal application to reload
        notify_application()
        
        conn.commit()
        conn.close()
```

## API Key Rotation

### AWS Example
```python
class AWSKeyRotator:
    def rotate(self, username):
        iam = boto3.client('iam')
        
        # 1. List current access keys
        keys = iam.list_access_keys(UserName=username)['AccessKeyMetadata']
        
        # 2. Create new access key
        response = iam.create_access_key(UserName=username)
        new_key = response['AccessKey']
        
        # 3. Store new key
        vault.write(f'secret/aws/{username}',
            access_key_id=new_key['AccessKeyId'],
            secret_access_key=new_key['SecretAccessKey']
        )
        
        # 4. Update application
        notify_application()
        
        # 5. Wait for deployment to use new key
        time.sleep(300)
        
        # 6. Deactivate old key
        for key in keys:
            if key['Status'] == 'Active':
                iam.update_access_key(
                    UserName=username,
                    AccessKeyId=key['AccessKeyId'],
                    Status='Inactive'
                )
                
                # Archive old key
                log_archive(username, key['AccessKeyId'])
                
                # Delete after audit period
                schedule_deletion(key['AccessKeyId'], days=90)
```

## Certificate Rotation

### Let's Encrypt with cert-manager
```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: myapp-cert
spec:
  secretName: myapp-tls
  issuerRef:
    name: letsencrypt-prod
    kind: Issuer
  dnsNames:
  - myapp.example.com
  # Auto-rotate 30 days before expiry
  renewBefore: 720h
```

## Monitoring

### Alerts
```
✓ Certificate expires in 30 days → Renew
✓ Password last rotated > 35 days → Schedule rotation
✓ API key unused for 90 days → Investigate or revoke
✓ Rotation failed → Alert ops team
```

## Best Practices

1. **Never store secrets in code**
2. **Encrypt secrets at rest**
3. **Audit all secret access**
4. **Automatic rotation**
5. **Dual-credential during transition**
6. **Immediate revocation on breach**

## Challenges

### Application Restart
- Some apps need restart for new secrets
- Solution: Graceful reload, sidecar reloader

### Testing
- Need prod-like environment
- Solution: Staging rotation dry-runs

### Compliance
- Audit trail required
- Solution: Comprehensive logging

## Automation

### Kubernetes Operator
```yaml
apiVersion: secrets.mycompany.com/v1
kind: SecretRotation
metadata:
  name: postgres
spec:
  target:
    kind: Secret
    name: postgres-creds
  rotationSchedule: "0 0 */30 * *"
  method: vault
  duration: 1h
```

## Conclusion

Automated secrets rotation:
- Reduces breach impact
- Enables compliance
- Reduces manual work
- Essential for production systems

Invest in automation early.

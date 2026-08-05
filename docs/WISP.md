# Written Information Security Program (WISP)

**Company:** Aevum Insurance Group LLC  
**Effective Date:** January 1, 2026  
**Owner:** Chief Compliance Officer / CISO  

## 1. Purpose

This WISP establishes the framework for protecting Nonpublic Personal Information (NPI) in compliance with GLBA, FTC Safeguards Rule, and state insurance data security laws (VA, MD, PA, FL).

## 2. Risk Assessment

### 2.1 Asset Inventory
- Customer Data (NPI): Names, addresses, DOB, beneficiary info
- Lead Data: Contact info, coverage interest  
- Employee Data: SSNs, payroll, benefits
- Business Data: Contracts, financials

### 2.2 Primary Threats
1. Phishing/social engineering
2. Credential attacks
3. Insider threats
4. Vendor compromise
5. Ransomware/malware

### 2.3 Vulnerability Management
- Quarterly external vulnerability scans
- Annual penetration testing
- Remediation SLAs: Critical (72h), High (2w), Medium (30d), Low (90d)

## 3. Access Controls

### 3.1 Authentication
- MFA required for ALL systems containing NPI
- Password minimum: 14 characters, complexity required
- Password manager mandatory (1Password/Bitwarden)

### 3.2 Authorization (RBAC)
| Role | Access Level |
|------|-------------|
| Advisor | Own clients only |
| Sales Manager | All customer NPI |
| Compliance | Audit access only |
| IT Admin | No business data |

### 3.3 Access Reviews
- New hire: Within 24 hours
- Termination: Immediate revocation
- Quarterly: Manager review
- Annual: Full certification

## 4. Encryption

### 4.1 Data in Transit
- TLS 1.3 enforced externally
- HSTS enabled
- Cloudflare Full Strict SSL/TLS

### 4.2 Data at Rest
- AES-256 for all NPI storage
- FileVault2 (macOS) / BitLocker (Windows)
- AWS S3 SSE-KMS for backups

## 5. Vendor Management

### 5.1 Tier Classification
- Tier 1 (Critical): Handles NPI - SOC 2 Type II required, annual review
- Tier 2 (High): Limited NPI - SOC 2 Type I or ISO 27001
- Tier 3/4: Basic questionnaire

### 5.2 Critical Vendors
| Vendor | Service | Status |
|--------|---------|--------|
| HubSpot | CRM | SOC 2 Type II |
| BackNine | Quote Engine | Pending |
| TrustedForm | Consent Recording | Pending |
| Cloudflare | CDN/WAF | SOC 2 Type II |
| AWS | Infrastructure | SOC 2 Type II |

## 6. Employee Training

### 6.1 Requirements
- New hire: Security + privacy training (week 1)
- Annual refresher for all employees
- Quarterly phishing simulations
- Goal: <5% click rate, >80% report rate

### 6.2 Records
- Retention: 5 years post-employment
- Tracked in LMS/HRIS

## 7. Incident Response

### 7.1 Classification
| Severity | Definition | Timeline |
|----------|------------|----------|
| Critical | Breach >100 individuals | Immediate (1h) |
| High | Breach <100 individuals | 4 hours |
| Medium | Suspected/contained | 24 hours |
| Low | No data impact | 72 hours |

### 7.2 IR Team
- Incident Commander: CEO
- Technical Lead: CTO/MSP
- Legal: External counsel
- Communications: CMO
- Customer Support: Head of Ops

### 7.3 Regulatory Notification
| State | Timeline | Consumer Notice |
|-------|----------|-----------------|
| Virginia | 3 business days | ASAP |
| Maryland | 3 business days | ASAP |
| Pennsylvania | 5 business days | ASAP |
| Florida | 30 days | 30 days |

## 8. Monitoring & Testing

### 8.1 Continuous Monitoring
- SIEM: Splunk/Datadog
- EDR: CrowdStrike/Defender
- Alerts: Failed logins, privilege escalation, data export anomalies

### 8.2 Testing Schedule
| Test | Frequency | Owner |
|------|-----------|-------|
| Vulnerability Scan | Quarterly | IT Security |
| Penetration Test | Annual | Third-party |
| Phishing Simulation | Quarterly | Compliance |
| Disaster Recovery Test | Annual | Ops Lead |
| WISP Review | Annual | CCO |

## 9. Physical Security

- Badge access required
- Clean desk policy
- Full disk encryption on all devices
- MDM enrollment (Jamf/Intune)
- Remote wipe capability
- No BYOD for NPI access

## 10. Data Retention

| Data Type | Period | Storage |
|-----------|--------|---------|
| Customer policies | 7 years | HubSpot + S3 Glacier |
| Lead records (no sale) | 3 years | HubSpot |
| Consent recordings | 5 years | TrustedForm |
| Ad files | 5 years | S3 Glacier |
| Incident reports | 7 years | Encrypted S3 |

## 11. Compliance Oversight

### 11.1 Roles
- Board: Annual WISP review
- CEO: Ultimate accountability
- CCO/CISO: Implementation, monthly metrics
- Department Heads: Quarterly access reviews
- All Employees: Annual training, incident reporting

### 11.2 Monthly Dashboard
- Security incidents by severity
- Phishing simulation results
- Patch compliance %
- MFA adoption rate
- Vendor review status

### 11.3 Program Updates
This WISP reviewed/updated:
- Annually (minimum)
- After material security incident
- Upon significant business/technology changes
- When regulatory requirements change

---

**Approval:**

___________________________  
CEO, Aevum Insurance Group LLC  
Date: _______________

___________________________  
Chief Compliance Officer  
Date: _______________

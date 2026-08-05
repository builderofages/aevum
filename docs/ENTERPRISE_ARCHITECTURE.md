# Aevum Insurance Group — Enterprise Architecture & Operations Manual

## Executive Summary

This document outlines the complete technology stack, operational procedures, and compliance framework for Aevum Insurance Group to operate as a $200M+ life insurance carrier-grade agency.

---

## 1. Technology Stack (Fortune 500 Grade)

### 1.1 Core Infrastructure

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Hosting** | Cloudflare Pages + AWS CloudFront | 99.99% SLA, DDoS protection, global edge |
| **DNS** | Cloudflare DNS Pro | DNSSEC, failover routing |
| **SSL/TLS** | Cloudflare Origin CA + HSTS | Zero-trust encryption |
| **WAF** | Cloudflare WAF (OWASP Top 10 + custom rules) | Block SQLi, XSS, bot traffic |
| **DDoS Protection** | Cloudflare Magic Transit | L3/L7 attack mitigation |

### 1.2 Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE EDGE                          │
│  (CDN + WAF + DDoS + Bot Management + Rate Limiting)        │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                 STATIC FRONTEND (GitHub Pages)              │
│  - HTML5/CSS3/Vanilla JS (no build step)                    │
│  - Subresource Integrity (SRI) hashes                       │
│  - Content Security Policy (CSP) headers                    │
│  - Accessibility: WCAG 2.1 AA                               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              QUOTE ENGINE INTEGRATION LAYER                 │
│  - BackNine API (primary)                                   │
│  - Ethos for Agents API (secondary)                         │
│  - Carrier-direct e-app redirects                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    CRM & DATA LAYER                         │
│  - HubSpot (contact management, consent logging)            │
│  - Salesforce Financial Services Cloud (enterprise tier)    │
│  - TrustedForm/Jornaya (TCPA consent recording)             │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                 COMPLIANCE & SECURITY LAYER                 │
│  - OneTrust/TrustArc (consent management)                   │
│  - Vanta/Drata (SOC 2 Type II automation)                   │
│  - Splunk/Datadog (SIEM + monitoring)                       │
│  - AWS KMS (encryption key management)                      │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 Database & Storage

| Purpose | Technology | Compliance |
|---------|------------|------------|
| **Customer Data** | HubSpot (encrypted at rest) | SOC 2, GDPR-ready |
| **Consent Records** | TrustedForm immutable storage | FTC/FCC compliant |
| **Document Storage** | AWS S3 + Glacier (7-year retention) | HIPAA-eligible |
| **Backups** | AWS Backup (cross-region replication) | 99.999999999% durability |

### 1.4 Operating Systems & Workstations

| Role | OS | Security Controls |
|------|----|------------------|
| **Advisors** | macOS Sonoma + Jamf MDM | FileVault2, MDM enforcement |
| **Operations** | Windows 11 Enterprise + Intune | BitLocker, AppLocker |
| **Servers** | Ubuntu 22.04 LTS (hardened CIS benchmark) | Automated patching |
| **Mobile** | iOS 17+ (MDM-enrolled) | Remote wipe capability |

---

## 2. Compliance Framework

### 2.1 Licensing Matrix

| State | Individual License | Agency License | NPN | Status |
|-------|-------------------|----------------|-----|--------|
| FL (Resident) | 2-15 Life & Health | Agency L# pending | [NPN] | Required |
| MD (Non-Resident) | Non-resident 2-15 | Agency non-resident | [NPN] | Required |
| VA (Non-Resident) | Non-resident 2-15 | Agency foreign-qualified | [NPN] | Required + SCC filing |
| PA (Non-Resident) | Non-resident 2-15 | Agency non-resident | [NPN] | Required |

---

## 3. Security Architecture

See: `docs/WISP.md` for complete Written Information Security Program.

---

## 4. Operational Procedures

### 4.1 Daily Operations

| Time | Activity | Owner |
|------|----------|-------|
| 8:00 AM | System health check (Datadog dashboard) | Ops Lead |
| 8:15 AM | Lead queue review (HubSpot) | Sales Manager |
| 9:00 AM | Carrier submission batch #1 | Advisors |
| 12:00 PM | Compliance spot-check (random 5 files) | Compliance Officer |
| 2:00 PM | Carrier submission batch #2 | Advisors |
| 4:00 PM | End-of-day reconciliation | Finance |
| 5:00 PM | Backup verification | Ops Lead |

### 4.2 Weekly Operations

| Day | Activity |
|-----|----------|
| Monday | Team standup, pipeline review |
| Tuesday | Carrier relationship calls |
| Wednesday | Compliance committee meeting |
| Thursday | Underwriting疑难 cases review |
| Friday | Week close, ad file archival |

### 4.3 Monthly Operations

- Access control review
- Vendor performance review
- KPI dashboard to board
- Security metrics review
- Consent log audit (random sample)

### 4.4 Quarterly Operations

- Vulnerability scan (third-party)
- Phishing simulation
- Disaster recovery test
- Board compliance report
- WISP review checkpoint

### 4.5 Annual Operations

- SOC 2 Type II audit
- Penetration test (third-party)
- Full disaster recovery exercise
- License renewal (all states)
- CE completion tracking
- WISP full review and update
- Privacy policy review
- Carrier contract renewals

---

## 5. Technology Integrations

### 5.1 Quote & Apply Engines

**Primary: BackNine**
- API integration for real-time quotes
- White-label embed on `/quote` page
- Carrier-direct data flow (no PHI on our servers)

**Secondary: Ethos for Agents**
- Backup quoting engine
- Different carrier panel
- API fallback logic

**Carrier-Direct E-Apps:**
- Protective Life eApp
- Mutual of Omaha QuickApp
- Foresters Financial eApp
- Gerber Life eApp

### 5.2 CRM & Marketing

**HubSpot Enterprise:**
- Contact lifecycle management
- Deal pipeline tracking
- Email marketing (with consent)
- Live chat (handoff to advisor)
- Reporting dashboards

**TrustedForm:**
- TCPA consent recording
- Immutable timestamp + IP + form snapshot
- FTC-compliant record keeping

**OneTrust:**
- Cookie consent banner
- Preference center
- DSAR (Data Subject Access Request) workflow
- Privacy policy generator

### 5.3 Monitoring & Alerting

**Datadog:**
- Real-user monitoring (RUM)
- Synthetic monitoring (uptime checks)
- Log aggregation
- Custom dashboards

**PagerDuty:**
- On-call rotation
- Incident escalation
- SLA tracking

**Splunk:**
- SIEM (Security Information & Event Management)
- Threat detection
- Compliance reporting

---

## 6. Key Performance Indicators (KPIs)

### 6.1 Sales Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Lead-to-Quote Conversion | >65% | HubSpot |
| Quote-to-Application | >35% | HubSpot |
| Application-to-Issue | >75% | Carrier reports |
| Average Premium | $85/month | Finance |
| Persistency (13-month) | >90% | Carrier reports |

### 6.2 Operational Metrics

| Metric | Target | Threshold |
|--------|--------|-----------|
| First Response Time | <5 minutes | Critical if >15 min |
| Application Turnaround | <48 hours | Warning if >72 hrs |
| Issue Rate | >75% | Warning if <70% |
| NPS Score | >60 | Critical if <40 |

### 6.3 Compliance Metrics

| Metric | Frequency | Owner |
|--------|-----------|-------|
| Consent Log Audit | Monthly | Compliance |
| Ad File Completeness | Weekly | Marketing |
| Access Review | Quarterly | IT Security |
| WISP Testing | Annual | CISO |
| Breach Incidents | Real-time | All staff |

### 6.4 Technical Metrics

| Metric | Target | Tool |
|--------|--------|------|
| Uptime | 99.99% | Datadog |
| Page Load (LCP) | <2.5s | Google PageSpeed |
| First Input Delay | <100ms | Chrome UX Report |
| Cumulative Layout Shift | <0.1 | Web Vitals |
| Security Scan Pass | 100% | Qualys/Burp |

---

## 7. Disaster Recovery & Business Continuity

### 7.1 Recovery Objectives

| System | RTO (Recovery Time) | RPO (Recovery Point) |
|--------|---------------------|----------------------|
| Website | 1 hour | 15 minutes |
| CRM | 4 hours | 1 hour |
| Email | 2 hours | 15 minutes |
| Phone System | 30 minutes | N/A |

### 7.2 Backup Strategy

- **Website**: GitHub version control + Cloudflare cache
- **CRM**: HubSpot native backup + nightly export to S3
- **Documents**: AWS S3 + Glacier (7-year retention)
- **Consent Records**: TrustedForm immutable storage

### 7.3 Failover Procedures

1. **Website Down**: Activate Cloudflare "Always Online", switch to backup S3 bucket
2. **CRM Outage**: Switch to offline spreadsheet mode, sync when restored
3. **Phone System Failure**: Forward to mobile numbers, use Slack huddle
4. **Internet Outage**: Activate Starlink backup, switch to LTE hotspots

---

## 8. Ad File & Record Retention

### 8.1 What Constitutes an "Ad"

Per NAIC Model Regulation:
- Website pages (all versions)
- Social media posts
- Email campaigns
- Printed materials
- Scripts (phone, video, chatbot)
- Paid search ads
- Comparison charts
- Testimonials (with disclosures)

### 8.2 Retention Requirements

| Record Type | Retention Period | Storage |
|-------------|------------------|---------|
| Ad Files | 5 years (or state statute if longer) | GitHub artifacts + S3 |
| Consent Records | 5 years (FTC) | TrustedForm |
| Transaction Records | 7 years (IRS) | HubSpot + S3 Glacier |
| Complaints | 5 years after resolution | HubSpot + PDF archive |
| Training Records | 5 years | LMS + HRIS |
| WISP Documentation | 5 years after termination | Encrypted S3 |

### 8.3 Automated Archival Pipeline

```yaml
On every git push:
  1. HTML validation runs
  2. Compliance scan runs
  3. Site snapshot uploaded to GitHub Artifacts
  4. Artifact copied to S3 (lifecycle: 90 days → Glacier)
  5. Metadata indexed in compliance database
```

---

## 9. Budget Estimates (Annual)

| Category | Item | Cost |
|----------|------|------|
| **Licensing** | Initial + Renewal (4 states) | $3,000 |
| **CE Training** | Courses + exams | $2,000 |
| **E&O Insurance** | $1M/$1M policy | $4,500 |
| **Cyber Insurance** | $1M/$2M policy | $8,000 |
| **CRM** | HubSpot Enterprise | $50,000 |
| **Quote Engine** | BackNine | $12,000 |
| **Consent Recording** | TrustedForm | $3,600 |
| **CMP** | OneTrust | $15,000 |
| **Monitoring** | Datadog + PagerDuty | $18,000 |
| **Security** | Vanta (SOC 2) | $24,000 |
| **Pen Test** | Annual third-party | $15,000 |
| **Legal** | Compliance counsel retainer | $36,000 |
| **Cloud** | AWS + Cloudflare | $12,000 |
| **Backup/DR** | S3 + Glacier + Starlink | $6,000 |
| **Total** | | **$209,100/year** |

---

## 10. Launch Readiness Gate

**Before accepting ANY traffic:**

1. ✓ Brand name finalized (Aevum - CONFIRMED)
2. ✓ All licenses active (FL resident + MD/VA/PA non-resident)
3. ⏳ Footer populated with license numbers
4. ⏳ Legal pages published
5. ⏳ Quote engine integrated
6. ⏳ TCPA consent workflow live
7. ✓ WISP documented
8. ⏳ Incident response plan tested
9. ⏳ Cyber policy bound
10. ⏳ Carrier contracts executed
11. ⏳ E&O policy bound
12. ⏳ Website accessibility audit passed
13. ✓ First ad file snapshot archived (CI/CD)
14. ⏳ Staff training completed
15. ⏳ Disaster recovery test passed

**Sign-off Required:**
- [ ] CEO
- [ ] Compliance Officer
- [ ] Legal Counsel
- [ ] CTO/Security Lead

---

*Last Updated: January 2026*
*Next Review: Q2 2026*
*Owner: Chief Compliance Officer*

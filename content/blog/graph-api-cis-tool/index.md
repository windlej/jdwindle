---
title: "A Small Graph API Tool That Beat Manual Review"
date: 2026-08-22
draft: true
description: "Checking Microsoft 365 tenants against CIS with PowerShell and Graph, and getting one HTML report out instead of a morning of clicking per tenant."
tags: ["automation", "powershell", "graph-api", "cis"]
---

I got tired of opening the same five compliance screens one tenant at a time.

Multi-tenant Microsoft 365 setups drift one tenant at a time, and someone always wants the snapshot: which tenants enforce MFA, which still allow legacy auth, which have Conditional Access that's doing real work. By hand that's a morning per tenant, so I wrote a small tool that asks Graph instead.

## The tool

- Authenticates to each tenant through Microsoft Graph.
- Checks the settings that map to CIS: MFA registration, Conditional Access policies, legacy auth blocks, risky sign-in handling, and admin consent.
- Compares each tenant to the CIS baseline and flags the gaps.
- Writes one HTML report with one row per tenant. The report is license-aware, so it doesn't flag a missing P2 feature on a P1 tenant.

One file to send around instead of a stack of screenshots.

## Why Graph instead of the portal

The portal hides what doesn't exist, if a tenant doesn't have a setting you just see nothing. Graph returns what's configured, including the defaults the portal tucks behind a label, and a script runs the exact same check in every tenant every time.

Here's the shape of it:

```powershell
# pseudo - sanitized
$tenants | ForEach-Object {
  $policies = Invoke-GraphRequest -Tenant $_ -Endpoint "identity/conditionalAccess/policies"
  $mfa = Invoke-GraphRequest -Tenant $_ -Endpoint "reports/credentialUserRegistrationDetails"
  Compare-AgainstCIS -Policies $policies -Mfa $mfa -License $_.sku
} | Export-HtmlDashboard -Out report.html
```

The Graph calls were the easy part. Most of my time went into `Compare-AgainstCIS`, deciding what counts as a fail when licenses differ, because a P1 tenant without Identity Protection isn't failing the same way a P2 tenant without it is.

## Result

The whole tenant set gets checked the same way, and a review that took hours is now a few minutes of refreshing Graph and regenerating the report. The team gets one view of what each tenant needs.

## If you want to try it

If you're at a small MSP or a multi-tenant helpdesk and still checking this stuff by hand, start with one check. Pull MFA registration, add one more check a week, and worry about the dashboard later.

*Reusable against a personal developer tenant with sample data. CIS benchmarks, license-aware HTML.*

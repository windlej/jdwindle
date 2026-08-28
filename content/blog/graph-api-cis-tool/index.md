---
title: "A Small Graph API Tool That Beat Manual Review"
date: 2026-08-22
description: "Benchmarking ~15 Microsoft 365 tenants against CIS with PowerShell and an auto-generated HTML dashboard."
tags: ["automation", "powershell", "graph-api", "cis"]
---

I was tired of opening the same five compliance screens in 15 different tenants.

At Tegria I was supporting a handful of hospital and clinic environments, all on Microsoft 365, all drifting in different directions on security posture. Manager wanted a snapshot: which tenants have MFA enforced, which have legacy auth still allowed, which have Conditional Access actually doing something. Doing that by hand is a morning per tenant.

So I wrote a tool that asks Graph instead.

## What it does

- Authenticates to each tenant via Microsoft Graph.
- Checks settings that map to CIS: MFA registration, Conditional Access policies, legacy auth blocks, risky sign-in handling, admin consent, and a few others.
- Compares each tenant against the CIS baseline and flags gaps.
- Generates a single HTML report — one row per tenant, license-aware so it doesn't flag a missing P2 feature you don't pay for.

No portal. One file you can send.

## Why Graph and not the portal

The portal lies by omission. If a setting doesn't exist, it doesn't show up. Graph tells you what's actually configured, including the stuff the portal hides behind "defaults." And it's scriptable — same check, every tenant, every time.

A snippet is boring, but here's the shape that mattered:

```powershell
# pseudo — sanitized
$tenants | ForEach-Object {
  $policies = Invoke-GraphRequest -Tenant $_ -Endpoint "identity/conditionalAccess/policies"
  $mfa = Invoke-GraphRequest -Tenant $_ -Endpoint "reports/credentialUserRegistrationDetails"
  Compare-AgainstCIS -Policies $policies -Mfa $mfa -License $_.sku
} | Export-HtmlDashboard -Out report.html
```

The interesting part wasn't the Graph call. It was the `Compare-AgainstCIS` function — deciding what counts as a failure when two tenants have different licenses. A P1 tenant without Identity Protection isn't "failing" the same way a P2 tenant without it is.

## What changed

- ~15 environments assessed the same way, not 15 different clipboards.
- Manual review went from hours to minutes. The report is self-generating; you refresh Graph and it refreshes.
- Teams could see at a glance which tenants needed what, instead of arguing about screenshots.

## What it taught me

This is the first time I built a tool instead of using one. It's not large, it's not clever, it's just a loop over tenants that writes HTML. But it's the difference between knowing how to click and knowing how to fix.

If you run a small MSP or a multi-tenant helpdesk and you're still checking these things by hand, build the loop. Start with one check — MFA registration — and add one per week. The dashboard can wait.

*Built and tested at Tegria against a subset of Tegria client environments. ~15 tenants, CIS benchmarks, license-aware HTML.*

---
title: "A Graph API Tool for Checking M365 Tenants Against CIS"
weight: 4
draft: true
employer: "Tegria"
period: "2026"
summary: "Checking Microsoft 365 security posture by hand meant clicking through portals one tenant at a time. Built a PowerShell tool on the Graph API that benchmarks about 15 environments against CIS and writes one HTML report."
description: "PowerShell and Microsoft Graph tool that benchmarks Microsoft 365 tenants against CIS and generates a license-aware HTML dashboard."
role: "Built and tested the tool"
environment: "About 15 client Microsoft 365 environments with different license levels."
stack: ["PowerShell", "Microsoft Graph API", "CIS Benchmarks", "Microsoft 365 licensing"]
result: "One repeatable, license-aware posture report across about 15 environments instead of manual portal review."
---

## The problem

Reviewing Microsoft 365 security settings meant opening the same admin screens over and over, one tenant at a time, and the results depended on who did the clicking. Across around 15 environments that's slow, and easy to do slightly differently each time.

## What I did

Wrote a PowerShell tool that pulls tenant configuration through the Microsoft Graph API, compares it against CIS benchmark recommendations, and generates an HTML dashboard of the gaps.

The Graph calls were the easy part. The hard part was licensing: a tenant without a feature it isn't licensed for isn't failing the same way as a tenant that has the feature and left it off, so the report scopes each check to what the tenant actually pays for.

## Result

The same checks run the same way across every environment, and the output is one HTML report instead of a pile of screenshots. A re-run is a refresh, not a morning of clicking.

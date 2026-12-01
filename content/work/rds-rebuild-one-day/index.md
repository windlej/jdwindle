---
title: "Rebuilding a Remote Desktop Environment in One Day, Mid Tax Season"
weight: 2
draft: false
employer: "Philantech3"
period: "2023–2025"
summary: "A project team swapped a client's servers and left. Their RDS environment didn't work, it was tax season, and there was no handoff. Rebuilt it in a day for 20 staff."
description: "Emergency rebuild of a Remote Desktop Services environment, including licensing, NAT, firewall policy, and VPN, with no handoff documentation."
role: "L2 escalation, sole engineer on the rebuild"
environment: "Professional-services client, 20 staff working active client engagements during tax season."
stack: ["Windows Server", "Remote Desktop Services", "RD Gateway", "RDS licensing", "NAT and firewall policy", "VPN"]
result: "Full RDS environment rebuilt in one day; 20 staff back to work during their deadline period."
---

## The problem

A project team deployed new servers for a professional-services client and moved on. After the cutover the client couldn't use their existing Remote Desktop Services environment, and staff depended on it for active client work. It was the middle of tax season.

There was no handoff documentation to work from.

## What I did

Rebuilt the environment end to end in a single day:

- VM configuration for the RDS roles on the new servers
- RDS licensing
- NAT rules and firewall policy so connections reached the right place
- VPN access for staff working remotely

## Result

All 20 staff were back on by the end of the day. During a deadline period that could easily have cost us the client, it didn't.

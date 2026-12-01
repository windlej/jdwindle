---
title: "Documenting 500+ FortiGate VIPs Nobody Had Labeled"
weight: 5
draft: true
employer: "Tegria"
period: "2026"
summary: "More than 500 FortiGate virtual IPs carried a third-party integrator's traffic into an application platform, and not one had a comment. Traced and documented them, and stepped out-of-date firewalls up to current firmware along the way."
description: "Tracing and documenting undocumented FortiGate VIP objects and following Fortinet's staged upgrade path on outdated firewalls."
role: "Project work with the networking team"
environment: "HIPAA-regulated healthcare environment, FortiGate firewalls carrying a third-party integrator's connectivity into an enterprise application platform."
stack: ["FortiGate", "FortiOS", "Virtual IPs / destination NAT", "Firewall policy review"]
result: "500+ VIP connections documented; firewalls brought from several versions behind to current firmware."
---

## The problem

A third-party integrator reached an enterprise application platform through more than 500 FortiGate virtual IP objects. None of them had comments. Nobody could say what a given VIP was for without tracing it, which is a bad place to be with application-facing NAT in a regulated environment.

Separately, some FortiGates were running firmware several versions behind.

## What I did

- Traced each VIP to what it was actually carrying and documented its purpose.
- Upgraded the out-of-date FortiGates by stepping through the intermediate releases in the order Fortinet's upgrade path calls for, instead of jumping straight to the target version.

## Result

The application-facing NAT went from undocumented to documented, and the firewalls are on current firmware.

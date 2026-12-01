---
title: "Work"
description: "Case studies from production network and infrastructure work."
aliases:
  - "/projects/"
in_progress:
  - title: "Read-only switch roles over RADIUS/NPS, pushed with Ansible."
    note: "Designing AD-backed read-only admin roles to replace shared local switch logins at two regulated sites, then standardizing switch config with Ansible playbooks instead of device-by-device CLI."
  - title: "NTLM usage audit ahead of Microsoft's deprecation."
    note: "PowerShell that reads Windows event logs for NTLMv1/v2 use across roughly five environments (100+ users, multiple DCs and an NPS server each). It turned up older 802.1X auth that still depends on NTLM between NPS and the domain controllers, which is exactly the thing that would have broken if NTLM got switched off blind."
  - title: "MXDR SIEM onboarding."
    note: "Bringing about 200 endpoints under one SIEM, with log sources from Cisco IronPort, Microsoft 365, and SentinelOne."
---

Write-ups of production work. Client names, addresses, and anything that identifies an environment are left out. The numbers are the real ones.

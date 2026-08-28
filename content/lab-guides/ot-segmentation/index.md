---
title: "OT Segmentation — Purdue Levels on a Budget"
date: 2026-07-15
summary: "VLAN + firewall rules to isolate a fake PLC/HMI from corp LAB."
topics: ["ics-ot", "security"]
tools: ["pfsense", "eve-ng"]
difficulties: ["intermediate"]
time: "150m"
---

## Objective

Model Purdue levels 1–3 with VLANs: Level 1 (PLC/HMI on VLAN 20), Level 3 (historian on VLAN 30), Level 3.5 (pfSense DMZ). Only historian may poll PLC via Modbus TCP (502).

## Steps

1. pfSense VLAN interfaces: VLAN 20 (OT), 30 (HIST), 10 (LAB).
2. Firewall rules: allow HIST→OT:502, deny LAB→OT, allow OT→HIST syslog only.
3. Test with `nc -zv 192.168.20.10 502` from each segment.
4. Span port on OT switch → Wireshark; filter `tcp.port==502`.

{{< callout title="Gotcha" >}}
pfSense processes rules top-down; floating rules can silently override interface rules. I had a permissive floating `allow all` from setup and wondered why isolation failed.
{{< /callout >}}

## Takeaways

- Purdue is a mental model, not a product
- Least-privilege with explicit allows beats broad denies
- Log + review — `Status > System Logs > Firewall`

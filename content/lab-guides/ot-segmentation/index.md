---
title: "OT Segmentation: Purdue Levels on a Budget"
date: 2026-07-15
draft: true
summary: "VLAN + firewall rules to isolate a fake PLC/HMI from corp LAB."
topics: ["ics-ot", "security", "troubleshooting"]
tools: ["pfsense", "eve-ng"]
difficulties: ["intermediate"]
time: "150m"
---

## Objective

You model Purdue levels 1 through 3 with VLANs. You place the PLC and HMI on VLAN 20, the historian on VLAN 30, and you build the Level 3.5 DMZ with pfSense. The historian alone can poll the PLC on Modbus TCP 502.

## Steps

1. On pfSense, create VLAN interfaces for VLAN 20 (OT), VLAN 30 (HIST), and VLAN 10 (LAB).
2. Add firewall rules: allow HIST to OT on port 502, deny LAB to OT, and allow OT to HIST for syslog alone.
3. From each segment, test with `nc -zv 192.168.20.10 502`.
4. Mirror the OT switch port to Wireshark and filter `tcp.port==502`.

{{< callout title="Gotcha" >}}
In pfSense you work top to bottom. A floating rule can override an interface rule with no warning. I left a permissive floating `allow all` from setup and isolation failed until I tracked it down.
{{< /callout >}}

## Takeaways

- Use Purdue as a mental model for separation
- Write explicit allow rules. Broad denies hide mistakes.
- Check logs at `Status > System Logs > Firewall`

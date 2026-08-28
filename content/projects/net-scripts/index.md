---
title: "net-scripts — Python for Network Tasks"
date: 2026-07-20
summary: "Netmiko + TextFSM helpers: VLAN audit, config backup, interface report."
stack: ["python", "netmiko", "textfsm"]
repo: "https://github.com/"
status: "active"
---

Small repo of scripts that grew out of lab repetition. No framework, just functions that solve one job.

- `vlan_audit.py` — diff `show vlan brief` across devices
- `backup.py` — `show run` → git commit per device
- `int_report.py` — TextFSM parse of `show ip interface brief`

All under 80 lines each. Faster than any SaaS network tool for a 5-device lab.

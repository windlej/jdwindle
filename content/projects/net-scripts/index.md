---
title: "net-scripts: Python for Network Tasks"
date: 2026-07-20
draft: true
summary: "Netmiko + TextFSM helpers: VLAN audit, config backup, interface report."
stack: ["python", "netmiko", "textfsm"]
repo: "https://github.com/windlej"
status: "active"
---

Scripts that grew out of lab repetition. No framework. Each function solves one job.

- `vlan_audit.py`: diff `show vlan brief` across devices
- `backup.py`: `show run` → git commit per device
- `int_report.py`: TextFSM parse of `show ip interface brief`

All under 80 lines each. Faster than any SaaS network tool for a 5-device lab.

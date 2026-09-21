---
title: "Home Lab: EVE-NG on Proxmox"
date: 2026-08-01
draft: true
summary: "IOSv, pfSense, and a span port. Where the lab guides come from."
stack: ["eve-ng", "proxmox", "cisco-ios", "pfsense"]
repo: "https://github.com/"
demo: ""
status: "active"
---

One Proxmox host runs EVE-NG Community with two IOSv switches, three IOSv routers, one pfSense VM and a Linux jump box. VLANs 10, 20, 30 and 99 map to LAB, OT, HIST and MGMT.

## What it proves

- You version topology diagrams and they match the running config
- You can reproduce every guide from the baseline

## Next

- Add a Raspberry Pi as a real PLC stand-in (OpenPLC)

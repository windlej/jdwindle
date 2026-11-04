---
title: "Home Lab: Proxmox Cluster on Lenovo ThinkCentres"
date: 2026-08-01
draft: true
summary: "Three-node Proxmox cluster. EVE-NG, Ceph and HA in the living room. Where the lab guides come from."
stack: ["proxmox", "eve-ng", "ceph", "ha", "lenovo-thinkcentre"]
repo: "https://github.com/windlej"
demo: ""
status: "active"
---

Three Lenovo ThinkCentres form a three-node Proxmox VE cluster. EVE-NG Community runs on it with two IOSv switches, three IOSv routers, one pfSense VM and a Linux jump box — everything virtual, the physical networking gear is gone. VLANs 10, 20, 30 and 99 map to LAB, SEC, DATA and MGMT.

## What it proves

- A real network lab needs no dedicated switching or routing hardware
- You version topology diagrams and they match the running config
- You can reproduce every guide from the baseline

## Next

- Stand up Ceph with HA across all three nodes
- Run pfSense in HA via CARP
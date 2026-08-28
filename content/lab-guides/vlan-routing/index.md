---
title: "VLANs + Inter-VLAN Routing on IOS"
date: 2026-08-20
summary: "Trunk, SVI, and the native VLAN gotcha that breaks pings."
topics: ["routing-switching"]
tools: ["cisco-ios", "eve-ng"]
difficulties: ["beginner"]
time: "90m"
---

## Objective

Segment a two-switch, one-router lab into VLAN 10 (LAB), VLAN 20 (OT), VLAN 99 (MGMT) with inter-VLAN routing via router-on-a-stick. Verify isolation with ACLs.

## Steps

1. Create VLANs on SW1/SW2, assign access ports.
2. Configure trunk `switchport mode trunk` + `switchport trunk allowed vlan 10,20,99` between switches.
3. Router subinterfaces: `encapsulation dot1Q 10` etc., IP per VLAN.
4. Test: `ping` across VLANs, `show vlan brief`, `show ip interface brief`.

{{< callout title="Gotcha" type="blue" >}}
Trunk native VLAN mismatch will silently drop frames. Set `switchport trunk native vlan 99` on *both* sides or leave default 1 consistently. I left one side default and chased it for 20 minutes.
{{< /callout >}}

## Takeaways

- SVI vs router-on-a-stick tradeoffs
- Native VLAN is not just cosmetic
- `show interfaces trunk` is the truth table

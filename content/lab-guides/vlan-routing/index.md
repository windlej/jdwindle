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

You split a two-switch, one-router lab into VLAN 10 (LAB), VLAN 20 (OT), and VLAN 99 (MGMT). You route between VLANs with router-on-a-stick and then check isolation.

## Steps

1. Create VLANs on SW1 and SW2 and assign access ports.
2. Trunk the link between switches with `switchport mode trunk` and `switchport trunk allowed vlan 10,20,99`.
3. On the router, build subinterfaces with `encapsulation dot1Q 10` and assign an IP for each VLAN.
4. Test with `ping` across VLANs. Verify with `show vlan brief` and `show ip interface brief`.

{{< callout title="Gotcha" type="blue" >}}
If you mismatch native VLANs, you drop frames with no error. Set `switchport trunk native vlan 99` on both sides, or keep both sides at default 1. I left one side at default and spent 20 minutes chasing it.
{{< /callout >}}

## Takeaways

- Router-on-a-stick versus SVI tradeoffs
- Native VLAN changes forwarding, it is not cosmetic
- `show interfaces trunk` tells you the truth

---
title: "VLANs + Inter-VLAN Routing on IOS"
date: 2026-08-20
draft: true
summary: "Trunk, SVI, and the native VLAN gotcha that breaks pings. Why the network is broken the day you separate it."
topics: ["routing-switching", "troubleshooting"]
tools: ["cisco-ios", "eve-ng"]
difficulties: ["beginner"]
time: "90m"
---

## Objective

Every client network I touched at the MSP ran on a few flat VLANs, and the moment an org grew past the first switch, that stopped working. Broadcasts saturated, guest traffic mixed with the domain, and "just put it on the network" meant "put it everywhere."

This lab is the opposite of that. You split a two-switch, one-router lab into VLAN 10 (LAB), VLAN 20 (SEC), and VLAN 99 (MGMT), route between them with router-on-a-stick, and then prove you can still reach what you need while keeping what you should not reach apart.

## Why this matters

Separating the network is easy. Keeping it working afterward is where most of the pain shows up, which is why the gotcha at the end is the real lesson. If you can build VLANs and route them, and you know what to check when pings break, you can walk into most small-to-mid businesses and immediately see where their segmentation is half-done.

## Topology

<pre class="ascii" role="region" tabindex="0" aria-label="Lab topology: PC-10 on SW1, an 802.1Q trunk to SW2, PC-20 on SW2, and router-on-a-stick R1 for VLANs 10, 20, and 99">[PC-10]──[ SW1 ]────[trunk]────[ SW2 ]──[PC-20]
              │                     │
           VLAN 10 (LAB)      VLAN 20 (SEC)
              └────[ R1 ]────┘   (router-on-a-stick)
                  dot1Q 10 / 20 / 99
</pre>

## Steps

1. Create VLANs on SW1 and SW2 and assign access ports.
2. Trunk the link between switches with `switchport mode trunk` and `switchport trunk allowed vlan 10,20,99`.
3. On the router, build subinterfaces with `encapsulation dot1Q 10` and assign an IP for each VLAN.
4. Test with `ping` across VLANs. Verify with `show vlan brief` and `show ip interface brief`.

{{< callout title="Gotcha" type="blue" >}}
If you mismatch native VLANs, you drop frames with no error. Set `switchport trunk native vlan 99` on both sides, or keep both sides at default 1. I left one side at default and spent 20 minutes chasing it. A ping that silently fails with no error means check the trunk, not the routing table. `show interfaces trunk` and `show vlan brief` on both ends will name the culprit fast.
{{< /callout >}}

## Takeaways

- Router-on-a-stick versus SVI tradeoffs. Router-on-a-stick is fine to learn; in production you almost always want SVIs on the switch so you are not hair-pinning through the router to reach a VLAN.
- Native VLAN changes forwarding, it is not cosmetic. When the two ends disagree, traffic that should be tagged rides the wrong wire.
- `show interfaces trunk` tells you the truth. If you are staring at a routing table wondering why a VLAN will not respond, check L2 first. Link and trunk are the foundation everything else sits on.

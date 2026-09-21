---
title: "OSPF Single-Area Lab"
date: 2026-08-10
draft: true
summary: "Three-router OSPF, loopbacks, and passive-interface hygiene."
topics: ["routing-switching"]
tools: ["cisco-ios", "eve-ng"]
difficulties: ["intermediate"]
time: "120m"
---

## Objective

You bring up OSPF area 0 on R1, R2, and R3. You advertise loopbacks and you test how `passive-interface` stops hellos.

## The three things that made OSPF click

- **Hellos live on the interface, not the router.** `show ip ospf interface` shows timers per link. Break one link and that adjacency drops while the rest stay up. Treat adjacency as per-link, not per-box.
- **`passive-interface` keeps hellos where they belong.** Without it, OSPF proudly sends hellos out every interface, including the ones with no neighbor to answer. The practice of `passive-interface default` then re-enabling the transit links is what keeps the routing table honest.
- **Wireshark shows LSA flow, which makes the textbook real.** Filter `ospf` and watch the DBD → LSR → LSU → LS Ack sequence on the wire. That handshake stops feeling abstract once you see it as real packets.

## Steps

1. Assign `10.0.x.y` to point-to-point links and `1.1.1.x/32` to loopbacks.
2. On each router, run `router ospf 1` and add `network 10.0.0.0 0.0.0.255 area 0`.
3. Check `show ip ospf neighbor` and `show ip route ospf`.
4. Set `passive-interface default`, then add `no passive-interface` on transit links. Watch how adjacency holds.

{{< callout title="Gotcha" >}}
You must add the loopback to OSPF with a `network` statement. OSPF does not include it by itself. I missed 1.1.1.3/32 and thought redistribution had broken.
{{< /callout >}}

## Takeaways

- OSPF sends hellos per interface, so administrate them per interface
- Loopbacks give you a stable router ID you can rely on
- Watch DBD and LSR with Wireshark filter `ospf` to see the state machine work

Next up: multi-area OSPF and when you use it.

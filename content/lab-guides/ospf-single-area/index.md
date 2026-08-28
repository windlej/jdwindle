---
title: "OSPF Single-Area Lab"
date: 2026-08-10
summary: "Three-router OSPF, loopbacks, and passive-interface hygiene."
topics: ["routing-switching"]
tools: ["cisco-ios", "eve-ng"]
difficulties: ["intermediate"]
time: "120m"
---

## Objective

You bring up OSPF area 0 on R1, R2, and R3. You advertise loopbacks and you test how `passive-interface` stops hellos.

## Steps

1. Assign `10.0.x.y` to point-to-point links and `1.1.1.x/32` to loopbacks.
2. On each router, run `router ospf 1` and add `network 10.0.0.0 0.0.0.255 area 0`.
3. Check `show ip ospf neighbor` and `show ip route ospf`.
4. Set `passive-interface default`, then add `no passive-interface` on transit links. Watch how adjacency holds.

{{< callout title="Gotcha" >}}
You must add the loopback to OSPF with a `network` statement. OSPF does not include it by itself. I missed 1.1.1.3/32 and thought redistribution had broken.
{{< /callout >}}

## Takeaways

- OSPF sends hellos per interface
- Loopbacks give you a stable router ID
- Watch DBD and LSR with Wireshark filter `ospf`

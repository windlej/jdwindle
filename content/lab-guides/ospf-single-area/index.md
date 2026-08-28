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

Bring up OSPF area 0 across R1-R2-R3, advertise loopbacks, and demonstrate `passive-interface` effect on hello suppression.

## Steps

1. Assign `10.0.x.y` point-to-point links, `1.1.1.x/32` loopbacks.
2. `router ospf 1` + `network 10.0.0.0 0.0.0.255 area 0` per router.
3. Verify `show ip ospf neighbor`, `show ip route ospf`.
4. Set `passive-interface default` + `no passive-interface` on transit links; observe adjacency stability.

{{< callout title="Gotcha" >}}
Loopback must be advertised explicitly or via `network` — OSPF won't auto-include it. Missed 1.1.1.3/32 and thought redistribution was broken.
{{< /callout >}}

## Takeaways

- OSPF hellos are per-interface, not per-router
- Loopbacks as stable router-IDs
- Wireshark filter `ospf` to watch DBD/LSR

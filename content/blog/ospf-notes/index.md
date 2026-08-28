---
title: "OSPF Notes — What Finally Clicked"
date: 2026-08-18
description: "LSAs, areas, and passive-interface — the three things that made OSPF stop feeling like magic."
tags: ["ospf", "routing"]
---

Three things that made OSPF click for me:

## 1. Hellos are per-interface

Not per-router. `show ip ospf interface` shows timers per link. Break one, only that adjacency drops.

## 2. Passive-interface is hygiene

```ios
router ospf 1
 passive-interface default
 no passive-interface Gi0/0
```

Stops hellos on loopbacks and SVIs where no neighbor will ever appear.

## 3. Wireshark makes LSAs concrete

Filter `ospf` and watch DBD → LSR → LSU → LS Ack. Way less abstract than the textbook diagram.

Next: OSPF multi-area and why you'd bother.

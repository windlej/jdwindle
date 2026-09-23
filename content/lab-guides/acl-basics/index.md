---
title: "ACL Basics: Standard vs Extended"
date: 2026-07-28
draft: true
summary: "Block SEC vlan from LAB, allow MGMT everywhere. Placement matters."
topics: ["security"]
tools: ["cisco-ios"]
difficulties: ["beginner"]
time: "60m"
---

## Objective

You block SEC (`192.168.20.0/24`) from reaching LAB (`192.168.10.0/24`). You allow MGMT (`192.168.99.0/24`) to reach both. You place a standard ACL near the destination and an extended ACL near the source.

## Steps

1. Build extended ACL 100 on R1 for ingress.
2. Apply `ip access-group 100 in` on the SEC-facing subinterface.
3. Test with `ping` and `traceroute`. Check `show access-lists` and `show ip interface`.

{{< callout title="Gotcha" type="blue" >}}
You hit an `implicit deny` at the end of every ACL. Add a `permit` for your management host or you lock yourself out. Keep a console open while you test.
{{< /callout >}}

## Takeaways

- ACLs match top down. First match wins.
- Check direction. Inbound is not the same as outbound.
- The `log` keyword floods the console. Turn it on when you need it.

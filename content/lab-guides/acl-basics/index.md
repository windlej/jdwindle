---
title: "ACL Basics — Standard vs Extended"
date: 2026-07-28
summary: "Block OT vlan from LAB, allow MGMT everywhere. Placement matters."
topics: ["security"]
tools: ["cisco-ios"]
difficulties: ["beginner"]
time: "60m"
---

## Objective

Standard ACL to block `192.168.20.0/24` (OT) from reaching `192.168.10.0/24` (LAB), while MGMT (`192.168.99.0/24`) can reach both. Apply correctly: standard near destination, extended near source.

## Steps

1. Build extended ACL 100 on R1 ingress.
2. Apply `ip access-group 100 in` on OT-facing subinterface.
3. Test with `ping` + `traceroute`, verify `show access-lists`, `show ip interface`.

{{< callout title="Gotcha" type="blue" >}}
`implicit deny` at end — always add `permit` for management host or you'll lock yourself out. Console in while testing.
{{< /callout >}}

## Takeaways

- ACL order is top-down first-match
- Inbound vs outbound direction matters
- `log` keyword is noisy — use sparingly

---
title: "Restoring 802.1X Wireless With No Documentation"
date: 2026-08-24
summary: "FortiGate, HP ProCurve, UniFi, and NPS — no docs, no tribal knowledge, and no wireless. Rebuilt it from the wire up."
topics: ["security"]
tools: ["fortigate", "hp-procurve", "unifi", "nps-radius"]
difficulties: ["intermediate"]
time: "1 day"
---

## Objective

A new client couldn't get on wireless. New project team had handed it off, discovery docs were thin, and the engineer who knew the wireless was gone. I had to figure out what was actually there and get it working again.

What I found was a multi-vendor 802.1X setup: co-managed FortiGate, HP ProCurve switches, Ubiquiti UniFi APs, all tied to Microsoft NPS and Active Directory with MAC filtering. Nothing was documented.

## Topology

<pre class="ascii">[ Users ]──[ UniFi AP ]──[ HP ProCurve ]──[ FortiGate ]── LAN/Internet
                         │              │
                         └── 802.1X ───┴──[ NPS on AD ]──[ AD DS ]
                              MAC filter + user cert</pre>

The APs tunneled back through the switches to the FortiGate, which relied on NPS to decide who got on. Break any link in that chain and auth fails silently.

## Steps

1. **Map what exists.** Walked the UniFi controller, switch MAC tables, FortiGate policy, and the NPS console. No diagram, so I drew one as I went. Checked which SSID was bound to which VLAN and which RADIUS clients were registered in NPS.
2. **Follow the auth path.** From a failing client: association → 802.1X EAP → switch → FortiGate → RADIUS Access-Request → NPS → AD. Ran `netsh ras diagnostics` on the NPS host and watched for Access-Reject. Found mismatched shared secret and a stale RADIUS client entry pointing at the old gateway.
3. **Fix the secret and the client list.** Corrected the shared secret on the FortiGate and the UniFi RADIUS profile to match NPS, and added the current AP subnets as RADIUS clients. Restarted NPS.
4. **Test MAC filtering.** Two test users still failed — MAC filter was enabled but the allow list was on a different AD group than the one NPS was querying. Moved the filter check to the right group policy and retested.
5. **Document it.** Wrote the first architecture doc for this client: VLANs, SSID → RADIUS mapping, NPS policies, AD groups, and where the secrets live. Left it where the next tech will actually find it.

## Gotchas

- **Shared secrets don't tell you they're wrong.** NPS just sends Access-Reject. Check the secret first, not last.
- **RADIUS clients are IP-based.** New AP subnet was never added to NPS. It won't auth what it doesn't recognize.
- **MAC filtering hides behind 802.1X.** If the AP says "connected, no internet," check the MAC allow list before you touch the firewall.

## Takeaways

This was the first time I solved something with no docs and no one to ask. The fix wasn't clever — it was methodical. Map, follow the wire, write it down. That's the whole skill.

For interviews, this is the story I lead with: I didn't know this stack before the ticket, and I left it documented for the next person.

*Environment: co-managed FortiGate, HP ProCurve, UniFi, NPS/AD. One day, no handoff.*

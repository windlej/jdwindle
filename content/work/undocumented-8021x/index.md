---
title: "Bringing Back 802.1X Wireless Nobody Had Documented"
weight: 1
draft: false
employer: "CleverPath IT"
period: "2025–2026"
summary: "New client, no wireless auth, no documentation, and the engineer who knew it had left. Mapped a FortiGate, ProCurve, UniFi, and NPS stack from scratch and got users back on."
description: "Restoring 802.1X wireless authentication across FortiGate, HP ProCurve, UniFi, and NPS/AD with no documentation and no one to ask."
role: "L2 escalation, owned the ticket end to end"
environment: "Newly onboarded MSP client. Co-managed FortiGate, HP ProCurve switches, Ubiquiti UniFi APs, Microsoft NPS on Active Directory, MAC filtering."
stack: ["FortiGate", "HP ProCurve", "Ubiquiti UniFi", "Microsoft NPS / RADIUS", "Active Directory", "802.1X"]
result: "Root cause was an NPS policy matching a different group than the one users were assigned to. Wireless auth restored, and the client got its first architecture documentation."
---

## The problem

We'd just onboarded the client and the discovery notes from the project team were thin. Users couldn't authenticate to the wireless. The person who knew how it was put together had left, and nothing about it was written down anywhere.

It wasn't one box either. Wireless auth on this network ran through four vendors' worth of gear plus Windows:

<pre class="ascii" role="region" tabindex="0" aria-label="Authentication path: users connect through a UniFi AP and HP ProCurve switch to a FortiGate, with 802.1X authentication checked by NPS against Active Directory">[ Users ]──[ UniFi AP ]──[ HP ProCurve ]──[ FortiGate ]── LAN/Internet
                         │              │
                         └── 802.1X ───┴──[ NPS on AD ]──[ AD DS ]
                              + MAC filtering</pre>

If any link in that chain is wrong, the client just fails to connect, and none of the pieces tell you which one said no.

## What I did

I hadn't worked on this exact mix before, so the first job was learning how NPS, AD, and the wireless side are supposed to fit together, then checking what this site actually had against that.

- Walked each layer: the UniFi controller, the ProCurve switches, the FortiGate config, and the NPS policies and RADIUS clients.
- Followed a failing client's auth attempt along the path above until I found where it stopped.
- Checked the MAC filtering separately, since it sits alongside 802.1X and can fail a user who otherwise looks fine.
- Found the actual problem in NPS: the network policy was matching on a group by name, and that wasn't the group users were actually assigned to. The group everyone assumed controlled wireless auth wasn't the one NPS was checking, so users who looked like they should get on were getting rejected.
- Lined the NPS policy up with the group membership that was really in use and retested with affected users.
- Wrote it all down: how the SSIDs, switches, firewall, NPS policies, and AD groups connect, and where each piece is configured.

## Result

Users were back on the wireless, and the client had architecture documentation for the first time. The next tech who gets a wireless ticket there starts from a diagram instead of from zero.

This one comes back up later, too. At my current job I'm auditing NTLM usage ahead of Microsoft's deprecation, and knowing how NPS talks to the domain controllers for 802.1X is what made me look for (and find) that same dependency before anyone turned NTLM off.

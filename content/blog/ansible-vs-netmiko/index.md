---
title: "Why I Use Both Ansible and Netmiko"
date: 2026-10-07
draft: true
description: "Ansible says what the network should be and Netmiko tells me what it is right now. How I use them together."
tags: ["automation", "ansible", "netmiko", "networking"]
---

PLACEHOLDER, write in your words. See BLOG_SERIES_OUTLINES.md post 3.
Sections: the real question → table → when Ansible wins → when Netmiko wins → the combo → results → takeaway.

<!-- Outline notes (not rendered):
- **Problem:** Ansible enforces desired state but cannot tell you the live state; Netmiko reads live state but enforces nothing.
- **Design:** Use both: Ansible for declared, fleet-wide state; Netmiko for read-only audits and ad-hoc checks.
- **Build:** Placeholder post; outline and comparison table to be written from `BLOG_SERIES_OUTLINES.md` post 3.
- **Tradeoffs:** Two tools to maintain; Netmiko scripts need a central repo and saved output to stay useful.
- **Results:** TBD, workflow where each earns its place.
- **Reproduce:** TBD.
- **Takeaway:** They answer different questions and work better together than either alone.
-->

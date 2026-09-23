---
title: "Ansible for Networks: Config State You Can Diff"
date: 2026-09-23
draft: true
description: "Why Ansible for networking is IaC, not scripted CLI — config as declared state, and a baseline you can diff instead of chase."
tags: ["automation", "ansible", "networking", "iac"]
---

Recently I have been using Ansible more at my job to help better manage multiple campus networks with branch offices. We currently leverage ansible pretty heavily in the datacenter environment but Campus networks have been neglected on this front and have suffered from config drift and lack of ownership. This is where ansible or really any kind of automation can really help I think.

Section skeleton:

Problem — Configs live in someone's show run and nothing matches. One local admin password, hand-pushed CLI changes, no record of who changed what.
Why Ansible for networking (not just IaC) — what "IaC" means for a network: config as a declared state, not a script of commands. oc / ios_config modules vs running raw commands. Idempotence: push the same playbook twice, get the same network.
Design — inventory (groups of switches), a template/variables, and a baseline. Show the shape of the playbook + first ios_config snippet.
Build — the read-only role / RADIUS example or the VLAN baseline example. Diff before commit. The loop: templating, changed, check_mode.
Tradeoffs — Ansible is not real-time. It converges to a state, it does not react to an event. When you want ad-hoc (a quick show), it's ceremony for a 10-second job.
Results — what the repo of configs looks like; what "one push changes N switches" buys you.
Reproduce — against the EVE-NG lab in the Proxmox cluster.
Takeaway / next — Ansible answers "what should the network be?"; the next post covers "what IS it right now?" → Netmiko.
Code block candidate: ios_config module or the inventory. Gotcha candidate: check_mode vs diff on Cisco — modules can report changed when nothing really needs to change until you refine.


Sections: problem → why IaC → design → build → tradeoffs → results → reproduce → takeaway.

---
title: "Read-Only Switch Roles With RADIUS and Ansible"
date: 2026-08-20
draft: true
description: "Swapping a shared local switch password for read-only and admin roles over RADIUS/NPS, and pushing the config with Ansible. Still in progress."
tags: ["networking", "ansible", "radius", "nps"]
---

For most of my helpdesk time, networking meant checking a link light. This project puts me on the other side of that, deciding who gets to log into the switch and how the config gets there.

Right now every switch in the environment shares one local admin account and password, and that account has full privilege. Anyone with it can SSH in and change anything, nothing gets logged per person, and every change is one switch at a time over CLI. I'm still in the middle of fixing that, so this post covers the design and what I've proven in a lab, not a finished rollout.

## Auth first

The first piece is a read-only role on the switches, with AAA pointed at RADIUS backed by Microsoft NPS and Active Directory. Support staff who only need to look at things get the read-only role, engineers keep the privileged role, and both authenticate against AD so the shared local account stops being the way in.

The switch side stays small:

```ios
aaa new-model
radius server RADIUS-NPS
 address ipv4 10.x.x.10 auth-port 1812 acct-port 1813 key <secret>
!
aaa authentication login default group radius local
aaa authorization exec default group radius local
!
username fallback privilege 15 secret <local>
```

AD groups map to roles in NPS. `local` stays as the fallback so if RADIUS goes down you can still get into the switch (because getting locked out of your own switch by your auth project is a bad day).

## Then distribution

The second piece is getting out of SSHing switch by switch. Standard config gets pushed with Ansible from an inventory and a template, one playbook for both sites, and I run it with `--check --diff` before anything gets applied:

```yaml
# inventory - all sites, same roles
[switch_sites]
site-a-sw01 ansible_host=10.x.x.11
site-a-sw02 ansible_host=10.x.x.12
site-b-sw01 ansible_host=10.y.y.11
```

## Where it's at

I've reproduced the role model end to end in a lab: AD group -> NPS policy -> RADIUS -> read-only exec on Cisco IOS. A user in the read-only group lands with no write access, and the Ansible templates push the same baseline to every lab switch from one playbook. The production side is still in progress.

RADIUS does become a dependency, which is what the local fallback is for. And Ansible only converges when you run it, it won't catch someone making a CLI change on Tuesday (I wrote more about that in the [Ansible post](/blog/ansible-network-iac/)).

This is the kind of work I want more of, per-person accountability on the devices and config that's the same every time it gets pushed. Shared passwords and manual CLI both stop working the moment there's more than a couple switches and more than one person touching them.

*Stack: Ansible, RADIUS, NPS, switch AAA/RBAC. Reproduced in a lab with sample data.*

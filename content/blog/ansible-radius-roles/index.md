---
title: "Read-Only Switch Roles With RADIUS and Ansible"
date: 2026-08-20
draft: true
description: "Replacing shared local passwords with RADIUS/NPS and pushing configs with Ansible."
tags: ["networking", "ansible", "radius", "nps"]
---

For most of my helpdesk time, networking meant checking a link light.

This project put me on the other side. You decide who logs into the switch and how the config reaches it.

Before the fix, every switch in the environment shared one local admin account and password. That account gave full privilege. You could SSH and change anything. You logged no per-person action. You touched one switch at a time over CLI.

## Auth, then distribution

You fix auth first. I built a read-only role on the switches and pointed AAA to RADIUS backed by Microsoft NPS and Active Directory. Support staff who need read access get the read-only role. Engineers keep the privileged role. Both roles authenticate to AD. You remove the shared local as primary.

The switch config stays small:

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

You map AD groups to roles in NPS. You keep `local` as fallback if RADIUS goes down. That fallback gives you a safety net.

You fix distribution next. You stop SSHing switch by switch. You push standard configs with Ansible. You keep an inventory and a template in the playbook. You run one push to both sites and you diff before you commit:

```yaml
# inventory - all sites, same roles
[switch_sites]
site-a-sw01 ansible_host=10.x.x.11
site-a-sw02 ansible_host=10.x.x.12
site-b-sw01 ansible_host=10.y.y.11
```

## Current state

I reproduced the role model end to end in a lab: AD group -> NPS policy -> RADIUS -> read-only exec on Cisco IOS. A user in the read-only group lands with no write capability. Ansible templates push the same baseline and one playbook covers both sites.

## Move to network engineering

You see production change control here. Networks need correct AAA and repeatable config. You use device-level AAA for per-person accountability and you use Ansible for repeatability. Those two practices carry you from desktop support into network engineering. You lead with this work and you place desktop duties last.

Shared locals do not scale. Manual CLI does not scale. You replace the first with RADIUS and the second with Ansible, and you can run a small network without living in its CLI.

*Stack: Ansible, RADIUS, NPS, switch AAA/RBAC. Reproduced in a lab with sample data.*


## Recap

- **Problem:** Every switch shared one local admin password with full privilege; no per-user accountability; manual per-device CLI.
- **Design:** RADIUS/NPS backed by AD for read-only vs. privileged roles, with a local fallback; Ansible inventory + templates to push the baseline.
- **Build:** Configured IOS AAA, mapped AD groups to NPS policies, pushed the same config to both sites with `--check --diff` before applying.
- **Tradeoffs:** RADIUS becomes a dependency (mitigated by local fallback); Ansible converges on demand, it does not react to drift.
- **Results:** Lab-verified read-only role with no write capability; repeatable, diffable pushes; one playbook covers both sites.
- **Reproduce:** Lab with sample AD/RADIUS data; sanitized hostnames and IPs.
- **Takeaway:** Per-user AAA plus Ansible repeatability is the bridge from helpdesk to network engineering.

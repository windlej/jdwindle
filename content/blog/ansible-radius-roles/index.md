---
title: "Read-Only Switch Roles With RADIUS and Ansible"
date: 2026-08-20
description: "Replacing shared local passwords with RADIUS/NPS and pushing configs with Ansible — at two hospitals."
tags: ["networking", "ansible", "radius", "nps"]
---

For most of my time in helpdesk, "networking" meant checking if the switch had a link light.

This is the first project where I did the other side: design who gets on the switch and how the config gets there.

At Tegria I was supporting two small rural hospitals alongside a larger health system. Both had the same problem: every switch had the same local admin account, same password, no roles. If you could SSH, you could do anything. No audit, no per-person accountability. And any change was one switch at a time over CLI.

## What we changed

**Auth first.** Built a read-only role on the switches and pointed AAA at RADIUS backed by Microsoft NPS and Active Directory. Hospital staff who needed to look but not change got the read-only role. Engineers got the existing privileged role. Both authenticated against AD, not a shared local.

The switch side is small:

```ios
aaa new-model
radius server HOSPITAL-NPS
 address ipv4 10.x.x.10 auth-port 1812 acct-port 1813 key <secret>
!
aaa authentication login default group radius local
aaa authorization exec default group radius local
!
username fallback privilege 15 secret <local>
```

NPS holds the group-to-role mapping. If RADIUS is down, `local` is the fallback. That's the whole safety net.

**Then distribution.** Instead of SSHing to each switch, we push standardized configs with Ansible. The playbook is not fancy — it's an inventory, a role check, and a template. But it means a change goes to two sites at once and we can diff before we push.

```yaml
# inventory — two hospitals, same roles
[hospital_switches]
hosp-a-sw01 ansible_host=10.x.x.11
hosp-a-sw02 ansible_host=10.x.x.12
hosp-b-sw01 ansible_host=10.y.y.11
```

## What's real and what's still in progress

The role model and RADIUS path are built and validated on a subset of switches at both sites. The Ansible push is in progress — templates are tested, inventory is correct, full estate rollout is next. I'm calling that out because it's where I am: not done, but past the point where it's theoretical.

## Why this matters for the network engineer move

This is the first piece of production network engineering in my record. Not a lab, not a course — two hospitals where the change control has to be right. Device-level AAA plus infrastructure-as-code config management is the bridge out of desktop support. On a resume or in an interview, this is where I start, and the desktop duties go last.

The lesson is simple: shared local passwords don't scale, and manual CLI doesn't either. RADIUS gives you per-person accountability. Ansible gives you repeatability. Do both, and you can own a small network without living in it.

*Status: in progress — roles built and validated at two sites, Ansible standardization rolling out. Stack: Ansible, RADIUS, NPS, switch AAA/RBAC. HIPAA-regulated environments.*

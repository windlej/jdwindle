---
title: "Building a 3-node Proxmox VE cluster on mini PCs"
date: 2026-10-16
draft: false
description: "Three ThinkCentre mini PCs, one 1GbE link each, and a quorum of 3. The order that mattered: update, rename, cluster."
tags: ["proxmox", "homelab", "virtualization"]
---

My homelab finally stopped being one box. These are the build notes for a 3-node Proxmox VE cluster made of three identical mini PCs, and the interesting part honestly wasn't the clustering, it was the order you do things in: update, rename, then cluster.

## The hardware

Three identical Lenovo ThinkCentre mini PCs, each with an i7-12700T (12 cores, 20 threads), 16 GB of DDR4-3200, a 512 GB NVMe, and one 1GbE NIC (the e1000e driver, if you're old enough to be nostalgic about Intel NIC naming). The 16 GB is 16 because only one of the two SODIMM slots is in use, the ceiling is 64 GB, and the upgrade is planned as budget allows. Until then I live inside the 16.

Software side it's Proxmox VE 9.2.24 on kernel 7.0.14-26-pve, with VT-x on and nested virtualization enabled on all three nodes, because a lab cluster that can't run labs inside itself felt half-finished. That assumption might age badly, we'll see.

That's the whole build.

## The order that mattered

Update first, rename hostnames second, cluster third. Before anything else I got all three nodes updated, and mine needed a repo fix along the way (that fix is its own post, it was fiddlier than it had any right to be). Renaming came next, before any node knew about the cluster.

Because renaming a host after it joins the cluster is like renaming a switch after it's already in your inventory and monitoring: every reference to the old name suddenly points at a ghost, and you get to go chase all of them. Cluster names are the same story, they're also hard to change later, so when `pvecm create` got to the name I typed `lab` on purpose instead of shrugging into whatever I'd regret.

## Renaming

One node at a time, the NEW name and IP change per node. Shown for pve1:

```bash
NEW=pve1; IP=192.168.4.35
DOM=$(hostname -d); FQDN="$NEW${DOM:+.$DOM}"
hostnamectl set-hostname "$NEW"
sed -i "/^${IP}[[:space:]]/c\\${IP} ${FQDN} ${NEW}" /etc/hosts
reboot
```

That leaves a clean line per node in /etc/hosts:

```text
192.168.4.35 pve1.home.arpa pve1
```

After the first reboot the web UI answered under the new name, and the old node's directory was still sitting there under /etc/pve/nodes, so I removed the leftover entry:

```bash
rm -r /etc/pve/nodes/a
```

The `a` there is the old short name. The rule I gave myself: only remove it after the web UI works under the new name.

## Pre-flight checks

Before joining anything, on each node that was about to join:

```bash
hostname -f
ls /etc/pve/nodes
timedatectl | grep -E 'synchronized|Time zone'
ping -c 2 192.168.4.35
```

Four lines that confirm the boring things: the FQDN resolves the way you think it does, the nodes directory lists exactly one hostname, the clock is actually synchronized (corosync cares about clocks), and the node you're about to join answers when you ping it. Skip them and you MIGHT meet those problems later, in a stranger order.

## Joining

One rule worth knowing up front: a node must have no guests to join. Mine were clean installs so that wasn't an issue, but if you're converting a box that already runs VMs, that has to be sorted first.

```bash
# pve1
pvecm create lab --link0 192.168.4.35
# pve2 (prompts for pve1 root password, confirm fingerprint)
pvecm add 192.168.4.35 --link0 192.168.4.37
# pve3
pvecm add 192.168.4.35 --link0 192.168.4.38
# any node
pvecm status
```

`pvecm add` asks for the first node's root password and makes you confirm the fingerprint, which is friendlier than I expected from a command that's basically four letters. Once all three were in, `pvecm status` on any node reported Nodes 3, Quorate Yes, with expected votes 3, total votes 3, quorum 2, and all three members listed by IP.

Quorum 2 out of 3, that reads like a small change window: you want a second opinion before anything moves.

## No HA, no Ceph, no shared storage

Deliberately. The hardware makes this choice for me right now: one NIC per node means corosync and lab traffic share the same link, and HA fencing rebooting a node mid-lab isn't worth it here. Fencing is the ops equivalent of a coworker remote power-cycling the rack you're actively cabling into, technically careful, badly timed for whatever the lab was in the middle of.

For a lab, mostly-up-and-I-reboot-things-myself beats self-healing-that-reboots-itself-at-the-worst-moment.

## Roles: undecided on purpose

I left the roles UNASSIGNED on purpose. Each node just runs whatever I happen to throw at it, and I'd rather let a pattern show up from use than pretend I designed one in advance. (pve1 was first and holds link0, but at this quorum that's just "early to the room," not leadership.)

## What's next

The RAM upgrade, whenever budget allows, and whether one 1GbE link stays comfortable as the lab grows, that's a topic for a future post. Same for whether HA ever earns its way back in.

[TODO before publish: fill in from the build here: what surprised me, anything that broke, what I'd do differently. Notes still empty.]

For now it's three little boxes and a quorum, and Quorate Yes is a nice thing to see after all that.


## Recap

- **Problem:** Stand up a 3-node Proxmox VE cluster on identical mini PCs without breaking management networking.
- **Design:** Update first, rename hostnames second, cluster third; no HA, Ceph, or shared storage yet.
- **Build:** Renamed nodes cleanly, joined them with `pvecm`, verified 3 nodes quorate.
- **Tradeoffs:** Single 1GbE NIC and 16 GB RAM per node; cluster name is hard to change later.
- **Results:** Three-node quorum, management reachable, nested virt enabled.
- **Reproduce:** Three mini PCs, Proxmox VE 9.2; build notes.
- **Takeaway:** The order of operations mattered more than the commands.

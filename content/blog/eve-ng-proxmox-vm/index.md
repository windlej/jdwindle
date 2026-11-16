---
title: "EVE-NG Community on Proxmox, and every way it fought me"
date: 2026-11-10
draft: false
description: "EVE-NG Community 6.2.0-4 as a VM on a Proxmox 9.2 node: no OVA, pnet0 instead of eth0, a half-deleted bridge, and an apt upgrade to respect. Build notes, not a guide."
tags: ["eve-ng", "proxmox", "networking", "homelab"]
---

My Proxmox posts so far have been plumbing: bridges, subnet routers, zero forwarded ports. This one finally puts a box on the plumbing, EVE-NG Community Edition running as a VM on a node. I'm learning this as I go, not teaching it, so treat everything here as build notes. The gotchas are the post.

## What I built

Proxmox VE 9.2 node, EVE-NG Community 6.2.0-4, not as an OVA but as a VM I built from the 3.1 GB ISO with the checksum verified before trusting it. CPU type host, 6 vCPU, 10 GB RAM with ballooning off, 100 GB thin disk, and one NIC on an isolated NAT bridge with no DHCP server on it. I only reach the thing over Tailscale. Ubuntu 22.04 underneath, but EVE brings its own kernel and runs it:

```text
$ uname -r
6.7.5-eveng-6-ksm+
```

## Free EVE changed this year

The first gotcha was a decision, not an error. EVE reworked the free tier in 2026: Community is marked end of life as of June 2026, and the supported free path going forward is v7 Freemium, capped at 7 nodes. I picked the EOL build anyway, because its node limit is higher and 7 nodes would cramp the labs I want, and I parked it on the isolated bridge so an end-of-life image only ever talks to lab traffic. Verifying the image before any of that:

```text
$ sha256sum eve-ng-community-6.2.0-4.iso
```

Compared against the checksum EVE posts with the download, then it went into the VM.

## No OVA anymore

There's no OVA in the free download these days, so the VM art is on you: create the VM, attach the ISO, install. One setting carried all the weight, CPU type host, which is what lets nested KVM work. With it set, /dev/kvm appears inside the VM:

```text
$ kvm-ok
INFO: /dev/kvm exists
KVM acceleration can be used
```

Without it the nested images would run emulated and slow, so host it is.

## pnet0 holds the management IP

The management IP lives on pnet0, not eth0, and the installer's network config left `iface pnet0 inet dhcp` in /etc/network/interfaces. I believe I fat-fingered that one myself: picked static during install, then blundered onto the next prompt without typing an address. On a bridge with no DHCP server, pnet0 sat there with nothing but link-local:

```text
$ ip -br addr show pnet0
pnet0    UP    fe80::/64
```

No global v4, so the VM was unreachable and /etc/network/interfaces was the place to argue with.

## My first sed fat finger

The fix was one substitution, dhcp to static, and my first attempt broke the rule of sed in place. I typed `-i bak` with a space instead of `-i.bak` attached:

```text
$ sudo sed -i bak 's/dhcp/static/' /etc/network/interfaces
sed: can't find label for jump to `ak'
```

sed read the word `bak` as a script: branch to a label called `ak`. Nothing changed, and the second try with `-i.bak` written properly did the substitution.

## The && that ate the bridge

File fixed, so of course I restarted the interface with the fanciest command available:

```text
$ sudo ifdown pnet0 && sudo ifup pnet0
RTNETLINK answers: No such process
Error: ipv4: Address not found.
```

ifdown had errored partway through tearing the interface down, and because of the &&, ifup never ran at all. pnet0 was just gone, and followup commands answered with `Device pnet0 does not exist`. A plain `ifup pnet0` brought the bridge back with the static IP attached. Chains are fun until the first half fails.

## Then I stopped using the console

The Proxmox console can't copy and paste, which turns every file edit into retyping it until it's clean. The moment the static IP answered, I swapped to SSH over the tailnet and never looked back at the console:

```text
$ ssh eve@<tailnet-address>
```

Sed fat fingers get much cheaper when they're one keystroke instead of ten.

## A snapshot before 447 packages

Before updating I took a VM snapshot from the host. With no guest agent installed, qm prints a warning about it and moves on, which is fine for a lab box:

```text
$ qm snapshot <vmid> pre-update
  skipping guest filesystem freeze
```

The update itself pulled 447 packages, about 1.4 GB, including EVE's own eve-ng-qemu going 6.0.1-0 to 6.3.0-2 (559 MB) and eve-ng-pro-guacamole going 6.0.1-37 to 6.5.0-16. Yes, a pro-branded package in the community install; it upgraded like anything else and off it went. The whole point of this VM is an FRR routing lab that will live on a second node, which is its own project with its own problems, so this was about making the canvas boring and stable first.

## Two kernels, hold one

Two kernels are installed here: EVE's own 6.7.5-eveng-6-ksm+ and a stock Ubuntu 5.15 that nothing boot-critical uses. The upgrade wanted to bump that stock one anyway, which I didn't need, since EVE's kernel is the one that has to keep working:

```text
$ sudo apt-mark hold linux-image-generic
linux-image-generic set on hold.
```

EVE's docs also say never to run do-release-upgrade on this box, so the hold plus staying on 22.04 is the whole maintenance plan.

## apt upgrade manners

I kept the local version when it asked about the /etc/issue conffile, because EVE rewrites that file and the package has no idea what EVE wrote there. I accepted needrestart's defaults and ran the whole thing inside tmux so a dropped SSH session couldn't murder the upgrade halfway through:

```text
$ tmux new -s upgrade
```

Four hundred packages later the VM is sitting idle on lab-only networking, reachable from anywhere, with its permanent problem (me) coming back to fill it with routers.

The box is up. The boxes inside it can start misbehaving.


## Recap

- **Problem:** No OVA for the free EVE-NG build; had to build the VM from ISO and deal with pnet0, a broken bridge, and an end-of-life image.
- **Design:** EVE-NG Community as a VM on Proxmox with CPU type `host`, isolated NAT bridge, no DHCP, reachable only over Tailscale.
- **Build:** Verified the ISO checksum, installed, fixed pnet0 dhcp→static, snapshotted, ran a 447-package upgrade, held the stock kernel.
- **Tradeoffs:** Chose an EOL Community build for its higher node limit; maintenance plan is holds + stay on 22.04.
- **Results:** VM up, reachable over the tailnet, stable canvas for an FRR lab.
- **Reproduce:** Proxmox node, EVE ISO, isolated bridge; build notes, not a guide.
- **Takeaway:** The gotchas are the post; park risky images on isolated networking.

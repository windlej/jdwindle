---
title: "netlab on Proxmox: rebuilding my lab VM (and the disk that wouldn't boot)"
date: 2026-12-09
draft: false
description: "Rebuilt VM 210 on pve2 as an Ubuntu 24.04 netlab box. The cloud image imported, then sat there trying to network boot."
tags: ["netlab", "containerlab", "proxmox", "homelab", "networking"]
---

I've had a Debian VM on my Proxmox box (pve2, VM 210) running containerlab for a while, and it worked fine for one-off topologies. But I kept wanting something that builds the whole lab from one YAML file, addressing and routing config included, so I moved over to netlab (containerlab is still under the hood, netlab just drives it now).

The rebuild was mostly easy. The one part that wasn't easy was getting the Ubuntu disk to actually boot, which is a Proxmox thing and not a netlab thing, so that's where most of this post goes. At the end there's a script you can run on your own Proxmox node that asks how you want the VM built and does it for you.

## Where netlab actually runs

netlab and containerlab run on a Linux control VM, not on the Proxmox host itself and not on my Mac. You could install Docker straight onto the Proxmox host, but I'd rather not mess with the hypervisor, and macOS just isn't a supported platform for this. So the layout is Proxmox hosts one Ubuntu VM, that VM runs Docker, and every router in the lab is a container inside it.

I picked Ubuntu 24.04 because that's what netlab supports best, and I do everything from my Mac over SSH (VS Code Remote-SSH pointed at `~/netlab` works great for editing topologies).

## VM settings: the notes vs what I actually built

I wrote up a settings table before the rebuild, then my real VM ended up a little different. Here's both side by side.

| Setting | Recommended | What I built on pve2 |
|---|---|---|
| OS | Ubuntu 24.04 LTS | Ubuntu 24.04 LTS (cloud image) |
| CPU type | host | host |
| vCPU | 4 min, 8 recommended | TBD (check `qm config 210`) |
| RAM | 16 GB min, 32 GB recommended | 24 GB |
| Disk | 100 GB min, 200 GB comfortable | 100 GB |
| NIC | virtio on vmbr0 | virtio on vmbr1 |
| Nested virt | only for vrnetlab fallbacks | not needed yet (IOL, cEOS, cRPD are all containers) |

The RAM one is the number to think about. pve2 only has 32 GB total, so giving 24 GB to one VM is tight for the host (Proxmox itself and anything else running there are fighting over 8 GB). If the host starts swapping I'll drop it to 16 GB, which you have to do with the VM shut down. For sizing, a rough guide per node:

| Device | RAM per node | Notes |
|---|---|---|
| IOL / IOL-L2 | ~1 GB | ~1 vCPU, very light |
| cEOS | 2–4 GB | use 4.32+ |
| cRPD | ~2 GB | license for advanced features |
| IOSv (fallback) | ~1 GB | nested VM |
| vJunos-router (fallback) | 4–6 GB | nested VM, slow boot |

Start with 16 GB and add RAM before you add nodes. The bridge difference (vmbr1 vs vmbr0) is just how my network is laid out, more on that below.

## The snag: a disk that was there but not attached

I didn't install Ubuntu from an ISO. I used the Ubuntu cloud image, which is a ready-made disk you import into the VM. The import worked and Proxmox didn't complain, but the VM would just sit there trying to network boot.

Turns out two things were wrong. `qm importdisk` (or `qm disk import` on newer versions) copies the image onto your storage but it does not attach it. It shows up under Hardware as Unused Disk 0. And the boot order was still net0 from when I created the VM, so even if the disk had been attached it would have tried PXE first.

The fix was attaching the disk, pointing the boot order at it, and growing it to the size I actually wanted (the cloud image is only ~3.5 GB):

```bash
# attach the imported disk as scsi0
qm set 210 --scsihw virtio-scsi-single --scsi0 local-lvm:vm-210-disk-0,discard=on,ssd=1

# boot from it instead of the NIC
qm set 210 --boot order=scsi0

# grow it to 100 GB (cloud-init expands the filesystem on first boot)
qm disk resize 210 scsi0 100G
```

Your disk name might be different. Check `qm config 210` and look for the `unused0:` line. In the UI you can also double click the unused disk and hit Add, then fix the order under Options, Boot Order.

On Proxmox 7.2 and later you can skip the unused disk thing entirely and import plus attach in one step, which is what the script at the end does:

```bash
qm set 210 --scsi0 local-lvm:0,import-from=/var/lib/vz/template/iso/noble-server-cloudimg-amd64.img
```

## Cloud-init is what made SSH work

Once it booted I still couldn't get in, because a cloud image has no password and no keys until you give it some. Proxmox handles this with a cloud-init drive. You add one and then set the user, your SSH public key, and the IP:

```bash
qm set 210 --ide2 local-lvm:cloudinit
qm set 210 --ciuser jdw --sshkeys ~/.ssh/id_ed25519.pub
qm set 210 --ipconfig0 ip=10.10.2.10/24,gw=10.10.2.1
```

After that `ssh jdw@10.10.2.10` just worked. If you want DHCP instead it's `--ipconfig0 ip=dhcp` (and a DHCP reservation so the address doesn't wander).

## Host prep

Three small things, two on the Proxmox side and one inside the VM.

### CPU type = host

The default CPU type hides the virtualization flags from the guest. Set it under Hardware, Processors, Type, or:

```bash
qm set 210 --cpu host
```

### Nested virtualization

You only need this if you fall back to VM-based images like IOSv or vJunos (vrnetlab runs a VM inside a container). IOL, cEOS, and cRPD are native containers and don't care. Check it on the Proxmox host:

```bash
cat /sys/module/kvm_intel/parameters/nested   # Intel, Y or 1 = on
cat /sys/module/kvm_amd/parameters/nested     # AMD, Y or 1 = on
```

If it's off on Intel:

```bash
echo "options kvm-intel nested=1" > /etc/modprobe.d/kvm-intel.conf
modprobe -r kvm_intel && modprobe kvm_intel
```

Swap in `kvm-amd` / `kvm_amd` for AMD. If the module won't unload because VMs are running, just reboot the host. Inside the VM, `kvm-ok` from the `cpu-checker` package will tell you if it worked.

### The cRPD fix

This one is easy to miss. On kernel 6.8+ (which Ubuntu 24.04 ships) Juniper cRPD's management daemon can die with `could not reserve address space`, because the kernel uses 32 bits of mmap randomization. Dropping it to 28 fixes it:

```bash
echo "vm.mmap_rnd_bits = 28" | sudo tee /etc/sysctl.d/99-netlab-crpd.conf
sudo sysctl --system
```

That one goes inside the Ubuntu VM, not on Proxmox. The script below can bake it in with cloud-init so you never think about it again.

## Networking: vmbr0 vs vmbr1

The VM gets one virtio NIC, and the only real question is which bridge. On most Proxmox installs that's vmbr0, the default bridge that sits on your LAN. I used vmbr1 because that's the bridge my lab/management subnet (10.10.2.0/24) lives on, so the netlab box sits next to the rest of my lab gear instead of on the house network. That bridge is the one from the [two-bridges post](/blog/proxmox-lab-bridges/). If you only have one bridge, use vmbr0 and move on. If your bridge is VLAN aware you can also tag the NIC (`--net0 virtio,bridge=vmbr0,tag=20`).

The other thing to know is that netlab creates its own Docker management network on 192.168.121.0/24. If that overlaps something on your LAN, change `addressing.mgmt.ipv4` in your netlab defaults. The lab links themselves are veth pairs and local Linux bridges inside the VM, so nothing leaks onto your real network unless you go out of your way to add an uplink (`clab.uplink`).

And if you run the Proxmox firewall, allow SSH to the VM but don't expose that lab management network to anything you don't trust.

## The script

I didn't want to do the unused disk dance again, so I wrote [create-netlab-vm.sh](/downloads/create-netlab-vm.sh). It builds the whole VM from the Proxmox node and asks you how you want it set up along the way. Copy it to your node and run it as root:

```bash
bash create-netlab-vm.sh --dry-run   # prints every qm command, changes nothing
bash create-netlab-vm.sh             # actually builds it
```

It asks for:

- VM ID (defaults to the next free one, and refuses to touch a VM that already exists)
- name, cores, RAM, and disk size, with a warning if you hand the VM more than 75% of the host's RAM
- which storage the disk goes on
- which bridge, from the ones it finds on the node (vmbr0, vmbr1, and so on) plus an optional VLAN tag
- DHCP or static IP, gateway, and DNS
- login user, path to your SSH public key, and an optional console password
- whether to bake in the guest agent and the cRPD sysctl with a cloud-init snippet

Then it shows you a summary and waits for a yes before it does anything. Under the hood it downloads the Ubuntu 24.04 cloud image (and checks the SHA256), imports and attaches it as scsi0 in one shot with `import-from`, sets the boot order to scsi0, resizes the disk, adds the cloud-init drive, and starts the VM. It also checks if nested virt is on and offers to turn it on if it isn't.

A couple notes. The cloud-init snippet needs a storage with Snippets content enabled (Datacenter, Storage, local, Content). If you don't have one the script just skips it and prints the commands to run by hand. And `import-from` needs Proxmox 7.2 or newer. The script checks for that too.

## Installing netlab and the first test

Once you can SSH in, netlab installs itself and then installs everything else for you:

```bash
sudo apt-get update && sudo apt-get install -y python3-pip
sudo pip3 install --ignore-installed --break-system-packages networklab
netlab install -y ubuntu ansible containerlab
```

The `--break-system-packages` part is because Ubuntu 24.04 really wants you in a Python venv, and on a VM that only exists to run netlab I'm fine skipping that. I left libvirt off the install since I'm only running containers right now. Log out and back in so you pick up the docker group, then:

```bash
netlab test clab
```

That spins up a tiny lab, configures it, and tears it down. When it passed I was on netlab 26.12, containerlab 0.83.0, and Ansible 11.10.0.

One heads up if you're rebuilding an existing VM like I was. Swapping the disk means anything that lived on the old one is gone. I lost an old OSPF test lab and a build script from the Debian VM. Copy off anything you care about first.

## Snapshot it

Take a Proxmox snapshot once `netlab test clab` passes, and again after you've imported your vendor images (cEOS, IOL, cRPD). Then upgrading Docker, containerlab, or netlab is basically free to undo:

```bash
qm snapshot 210 netlab-base --description "netlab installed, test passed"
```

Next up is actually building some labs on it. That's a topic for a future post.

## Sources

- [netlab: Ubuntu VM installation](https://netlab.tools/install/ubuntu-vm/)
- [netlab: install system software](https://netlab.tools/netlab/install/)

## Recap

- **Problem:** One-off containerlab topologies, when I wanted the whole lab, addressing and routing included, from one YAML file.
- **Design:** One Ubuntu 24.04 VM on pve2 runs Docker. netlab drives containerlab. Proxmox stays a hypervisor.
- **Build:** Cloud image imported but not attached, boot order still the NIC. Attach as scsi0, boot from it, cloud-init for SSH. Script does the import-and-attach in one step.
- **Tradeoffs:** 24 GB on a 32 GB node is tight. Nested virt left off because IOL, cEOS, and cRPD are containers.
- **Results:** `netlab test clab` passed on netlab 26.12, containerlab 0.83.0, Ansible 11.10.0.
- **Reproduce:** [create-netlab-vm.sh](/downloads/create-netlab-vm.sh) on a Proxmox 7.2+ node. Dry-run first.
- **Takeaway:** `qm importdisk` copies the disk. It does not attach it, and it does not change the boot order.

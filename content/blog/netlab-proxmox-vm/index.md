---
title: "netlab on Proxmox: rebuilding my lab VM (and the disk that wouldn't boot)"
date: 2026-12-09
draft: false
description: "Rebuilt the lab VM as Ubuntu 24.04 for netlab. The cloud image wouldn't boot, then the move to pve3 showed qm migrate walking a disk that was mostly zeros."
tags: ["netlab", "containerlab", "proxmox", "homelab", "networking"]
---

I've had a Debian VM on my Proxmox box (pve2, VM 210) running containerlab for a while, and it worked fine for one-off topologies. But I kept wanting something that builds the whole lab from one YAML file, addressing and routing config included, so I moved over to netlab (containerlab is still under the hood, netlab just drives it now).

The rebuild was mostly easy. The one part that wasn't easy was getting the Ubuntu disk to actually boot, which is a Proxmox thing and not a netlab thing, so that's where most of this post goes. Later I also moved the VM to a different node for RAM reasons, and that turned into its own lesson about how Proxmox actually copies a disk. At the end there's a script you can run on your own Proxmox node that asks how you want the VM built and does it for you.

## Where netlab actually runs

netlab and containerlab run on a Linux control VM, not on the Proxmox host itself and not on my Mac. You could install Docker straight onto the Proxmox host, but I'd rather not mess with the hypervisor, and macOS just isn't a supported platform for this. So the layout is Proxmox hosts one Ubuntu VM, that VM runs Docker, and every router in the lab is a container inside it.

I picked Ubuntu 24.04 because that's what netlab supports best, and I do everything from my Mac over SSH (VS Code Remote-SSH pointed at `~/netlab` works great for editing topologies). The VM has no password and key-only SSH, and I reach it over Tailscale through the subnet router on whichever node hosts it.

## VM settings: the notes vs what I actually built

I wrote up a settings table before the rebuild, then my real VM ended up a little different. Here's both side by side.

| Setting | Recommended | What I built |
|---|---|---|
| OS | Ubuntu 24.04 LTS | Ubuntu 24.04 LTS (cloud image) |
| CPU type | host | host |
| vCPU | 4 min, 8 recommended | 12 (node dedicated to netlab) |
| RAM | 16 GB min, 32 GB recommended | 30 GB |
| Disk | 100 GB min, 200 GB comfortable | 100 GB |
| NIC | virtio on vmbr0 | virtio on vmbr1 |
| Guest agent | qemu-guest-agent | installed (after I hit the error below) |
| Nested virt | only for vrnetlab fallbacks | not needed yet (IOL, cEOS, cRPD are all containers) |

The RAM number is the one to think about. I originally built it with 24 GB on pve2, which only has 32 GB total, so Proxmox itself and anything else on that node were fighting over 8 GB. That's why it now lives on pve3 with 30 GB and pve2 became my services node. Even at 30 GB, ballooning is off, so it's a hard reservation — the host keeps roughly 1.5 GB for itself plus the little Tailscale LXC, and that's the real ceiling, not CPU.

For sizing, a rough guide per node:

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

The VM gets one virtio NIC, and the only real question is which bridge. On most Proxmox installs that's vmbr0, the default bridge that sits on your LAN. I used vmbr1 because that's the bridge my lab/management subnet lives on — originally `10.10.2.0/24` on pve2, now `10.10.3.0/24` on pve3 — so the netlab box sits next to the rest of my lab gear instead of on the house network. I run one isolated lab subnet per node, `10.10.N.0/24`, and each node has a small LXC advertising its subnet over Tailscale. If you only have one bridge, use vmbr0 and move on. If your bridge is VLAN aware you can also tag the NIC (`--net0 virtio,bridge=vmbr0,tag=20`).

The other thing to know is that netlab creates its own Docker management network on `192.168.121.0/24`, and containerlab puts its `clab` bridge on `172.20.20.0/24`. If either overlaps something on your LAN, change `addressing.mgmt.ipv4` in your netlab defaults. The lab links themselves are veth pairs and local Linux bridges inside the VM, so nothing leaks onto your real network unless you go out of your way to add an uplink (`clab.uplink`).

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

## Moving it to another node: why qm migrate was the wrong tool

I eventually needed the RAM on pve2 for services, so I moved VM 210 to pve3. My nodes have no shared storage, so this has to be an offline copy — the VM is stopped and the disk is transferred block by block.

The obvious tool is:

```bash
qm migrate 210 pve3 --with-local-disks --targetstorage local-lvm
```

It works, but it felt slow, and this is where I wasted time. I was seeing roughly 100 MB/s and assumed a bad link, so I checked the actual negotiated speed:

```bash
for i in /sys/class/net/*; do n=$(basename "$i"); [ "$n" = lo ] && continue; echo "$n $(cat "$i/speed" 2>/dev/null || echo -)Mb/s"; done
```

Both nodes reported `nic0 1000Mb/s`. So it wasn't the network at all. (100 MB/s is also ~800 Mb/s, i.e. basically line rate for Gigabit, which is worth keeping straight in your head before you go buying cables.)

The real reason: the disk is 100 GB *virtual* but far less *allocated*. `pvesm status` on the source showed `local-lvm` using about 10.9 GiB of a 365 GB pool. `qm migrate` still walks the entire virtual disk looking for zero blocks, so most of the time is local scanning, not transfer. I aborted it and used a compressed backup instead, which only ships the data that exists:

```bash
vzdump 210 --storage local --mode stop --compress zstd
```

That finished in 38 seconds and told me everything I needed:

```text
INFO: backup is sparse: 94.32 GiB (94%) total zero data
INFO: transferred 100.00 GiB in 37 seconds (2.7 GiB/s)
INFO: archive file size: 2.28GB
```

So 94% of that "100 GB" was empty. The archive was 2.3 GB, and *that* is what crosses the wire. Copy it over, using the fact that cluster nodes already trust each other's root keys:

```bash
scp /var/lib/vz/dump/vzdump-qemu-210-*.vma.zst root@pve3:/var/lib/vz/dump/
```

Then restore. Except this happens:

```text
qmrestore /var/lib/vz/dump/vzdump-qemu-210-2026_12_10-10_46_25.vma.zst 210 --storage local-lvm
VM 210 already exists on node 'pve2'
```

VM IDs are cluster-wide, not per node. The config lives in `/etc/pve`, so every node can see that 210 is still registered on pve2. You have to remove it from the old node first. The archive sits on the `local` dir storage, which `qm destroy` does not touch, so this is safe as long as you've verified the copy on the target:

```bash
ls -lh /var/lib/vz/dump/vzdump-qemu-210-*.vma.zst   # must show ~2.3G on pve3
qm destroy 210                                       # on pve2
```

One more trap: aborted migrations leave orphaned thin volumes behind on the target, and Proxmox will happily allocate a fresh volume next to them. Clean those up before restoring, or you'll collect 100 GB placeholders you never use:

```bash
lvs pve | grep 210
lvremove -y /dev/pve/vm-210-disk-0 /dev/pve/vm-210-disk-1
```

Then the restore works, and it stays sparse:

```bash
qmrestore /var/lib/vz/dump/vzdump-qemu-210-2026_12_10-10_46_25.vma.zst 210 --storage local-lvm
qm set 210 --memory 30720 --balloon 0
qm start 210
```

`total bytes read 107374182400, sparse bytes 101272915968 (94.3%)` — same numbers as the backup, so nothing got quietly inflated back to 100 GB.

## Re-IPing on the new bridge

Here's the annoying part: the old address was `10.10.2.10/24` with gateway `10.10.2.1`, which is pve2's lab subnet. On pve3, `vmbr1` is `10.10.3.0/24`, so that address is off-subnet and the gateway doesn't exist. You can't SSH in after boot to fix it, and because the VM is key-only with no console password, you can't log in at the console either.

So you stage the new config *before* the first boot on the new node, and let it come up already correct. Netplan is generated by cloud-init on Ubuntu, so first stop cloud-init from overwriting it:

```bash
echo "network: {config: disabled}" | sudo tee /etc/cloud/cloud.cfg.d/99-disable-network-config.cfg
```

Then replace the cloud-init-generated file with a static one. I matched on MAC because Proxmox keeps the MAC in the VM config, so it survives the move:

```yaml
# /etc/netplan/50-static.yaml
network:
  version: 2
  ethernets:
    eth0:
      match:
        macaddress: "bc:24:11:26:f5:fe"
      addresses:
      - "10.10.3.10/24"
      nameservers:
        addresses:
        - 1.1.1.1
        - 1.0.0.1
        search:
        - home.arpa
      set-name: "eth0"
      routes:
      - to: "default"
        via: "10.10.3.1"
```

Remove the old file, then validate without applying:

```bash
sudo rm /etc/netplan/50-cloud-init.yaml
sudo netplan generate
```

Do **not** run `netplan apply` here. That would cut your SSH before the VM is on the right bridge, and you'd have no way back in. `netplan generate` only checks that the config is valid.

Also update the Proxmox-side metadata so a future rebuild doesn't reintroduce the old address:

```bash
qm set 210 --ipconfig0 ip=10.10.3.10/24,gw=10.10.3.1
```

Then boot it and confirm:

```bash
ssh jdw@10.10.3.10
ip -br addr show eth0      # 10.10.3.10/24
ip route                   # default via 10.10.3.1
```

Mine came up on the first boot with the right address, gateway, and DNS, and `netlab test clab` passed again on the new host.

## After the move: the guest agent and vCPU

Two things bit me after the restore.

**The guest agent wasn't actually installed.** The VM config had `agent: enabled=1`, so Proxmox kept trying the agent path, and `qm reboot` failed with:

```text
QEMU Guest Agent is not running - VM 210 qga command 'guest-ping' failed - got timeout
```

The reboot still happened via ACPI, but it's a confusing error. Ubuntu's cloud image doesn't ship the agent, so install it:

```bash
sudo apt install -y qemu-guest-agent
sudo systemctl enable --now qemu-guest-agent
```

After that `qm agent 210 ping` returns cleanly, and the Proxmox UI reports the guest IPs.

**More vCPU.** The node has an i7-12700T: 12 physical cores and 20 threads. Since pve3 is dedicated to netlab, I gave the VM 12 — one vCPU per physical core, leaving 8 threads for Proxmox and the Tailscale LXC:

```bash
qm set 210 --cores 12
qm reboot 210
nproc                      # 12
```

Be realistic about what that buys you. FRR containers are mostly single-threaded per router, so more vCPU speeds up *concurrency* — booting a ten-node topology, running Ansible against several nodes at once — not the throughput of any individual router. And on a 12700T you have 8 P-cores and 4 E-cores, so pushing past 12 just piles vCPUs onto E-cores and you get uneven latency instead of more work done. Memory is the real limit anyway: at 30 GB with ballooning off, the host has about 1.5 GB of headroom, while the CPU sits idle.

## Snapshot it

Take a Proxmox snapshot once `netlab test clab` passes, and again after you've imported your vendor images (cEOS, IOL, cRPD). Then upgrading Docker, containerlab, or netlab is basically free to undo:

```bash
qm snapshot 210 netlab-base --description "netlab installed, test passed"
```

I'll be honest: this is the step I keep putting off. Do it before you build the labs you care about, not after.

## Sources

- [netlab: Ubuntu VM installation](https://netlab.tools/install/ubuntu-vm/)
- [netlab: install system software](https://netlab.tools/netlab/install/)
- [Proxmox: Cloud-Init support](https://pve.proxmox.com/wiki/Cloud-Init_Support)
- [Proxmox: qm(1)](https://pve.proxmox.com/pve-docs/qm.1.html)
- [Proxmox: vzdump(1)](https://pve.proxmox.com/pve-docs/vzdump.1.html)
- [Proxmox: qmrestore(1)](https://pve.proxmox.com/pve-docs/qmrestore.1.html)

## Recap

- **Problem:** One-off containerlab topologies, when I wanted the whole lab, addressing and routing included, from one YAML file.
- **Design:** One Ubuntu 24.04 VM runs Docker; netlab drives containerlab; Proxmox stays a hypervisor. The VM lives on pve3 with 30 GB and 12 vCPU, and pve2 is now the services node.
- **Build:** Cloud image imported but not attached, boot order still the NIC. Attach as scsi0, boot from it, cloud-init for SSH. The script does the import-and-attach in one step.
- **Move:** No shared storage, so `qm migrate` copies the disk offline — and walks the full 100 GB virtual size even though only ~11 GB is allocated. A `vzdump` with zstd shipped 2.3 GB instead (94% zero data) and `qmrestore` rebuilt a sparse 100 GB disk on the other side.
- **Gotchas:** VM IDs are cluster-wide, so destroy the old copy before restoring. Aborted migrations leave orphan thin volumes. Re-IP before first boot on the new bridge, because the old address is off-subnet and you have no console password. Install `qemu-guest-agent` or `qm reboot` throws a timeout. Give the VM physical-core-count vCPUs, not all the threads.
- **Results:** `netlab test clab` passed on netlab 26.12, containerlab 0.83.0, Ansible 11.10.0 — before and after the move.
- **Reproduce:** [create-netlab-vm.sh](/downloads/create-netlab-vm.sh) on a Proxmox 7.2+ node. Dry-run first.
- **Takeaway:** `qm importdisk` copies the disk. It does not attach it, and it does not change the boot order. And when a disk move feels slow, check `pvesm status` before you blame the network — a thin 100 GB disk is usually 90% nothing.

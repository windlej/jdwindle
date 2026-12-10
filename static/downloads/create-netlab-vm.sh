#!/usr/bin/env bash
#
# create-netlab-vm.sh
# Interactive builder for an Ubuntu 24.04 netlab/containerlab control VM on Proxmox VE.
#
# Run it as root on the Proxmox node itself:
#   bash create-netlab-vm.sh            # build the VM
#   bash create-netlab-vm.sh --dry-run  # only print the qm commands it would run
#
# What it does:
#   - asks for VMID, name, cores, RAM, disk size, storage, bridge, VLAN, IP, user and SSH key
#   - downloads the Ubuntu 24.04 cloud image (verifies the SHA256)
#   - imports AND attaches the disk as scsi0 in one step (no "Unused Disk 0" surprise)
#   - sets boot order to scsi0, CPU type host, cloud-init drive, serial console
#   - optionally writes a cloud-init snippet that installs qemu-guest-agent and the
#     vm.mmap_rnd_bits=28 sysctl that Juniper cRPD needs on kernel 6.8+
#   - checks nested virtualization on the host and offers to enable it
#
# It never deletes or overwrites an existing VM.
#
# Source: https://jdwindle.com/blog/netlab-proxmox-vm/

set -euo pipefail

DRY_RUN=0
[[ "${1:-}" == "--dry-run" || "${1:-}" == "-n" ]] && DRY_RUN=1

IMG_URL_BASE="https://cloud-images.ubuntu.com/noble/current"
IMG_NAME="noble-server-cloudimg-amd64.img"
IMG_DIR="/var/lib/vz/template/iso"

# ---------- helpers ----------

c_bold=$'\e[1m'; c_dim=$'\e[2m'; c_red=$'\e[31m'; c_grn=$'\e[32m'; c_yel=$'\e[33m'; c_off=$'\e[0m'
info() { printf '%s==>%s %s\n' "$c_grn" "$c_off" "$*"; }
warn() { printf '%s!!%s  %s\n' "$c_yel" "$c_off" "$*" >&2; }
die()  { printf '%sxx%s  %s\n' "$c_red" "$c_off" "$*" >&2; kill -TERM "$MAIN_PID" 2>/dev/null; exit 1; }
MAIN_PID=$$

# run a command, or just print it in dry-run mode
run() {
  if (( DRY_RUN )); then
    printf '%s[dry-run]%s %s\n' "$c_dim" "$c_off" "$*"
  else
    printf '%s+ %s%s\n' "$c_dim" "$*" "$c_off"
    "$@"
  fi
}

# ask "Question" "default" -> echoes answer
ask() {
  local prompt="$1" default="${2:-}" reply
  if [[ -n "$default" ]]; then
    read -r -p "$prompt [$default]: " reply || die "No input, cancelled."
    echo "${reply:-$default}"
  else
    read -r -p "$prompt: " reply || die "No input, cancelled."
    echo "$reply"
  fi
}

# ask_yn "Question" "y|n" -> returns 0 for yes
ask_yn() {
  local prompt="$1" default="${2:-n}" reply hint="[y/N]"
  [[ "$default" == "y" ]] && hint="[Y/n]"
  read -r -p "$prompt $hint: " reply || die "No input, cancelled."
  reply="${reply:-$default}"
  [[ "$reply" =~ ^[Yy] ]]
}

# ask_int "Question" default min max
ask_int() {
  local prompt="$1" default="$2" min="$3" max="$4" v
  while true; do
    v=$(ask "$prompt" "$default")
    if [[ "$v" =~ ^[0-9]+$ ]] && (( v >= min && v <= max )); then
      echo "$v"; return
    fi
    warn "Enter a whole number between $min and $max." >&2
  done
}

# ask_choice "Question" default option1 option2 ...
ask_choice() {
  local prompt="$1" default="$2"; shift 2
  local opts=("$@") v o
  while true; do
    v=$(ask "$prompt (${opts[*]})" "$default")
    for o in "${opts[@]}"; do [[ "$v" == "$o" ]] && { echo "$v"; return; }; done
    warn "Pick one of: ${opts[*]}" >&2
  done
}

# ---------- preflight ----------

if (( ! DRY_RUN )); then
  [[ $EUID -eq 0 ]] || die "Run this as root on the Proxmox node."
fi
for cmd in qm pvesh pvesm; do
  command -v "$cmd" >/dev/null 2>&1 || die "'$cmd' not found. This script has to run on a Proxmox VE node."
done
command -v wget >/dev/null 2>&1 || command -v curl >/dev/null 2>&1 || die "Need wget or curl."

# import-from needs PVE 7.2+
PVE_VER=$(pveversion 2>/dev/null | sed -n 's|^pve-manager/\([0-9]*\.[0-9]*\).*|\1|p')
if [[ -n "$PVE_VER" ]]; then
  PVE_MAJ=${PVE_VER%%.*}; PVE_MIN=${PVE_VER#*.}
  if (( PVE_MAJ < 7 || (PVE_MAJ == 7 && PVE_MIN < 2) )); then
    die "Proxmox $PVE_VER is too old for import-from (needs 7.2+). Use qm importdisk and attach unused0 by hand."
  fi
fi

echo
printf '%snetlab control VM builder for Proxmox%s\n' "$c_bold" "$c_off"
(( DRY_RUN )) && printf '%s(dry run: nothing will be changed)%s\n' "$c_yel" "$c_off"
echo

HOST_CORES=$(nproc)
HOST_MEM_MB=$(awk '/MemTotal/ {printf "%d", $2/1024}' /proc/meminfo)
info "This node: $(hostname), ${HOST_CORES} cores, $((HOST_MEM_MB / 1024)) GB RAM"

# ---------- questions ----------

NEXTID=$(pvesh get /cluster/nextid 2>/dev/null | tr -cd '0-9' || true)
[[ -n "$NEXTID" ]] || NEXTID=210
while true; do
  VMID=$(ask_int "VM ID" "$NEXTID" 100 999999999)
  if qm status "$VMID" >/dev/null 2>&1; then
    warn "VM $VMID already exists. Pick another ID (this script won't touch existing VMs)."
  else
    break
  fi
done

VMNAME=$(ask "VM name" "netlab")

DEF_CORES=$(( HOST_CORES >= 8 ? 8 : HOST_CORES ))
(( DEF_CORES < 4 && HOST_CORES >= 4 )) && DEF_CORES=4
CORES=$(ask_int "vCPU cores (4 min, 8 recommended)" "$DEF_CORES" 1 "$HOST_CORES")
(( CORES < 4 )) && warn "Under 4 cores works for a couple of IOL nodes, not much more."

DEF_RAM_GB=16
(( HOST_MEM_MB / 1024 >= 64 )) && DEF_RAM_GB=32
RAM_GB=$(ask_int "RAM in GB (16 min, 32 recommended)" "$DEF_RAM_GB" 2 $(( HOST_MEM_MB / 1024 )))
if (( RAM_GB * 1024 > HOST_MEM_MB * 75 / 100 )); then
  warn "${RAM_GB} GB is more than 75% of this node's RAM. The host will be tight, consider 16 GB."
  ask_yn "Keep ${RAM_GB} GB anyway?" n || RAM_GB=$(ask_int "RAM in GB" 16 2 $(( HOST_MEM_MB / 1024 )))
fi

DISK_GB=$(ask_int "Disk size in GB (100 min, 200 comfortable)" 100 20 10000)

# storage that can hold VM disks
mapfile -t STORAGES < <(pvesm status --content images 2>/dev/null | awk 'NR>1 && $3=="active" {print $1}')
(( ${#STORAGES[@]} )) || die "No active storage with 'Disk image' content found."
DEF_STORAGE="${STORAGES[0]}"
for s in "${STORAGES[@]}"; do [[ "$s" == "local-lvm" ]] && DEF_STORAGE="local-lvm"; done
STORAGE=$(ask_choice "Storage for the VM disk" "$DEF_STORAGE" "${STORAGES[@]}")

# bridges on this node
mapfile -t BRIDGES < <(for d in /sys/class/net/*/bridge; do [[ -d "$d" ]] && basename "$(dirname "$d")"; done | grep -E '^vmbr' || true)
(( ${#BRIDGES[@]} )) || BRIDGES=(vmbr0)
DEF_BRIDGE="${BRIDGES[0]}"
for b in "${BRIDGES[@]}"; do [[ "$b" == "vmbr0" ]] && DEF_BRIDGE="vmbr0"; done
echo
info "Bridges found: ${BRIDGES[*]}"
echo "    vmbr0 is usually the default bridge on your LAN. Pick another one if you keep"
echo "    lab/management gear on a separate bridge or subnet."
BRIDGE=$(ask_choice "Bridge for the VM NIC" "$DEF_BRIDGE" "${BRIDGES[@]}")

VLAN=$(ask "VLAN tag (blank for none)" "")
if [[ -n "$VLAN" ]] && ! [[ "$VLAN" =~ ^[0-9]+$ && "$VLAN" -ge 1 && "$VLAN" -le 4094 ]]; then
  die "VLAN tag must be 1-4094."
fi

IP_CIDR=""
echo
if ask_yn "Use DHCP for the VM's IP?" n; then
  IPCONFIG="ip=dhcp"
  IP_SHOW="DHCP"
else
  while true; do
    IP_CIDR=$(ask "Static IP with prefix (e.g. 10.10.2.10/24)" "")
    [[ "$IP_CIDR" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}/[0-9]{1,2}$ ]] && break
    warn "Format is a.b.c.d/prefix"
  done
  DEF_GW="$(echo "$IP_CIDR" | cut -d/ -f1 | awk -F. '{print $1"."$2"."$3".1"}')"
  GW=$(ask "Gateway" "$DEF_GW")
  IPCONFIG="ip=${IP_CIDR},gw=${GW}"
  IP_SHOW="$IP_CIDR via $GW"
fi
DNS=$(ask "DNS server (blank = use the node's)" "")

echo
CIUSER=$(ask "Login user for the VM" "${SUDO_USER:-ubuntu}")
[[ "$CIUSER" == "root" ]] && CIUSER="ubuntu" && warn "Using 'ubuntu' instead of root."

DEF_KEY=""
for k in /root/.ssh/id_ed25519.pub /root/.ssh/id_rsa.pub /root/.ssh/authorized_keys; do
  [[ -s "$k" ]] && { DEF_KEY="$k"; break; }
done
while true; do
  SSHKEY_FILE=$(ask "Path to SSH public key(s) to install" "$DEF_KEY")
  [[ -s "$SSHKEY_FILE" ]] && break
  warn "Can't read '$SSHKEY_FILE'. Copy your Mac's ~/.ssh/id_ed25519.pub to the node first."
done

CIPASS=""
if ask_yn "Also set a console password (for the Proxmox console if SSH breaks)?" n; then
  while true; do
    read -r -s -p "Password: " p1 || die "No input, cancelled."; echo
    read -r -s -p "Again: " p2 || die "No input, cancelled."; echo
    [[ -n "$p1" && "$p1" == "$p2" ]] && { CIPASS="$p1"; break; }
    warn "Didn't match, try again."
  done
fi

# cloud-init snippet (guest agent + cRPD sysctl) needs a storage with 'snippets' content
SNIPPET_STORAGE=""
SNIPPET_DIR=""
mapfile -t SNIP_STORES < <(pvesm status --content snippets 2>/dev/null | awk 'NR>1 && $3=="active" {print $1}')
echo
if (( ${#SNIP_STORES[@]} )); then
  if ask_yn "Install qemu-guest-agent + the cRPD sysctl fix via cloud-init?" y; then
    SNIPPET_STORAGE="${SNIP_STORES[0]}"
    (( ${#SNIP_STORES[@]} > 1 )) && SNIPPET_STORAGE=$(ask_choice "Snippet storage" "${SNIP_STORES[0]}" "${SNIP_STORES[@]}")
    SNIPPET_DIR="$(pvesm path "${SNIPPET_STORAGE}:snippets/x" 2>/dev/null | xargs -r dirname || true)"
    [[ -n "$SNIPPET_DIR" ]] || { warn "Couldn't resolve the snippets path, skipping the snippet."; SNIPPET_STORAGE=""; }
    [[ -n "$SNIPPET_DIR" ]] && run mkdir -p "$SNIPPET_DIR"
  fi
else
  warn "No storage has 'Snippets' content enabled, so the guest agent + cRPD sysctl will be manual."
  echo "    (Datacenter > Storage > local > Content > add Snippets, then rerun, if you want it automated.)"
fi

START_NOW=0
ask_yn "Start the VM when it's built?" y && START_NOW=1

# ---------- nested virt check ----------

NESTED_FILE=""
NESTED_MOD=""
if [[ -r /sys/module/kvm_intel/parameters/nested ]]; then
  NESTED_FILE=/sys/module/kvm_intel/parameters/nested; NESTED_MOD=kvm-intel
elif [[ -r /sys/module/kvm_amd/parameters/nested ]]; then
  NESTED_FILE=/sys/module/kvm_amd/parameters/nested; NESTED_MOD=kvm-amd
fi
NESTED_STATE="unknown"
[[ -n "$NESTED_FILE" ]] && NESTED_STATE=$(cat "$NESTED_FILE")

# ---------- summary ----------

NET0="virtio,bridge=${BRIDGE},firewall=1"
[[ -n "$VLAN" ]] && NET0="${NET0},tag=${VLAN}"

echo
printf '%sAbout to build:%s\n' "$c_bold" "$c_off"
cat <<EOF
  VMID / name     $VMID / $VMNAME
  CPU             $CORES cores, type host
  RAM             $RAM_GB GB
  Disk            $DISK_GB GB on $STORAGE (Ubuntu 24.04 cloud image, scsi0, boot order scsi0)
  NIC             $NET0
  IP              $IP_SHOW${DNS:+, DNS $DNS}
  User / key      $CIUSER / $SSHKEY_FILE${CIPASS:+ (+ console password)}
  cloud-init extra ${SNIPPET_STORAGE:-none (do guest agent + sysctl by hand)}
  Nested virt     ${NESTED_MOD:+$NESTED_MOD nested=}$NESTED_STATE
EOF
echo
ask_yn "Go?" y || die "Cancelled, nothing changed."

# ---------- image ----------

run mkdir -p "$IMG_DIR"
IMG_PATH="$IMG_DIR/$IMG_NAME"

fetch() { # url dest
  if command -v wget >/dev/null 2>&1; then run wget -q --show-progress -O "$2" "$1"
  else run curl -fL --progress-bar -o "$2" "$1"; fi
}

if [[ -s "$IMG_PATH" ]] && ask_yn "Found $IMG_PATH already. Reuse it?" y; then
  info "Reusing existing cloud image."
else
  info "Downloading Ubuntu 24.04 cloud image..."
  fetch "$IMG_URL_BASE/$IMG_NAME" "$IMG_PATH.tmp"
  run mv "$IMG_PATH.tmp" "$IMG_PATH"
fi

if (( ! DRY_RUN )); then
  info "Checking SHA256..."
  SUMS=$(mktemp)
  if (command -v wget >/dev/null && wget -q -O "$SUMS" "$IMG_URL_BASE/SHA256SUMS") \
     || curl -fsSL -o "$SUMS" "$IMG_URL_BASE/SHA256SUMS"; then
    WANT=$(awk -v f="*$IMG_NAME" '$2==f || $2==substr(f,2) {print $1}' "$SUMS")
    GOT=$(sha256sum "$IMG_PATH" | awk '{print $1}')
    rm -f "$SUMS"
    if [[ -n "$WANT" && "$WANT" != "$GOT" ]]; then
      warn "Checksum doesn't match the current image (it may have been updated since you downloaded it)."
      ask_yn "Delete it and download again?" y && {
        rm -f "$IMG_PATH"
        fetch "$IMG_URL_BASE/$IMG_NAME" "$IMG_PATH"
      }
    else
      info "Checksum OK."
    fi
  else
    rm -f "$SUMS"
    warn "Couldn't fetch SHA256SUMS, skipping the check."
  fi
fi

# ---------- cloud-init snippet ----------

if [[ -n "$SNIPPET_STORAGE" ]]; then
  SNIPPET_FILE="netlab-${VMID}-user.yaml"
  info "Writing cloud-init snippet ${SNIPPET_STORAGE}:snippets/${SNIPPET_FILE}"
  # NOTE: --cicustom user= replaces the user-data Proxmox would generate,
  # so the user, key and password have to live in this file too.
  SNIPPET_CONTENT=$(
    echo "#cloud-config"
    echo "hostname: ${VMNAME}"
    echo "manage_etc_hosts: true"
    echo "users:"
    echo "  - name: ${CIUSER}"
    echo "    groups: [sudo]"
    echo "    shell: /bin/bash"
    echo "    sudo: ALL=(ALL) NOPASSWD:ALL"
    echo "    lock_passwd: $([[ -n "$CIPASS" ]] && echo false || echo true)"
    echo "    ssh_authorized_keys:"
    grep -E '^(ssh-|ecdsa-|sk-)' "$SSHKEY_FILE" | sed 's/^/      - /'
    if [[ -n "$CIPASS" ]]; then
      echo "chpasswd:"
      echo "  expire: false"
      echo "  users:"
      echo "    - name: ${CIUSER}"
      echo "      password: $(openssl passwd -6 "$CIPASS")"
      echo "      type: hash"
    fi
    echo "ssh_pwauth: false"
    echo "package_update: true"
    echo "packages:"
    echo "  - qemu-guest-agent"
    echo "  - cpu-checker"
    echo "write_files:"
    echo "  - path: /etc/sysctl.d/99-netlab-crpd.conf"
    echo "    content: |"
    echo "      # Juniper cRPD fails on kernel 6.8+ with 32 bits of mmap randomization"
    echo "      vm.mmap_rnd_bits = 28"
    echo "runcmd:"
    echo "  - [sysctl, --system]"
    echo "  - [systemctl, enable, --now, qemu-guest-agent]"
  )
  if (( DRY_RUN )); then
    printf '%s[dry-run] would write %s/%s:%s\n%s\n' "$c_dim" "$SNIPPET_DIR" "$SNIPPET_FILE" "$c_off" "$SNIPPET_CONTENT"
  else
    printf '%s\n' "$SNIPPET_CONTENT" > "$SNIPPET_DIR/$SNIPPET_FILE"
  fi
fi

# ---------- build the VM ----------

info "Creating VM $VMID..."
run qm create "$VMID" \
  --name "$VMNAME" \
  --ostype l26 \
  --cpu host \
  --cores "$CORES" \
  --sockets 1 \
  --memory $(( RAM_GB * 1024 )) \
  --net0 "$NET0" \
  --scsihw virtio-scsi-single \
  --serial0 socket --vga serial0 \
  --agent enabled=1

info "Importing the cloud image and attaching it as scsi0 (this is the step that bit me)..."
run qm set "$VMID" --scsi0 "${STORAGE}:0,import-from=${IMG_PATH},discard=on,ssd=1,iothread=1"

info "Boot from the disk, not the NIC..."
run qm set "$VMID" --boot order=scsi0

info "Growing the disk to ${DISK_GB} GB..."
run qm resize "$VMID" scsi0 "${DISK_GB}G"

info "Adding the cloud-init drive..."
run qm set "$VMID" --ide2 "${STORAGE}:cloudinit"
run qm set "$VMID" --ipconfig0 "$IPCONFIG"
[[ -n "$DNS" ]] && run qm set "$VMID" --nameserver "$DNS"
if [[ -n "$SNIPPET_STORAGE" ]]; then
  run qm set "$VMID" --cicustom "user=${SNIPPET_STORAGE}:snippets/${SNIPPET_FILE}"
else
  run qm set "$VMID" --ciuser "$CIUSER" --sshkeys "$SSHKEY_FILE"
  [[ -n "$CIPASS" ]] && run qm set "$VMID" --cipassword "$CIPASS"
fi

# ---------- nested virt ----------

if [[ "$NESTED_STATE" == "N" || "$NESTED_STATE" == "0" ]]; then
  echo
  warn "Nested virtualization is OFF on this node."
  echo "    You only need it for VM-based images (IOSv, vJunos via vrnetlab)."
  echo "    IOL, cEOS and cRPD are containers and run fine without it."
  if ask_yn "Enable nested virt on this node now?" n; then
    run sh -c "echo 'options ${NESTED_MOD} nested=1' > /etc/modprobe.d/${NESTED_MOD}.conf"
    MOD_UNDERSCORE="${NESTED_MOD/-/_}"
    if (( DRY_RUN )); then
      run modprobe -r "$MOD_UNDERSCORE"
      run modprobe "$MOD_UNDERSCORE"
    elif modprobe -r "$MOD_UNDERSCORE" 2>/dev/null && modprobe "$MOD_UNDERSCORE"; then
      info "Nested virt is on: $(cat "$NESTED_FILE")"
    else
      warn "Module is in use (other VMs running). It's set for next boot, reboot the node when convenient."
    fi
  fi
fi

# ---------- start ----------

if (( START_NOW )); then
  info "Starting VM $VMID..."
  run qm start "$VMID"
fi

# ---------- next steps ----------

SSH_TARGET="${IP_CIDR%%/*}"
[[ "$IPCONFIG" == "ip=dhcp" ]] && SSH_TARGET="<vm-ip>"

echo
printf '%sDone.%s VM %s (%s) is built.\n' "$c_bold" "$c_off" "$VMID" "$VMNAME"
cat <<EOF

Next steps:
  1. Give cloud-init a minute or two on first boot, then:
       ssh ${CIUSER}@${SSH_TARGET}
     (watch first boot with: qm terminal ${VMID}   exit with Ctrl+O)

  2. Inside the VM:
EOF
if [[ -z "$SNIPPET_STORAGE" ]]; then
cat <<EOF
       sudo apt install -y qemu-guest-agent cpu-checker
       sudo systemctl enable --now qemu-guest-agent
       echo "vm.mmap_rnd_bits = 28" | sudo tee /etc/sysctl.d/99-netlab-crpd.conf
       sudo sysctl --system
EOF
fi
cat <<EOF
       systemd-detect-virt      # kvm
       nproc && free -h && df -h /
       kvm-ok                   # only matters for IOSv/vJunos

  3. Install netlab + containerlab + Ansible (inside the VM):
       sudo apt-get update && sudo apt-get install -y python3-pip
       sudo pip3 install --ignore-installed --break-system-packages networklab
       netlab install -y ubuntu ansible containerlab
     log out and back in (docker group), then:
       netlab test clab

  4. Snapshot it once that passes:
       qm snapshot ${VMID} netlab-base --description "netlab installed, test passed"
EOF

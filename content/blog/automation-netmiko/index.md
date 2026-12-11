---
title: "First Useful Netmiko Script: VLAN Audit"
date: 2026-10-08
draft: false
description: "A small Netmiko loop so I could stop SSHing into each switch to copy-paste show vlan brief."
tags: ["automation", "python", "netmiko"]
---

I got tired of SSHing into two switches to compare `show vlan brief`, so I pulled both at once with a small Netmiko loop:

```python
from netmiko import ConnectHandler

devices = [
  {"host": "192.168.99.11", "device_type": "cisco_ios", "username": "admin"},
  {"host": "192.168.99.12", "device_type": "cisco_ios", "username": "admin"},
]

for d in devices:
    conn = ConnectHandler(**d)
    print(f"== {d['host']} ==")
    print(conn.send_command("show vlan brief"))
```

## Notes

- `send_command` blocks, so you wait for each device in turn. That's fine for two switches and it drags for fifty.
- Don't hardcode passwords, use `getpass` or env vars (same as you would in any bash or PowerShell script).
- Pipe the outputs through `difflib` and you've got an audit you can save and share.

The cleaned up script is going in the net-scripts repo, I'll post it once that's ready.

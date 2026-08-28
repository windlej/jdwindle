---
title: "First Useful Netmiko Script — VLAN Audit"
date: 2026-08-05
description: "A 40-line Python script that saved me an hour of show vlan brief copy-paste."
tags: ["automation", "python", "netmiko"]
---

I got tired of SSHing into two switches to compare `show vlan brief`. So I wrote a tiny Netmiko loop:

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

## What I learned

- `send_command` is blocking — fine for 2 devices, not for 50.
- Don't hardcode passwords — `getpass` or env vars.
- Diff the outputs with `difflib` and you have a real audit.

Repo: will publish to `/projects` once cleaned up.

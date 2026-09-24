---
title: "Netmiko: Be Everywhere Doing Everything All At Once"
date: 2026-09-30
draft: true
description: When you need facts, not declarations — a small Netmiko loop that audits the network as it actually is.
tags:
  - automation
  - python
  - netmiko
---

Ansible answers "what should this be?" Netmiko answers a different question: what is actually running right now, on this device, tonight.

## Problem

I keep a mental checklist of switches I audit by hand: SSH in, `show vlan brief`, eyeball it, SSH into the next one, repeat. It works until you have more than two switches or you need to do it more than once. Nobody saves the output either, it just scrolls off the terminal and you remember it or you don't (usually you don't).

## Design

Netmiko isn't a framework, it's a library. Ansible hands you a model of "this is what a network should look like" and does the reconciliation for you. Netmiko just gets you an SSH session and hands the prompt back — you write the loop, you decide what happens to the output. It's the same conversation a human has with a switch, just one you can run from a Python script instead of a terminal.

## Build

The whole audit is short enough to paste into an email:

```python
from netmiko import ConnectHandler
import os

devices = ["switch1", "switch2"]
username = os.environ["NET_USER"]
password = os.environ["NET_PASS"]

for host in devices:
    conn = ConnectHandler(
        device_type="cisco_ios",
        host=host,
        username=username,
        password=password,
    )
    output = conn.send_command("show vlan brief")
    print(f"--- {host} ---")
    print(output)
    conn.disconnect()
```

Ten-ish lines and now you have the VLAN table from every switch in one place. From there it's just Python, diff two outputs to catch drift between switches that are supposed to match:

```python
import difflib

diff = difflib.unified_diff(
    switch1_output.splitlines(),
    switch2_output.splitlines(),
    lineterm="",
)
print("\n".join(diff))
```

Or run the raw output through TextFSM if you want structured data instead of a wall of text to eyeball:

```python
result = conn.send_command("show vlan brief", use_textfsm=True)
# result is now a list of dicts, one per VLAN row
```

## Tradeoffs

Netmiko doesn't know or care what the VLAN table should be. It gives you the raw string a human would see and stops there, no state tracking, no idempotence, no "already in the desired state, nothing to do." You get exactly what you asked the device, and it's on you to decide if that's good or bad.

Netmiko answers "what's on the wire right now?"

## Results

If I sat down and did this by hand, focused, no interruptions, it's still about an hour across a handful of switches. The script runs the same audit in a few minutes, and the output goes straight into a file I can git-diff against last week's.

## Reproduce

Same lab as last time — point `devices` at your EVE-NG IOSv nodes, drop your creds in the environment instead of the script, and run it.

## Takeaway

Ansible and Netmiko sound like competitors, they're not really answering the same question at all. That's a topic for a future post — when to reach for "make it so" versus "tell me what's true."

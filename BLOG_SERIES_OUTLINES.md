# Blog series: Ansible, Netmiko, and when to use which

Outline drafts — you write the posts in your words. Use the CONTENT_GUIDE post structure as a skeleton
(problem → constraints → design → build → tradeoffs → results → reproduce → what I'd do next).
Target 400–700 words, one diagram or code block, one gotcha, one takeaway.

---

## Post 1 — Ansible for networks, not just servers

**Working title ideas:** "Ansible for Network Config: State You Can Diff" / "Stop SSHing One Switch at a Time"

**Hook:** Everyone thinks Ansible is for servers. The network side is the same tool and a different mindset — you manage intent, not keystrokes.

**Section skeleton:**
1. **Problem** — Configs live in someone's `show run` and nothing matches. One local admin password, hand-pushed CLI changes, no record of who changed what.
2. **Why Ansible for networking (not just IaC)** — what "IaC" means for a network: config as a declared state, not a script of commands. `oc` / `ios_config` modules vs running raw commands. Idempotence: push the same playbook twice, get the same network.
3. **Design** — inventory (groups of switches), a template/variables, and a baseline. Show the shape of the playbook + first `ios_config` snippet.
4. **Build** — the read-only role / RADIUS example or the VLAN baseline example. Diff before commit. The loop: templating, `changed`, `check_mode`.
5. **Tradeoffs** — Ansible is not real-time. It converges to a state, it does not react to an event. When you want ad-hoc (a quick `show`), it's ceremony for a 10-second job.
6. **Results** — what the repo of configs looks like; what "one push changes N switches" buys you.
7. **Reproduce** — against the EVE-NG lab in the Proxmox cluster.
8. **Takeaway / next** — Ansible answers "what should the network be?"; the next post covers "what IS it right now?" → Netmiko.

**Code block candidate:** `ios_config` module or the inventory. **Gotcha candidate:** `check_mode` vs `diff` on Cisco — modules can report changed when nothing really needs to change until you refine.

---

## Post 2 — Netmiko: talking to a network that exists

**Working title ideas:** "Netmiko: The Python Lab Notebook" / "When You Need to Know, Not Declare"

**Hook:** Ansible declares what the network should be. Sometimes you need to ask it what it is — and Netmiko is the way you hold the conversation in Python.

**Section skeleton:**
1. **Problem** — The audit loop: `show vlan brief` on two switches by hand, every time. Error-prone, slow, and nobody keeps the output.
2. **Design** — Netmiko as a library, not a framework: you write the loop, you keep the logic. Same SSH semantics as a human, programmable.
3. **Build** — the 10-line VLAN audit script. Reading output into Python, diffing devices with `difflib`, or parsing with TextFSM. Small, composable, no framework overhead.
4. **Tradeoffs** — Netmiko does not manage state or idempotence; it gives you raw interaction. You decide what to do with output. It's the right tool for facts, wrong tool for "make it so."
5. **Results** — the audit that took a morning now runs in seconds; output versioned to git, shared, diffed.
6. **Reproduce** — Netmiko against the IOSv lab; point it at EVE-NG nodes.
7. **Takeaway / next** — Netmiko answers "what is on the wire right now?". Next post: why these two tools belong in the same ethos, and how to choose.

**Code block candidate:** the VLAN-audit loop. **Gotcha candidate:** `send_command` blocks; long output or prompts time out if you don't set up handlers (or timeout). Hardcode nothing — use env vars / getpass.

---

## Post 3 — Ansible vs Netmiko: I reach for both

**Working title ideas:** "Why I Use Both Ansible and Netmiko" / "Two Languages for the Same Network"

**Hook:** Neither tool replaces the other. One manages what the network should be, the other reads what it is. Using only one is missing half the job.

**Section skeleton:**
1. **The question people actually ask** — "Ansible or Python?" is the wrong frame. They solve different problems.
2. **A table up front** — intent/state vs interaction/facts; push config vs pull output; idempotent vs idempotent-by-construction; for a fleet vs for one device; declarative vs imperative.
3. **When Ansible wins** — rollouts, compliance baselines, reconciling drift, fleet-wide state. The "you want every switch identical" case.
4. **When Netmiko wins** — audits, discovery, dumping facts into a report, scripts that decided their own output. The "you want to know what's actually there" case.
5. **The combo** — a real workflow from this site: Netmiko to gather `show run`, compare/baseline, then Ansible to push the corrected state and netshot/diff the result. One feeds the other.
6. **Results** — what automation with both looks like: versioned configs, auditable output, reproducible labs.
7. **Takeaway** — this backs the site's thesis: understand what you're looking at before you change it. Both tools exist to remove the "just ask so-and-so" problem; they just operate on different sides of the change.

**Code block candidate:** the combined flow (Netmiko pull → Ansible push). **Gotcha candidate:** don't rail-to-rail — use Ansible for state, Netmiko for facts; mixing them badly means scripts that think they're managing state.

---

## Cross-post notes

- Keep all three linked: each ends with "next post". Check your actual titles before linking.
- Grey anchor styling matches home (`color:#777`) for the `networking/cloud/security` microcopy — home links already point at `/blog/` for security.
- Draft until you've reproduced each against the lab (CONTENT_GUIDE publish gate). Sanitize: no client/hospital/employer identifiers, no real IPs/domains.
- Your strongest existing artifacts to mine: `blog/ansible-radius-roles` (Ansible+AAA), `blog/automation-netmiko` (the VLAN audit script), `projects/net-scripts` (the actual scripts).
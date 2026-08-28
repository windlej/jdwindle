# Curated topics from your 4-year record

> Goal: fix role inflation by leading with the work, not the title. Every topic below maps to a real project in `experience.xml` — no invented labs.

## How to use

- Pick 1–2 per month. Write 400–700 words + one diagram or code block. Full guide = topology + objective + steps + gotcha + takeaway (see existing `content/lab-guides/*/index.md`).
- Keep drafts `draft: true` until you can attach a config snippet or screenshot from your actual environment (Proxmox/EVE-NG, physical ASA 5516-X / 3750G, or Tegria/CleverPath sanitized).

---

## Lab guides (highest signal for Network Engineer)

1. **Reverse-engineer undocumented 802.1X wireless** — FortiGate + HP ProCurve + UniFi + NPS/AD, no docs, tribal knowledge gone. Restore auth, document architecture. Source: `cleverpath-l2-2025` NPS/Wireless Recovery. *Draft frontmatter: `topics: [security] tools: [fortigate, hp-procurve, unifi] difficulties: [intermediate]`*

2. **RADIUS/NPS read-only roles for switches + Ansible push** — Two-hospital switch AAA via RADIUS/NPS, then standardize with Ansible instead of CLI. Source: `tegria-sda-2026` Switch RADIUS/NPS. *Lead every network resume with this.*

3. **VLANs + inter-VLAN routing on your 3750G stack** — 10/20/99 trunk, SVIs, native VLAN gotcha. Use your physical ASA 5516-X + 3750G, not EVE-NG. Source: `home_lab` + `skills/routing-and-switching`.

4. **Firewall zones and VPN on ASA 5516-X** — NAT, extended ACLs, site-to-site IKEv2, post-change validation. Source: `home_lab` ASA + `philantech3-l2-2023` firewall work.

5. **OT segmentation on a budget** — VLAN 20 (PLC/HMI) vs 30 (historian) vs pfSense DMZ, allow 502 only. You did HVAC IP device integration on client LANs — frame this as Purdue 1–3.5 without claiming ICS production experience.

## Blog / field notes (shorter, reflection + code)

6. **Graph API CIS posture tool** — ~15 tenants, auto HTML dashboard. Best automation artifact you have. Source: `tegria-sda-2026` Graph API Tool. Show a sanitized `Invoke-GraphRequest` snippet + before/after manual vs automated.

7. **ImmyBot + PowerShell staging pipeline** — 1 hr → 25 machines in <30 min, 0→40 clients in 5 months. Source: `philantech3-setup-2022` Automated Device Staging. No code dumps — one `foreach` example + the math.

8. **Incident response pipeline and RCA templates** — Checklists that made 40+ clients consistent, less analyst fatigue. Source: `philantech3-l2-2023` IR Pipeline.

9. **RDS rebuild in a day for a CPA firm** — 20 staff, tax season, no handoff docs, VM + NAT + firewall + VPN in one day. Source: `philantech3-l2-2023` Emergency RDS Rebuild. Good “pressure” story, not a lab.

10. **MXDR SIEM onboarding (200 endpoints)** — IronPort + M365 + SentinelOne into one pipeline, HIPAA context. Source: `tegria-sda-2026` MXDR. Keep it to log source mapping, not vendor pitch.

11. **What “change control with rollback” actually looks like at an MSP** — Philantech3 firewall/ACL work, post-change validation. Maps to `philantech3-l2-2023` firewall items.

## Role-inflation guardrails

- **Don’t lead with “Senior Network Engineer”** on this site. Your header is now `jeremiah windle — spokane, WA` (`hugo.toml:3`) + `IT → Networking` (`layouts/_partials/header.html:3`). Let the labs/tools prove the transition.
- **One-company framing** — CleverPath/Philantech3 is 4 years at one org (Feb 2022–Apr 2026). Keep that header on the resume page; don’t split it.
- **CCSV UniFi + coaching** — keep as 2-line “Additional” items. Sole network owner (CCSV) and 4.5-year 6-day/week coaching (12→30, state champion) prove ownership without inflating early titles.

## Cert roadmap wording

Already tightened in `data/certs.yaml:1` to short, non-AI captions (e.g., “Core routing, switching, and automation” for CCNA, “Azure networking — VNets, gateways, NSGs” for AZ-700). Those feed `layouts/cert-roadmap/section.html:1` — no extra fluff needed.

---

### Next step

Tell me which 2–3 you want to draft first and I’ll scaffold `content/lab-guides/` and `content/blog/` with real frontmatter + sanitized outlines so you just fill the steps/gotchas. For the banner, drop your Monroe image as `static/img/spokane-banner.jpg` (any size) and I’ll crop to 840×210 and push.

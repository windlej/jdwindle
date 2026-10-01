# Content Guide: jdwindle.com

**Owner:** Jeremiah Windle
**Created:** 2026-09-21
**Last updated:** 2026-09-21
**Location in repo:** repo root (Hugo only publishes `content/`, so this file is not built into the site)


> **Visibility note:** If the GitHub repo is public, this file is public too. Keep employer-policy details, client references, and anything sensitive out of it. Keep notes generic.


---


## 1. Purpose


Show, with public proof of work, that I can do the work of a **Sales Engineer, Cloud Security Engineer, or Solutions/Network Architect**, not just pass certs.


The current site proves network engineering and automation. This guide adds the missing signal:


| Gap | Proof to build |
|---|---|
| Cloud design | Terraform landing zone, hybrid VPN to Azure |
| Security detection | Sentinel/KQL detections, Conditional Access as code |
| Customer-facing thinking | "How I'd design it" posts, discovery questions, demo videos |
| Architectural reasoning | Architecture decision records (ADRs) |


**Guiding rule:** depth beats volume. One solid piece every two weeks, each shipped as a "four-pack" (see section 4).


---


## 2. How to use this file


- Update **Status** and tick checkboxes **in the same commit** as the work, so git history shows real progress.
- Status values (grep-friendly): `not-started` | `in-progress` | `review` | `published` | `blocked`
- Commit prefixes: `content:` (posts), `lab:` (build files), `video:` (video links/scripts), `guide:` (this file).
- **Weekly review (Sunday, 10 min):** update the Progress Log (section 10), adjust next week's target.
- **Slip rule:** if a project runs over, cut scope and ship a smaller v1. Do not push the schedule.


---


## 3. Publish gate (required before any `draft: false`)


Every post, repo, and video must pass:


- [ ] No client, hospital, or employer names, and no identifiable environment details
- [ ] No IPs, hostnames, tenant IDs, domains, or screenshots showing identifiers
- [ ] Built or reproduced in my **personal lab or personal/dev tenant** with sample data (never client or employer tenants)
- [ ] Employer policy checked (publishing, IP ownership, outside work). Answer recorded privately, not here
- [ ] Secrets scan run (`gitleaks detect` or `git grep -iE "password|secret|key|token"`)
- [ ] 60-second test: a hiring manager can tell what I built and why it matters from the intro alone


---


## 4. Standard format


### Post structure
1. **Problem:** what needed solving and why
2. **Constraints:** budget, time, tooling
3. **Design:** diagram plus reasoning
4. **Build:** key steps and configs
5. **Tradeoffs:** what I considered and rejected
6. **Results:** what worked, proof (output, screenshots)
7. **Reproduce it:** steps someone else can follow
8. **What I'd do differently / next**


### The four-pack (one per project)
- [ ] Blog post or lab guide on the site
- [ ] Repo/folder with configs, code, README
- [ ] 5-10 minute video (walkthrough or demo, explained for a non-technical listener)
- [ ] LinkedIn post linking back to the site


### Front matter template
Match this to your existing Hugo archetype (adjust field names to what the lab-guides template already uses):


```yaml
---
title: ""
date: 2026-00-00
draft: true
tags: []
topic: ""
difficulty: ""   # beginner | intermediate | advanced
time: ""         # e.g. 90m, 1 day
---
```


---


## 4b. Decisions to make


- [x] **Security+ consistency.** Decided 2026-09-21: keep "Security+ next" on the site (it is labeled `planned`, so it reads as a roadmap, not a held cert); keep it off resumes until passed. That split already matches how the site and resume are used. **Resolved 2026-10-01:** Security+ passed — now `completed` on site and resume, NSE 4 moved to `in-progress`.
- [x] **Cert order.** Decided 2026-09-21, target = VAR/vendor SE, network design architect, cloud architect. Do NOT pull SC-200/AZ-500 ahead of CCNP — those are SOC/security-ops certs that presales hiring does not weight. Build toward the two certs that literally match the target titles instead: **Fortinet NSE 7 Secure Networking Architect** and **Microsoft AZ-305 Solutions Architect Expert** (AZ-104 still required). Commit order: AZ-104 → NSE 5/6 → AZ-700 → NSE 7 → AZ-305 (see `data/certs.yaml`). SC-200 is deferred to a 2028 backup; JNCIS-ENT is optional and the first cut if time is tight (swap to CCNP Enterprise only if targeting a Cisco-heavy VAR).


---


## 5. Phase 0: audit existing content (Week 1)


Run the publish gate against everything already live.


| Item | Risk | Concern | Status | Gate passed |
|---|---|---|---|---|
| `blog/graph-api-cis-tool` | **High** | Built at employer; mentions client tenant count; IP ownership | in-progress | [x] |
| `blog/ansible-radius-roles` | **High** | Healthcare environment; hospital/network detail | in-progress | [x] |
| `lab-guides/8021x-nps-recovery` | **Medium** | Based on a real client environment; check identifiers | review | [x] |
| `blog/automation-netmiko` | Low | Confirm sample data only | review | [x] |
| `lab-guides/vlan-routing` | Low | Lab-only | review | [x] |
| `lab-guides/ospf-single-area` | Low | Lab-only | review | [x] |
| Remaining lab guides (2 of 6 not listed on home) | ? | Review | review | [x] |


**Fix pattern for High-risk items:** rebuild the project in the personal lab or dev tenant with sample data, then republish the sanitized version. Unpublish (`draft: true`) anything that can't be cleaned quickly.

**Week 1 audit notes (2026-09-21):** high-risk posts drafted and sanitized (still `draft: true` until lab rebuild); home page leaks fixed (tenant count, employer name in `layouts/home.html`); `8021x-nps-recovery` client framing genericized — an optional lab recreation would strengthen it before any `draft: true → false` change; the lab guides not featured on home are `acl-basics` (older dates, lab-only, no risk).

**Build-out pass (2026-09-21):** ALL blog posts and lab guides are `draft: true` pending a rebuild pass, one by one, before anything ships again. Nothing is live until it passes the publish gate per section 9.


---


## 6. Project tracker


### P1: "How I'd Design It" (SE pre-sales design post)
- **Status:** not-started
- **Target roles:** Sales Engineer, Solutions Architect
- **Certs:** none required (SE thinking, no cloud spend)
- **Effort:** ~8-10 hrs | **Cost:** $0
- **Target window:** Weeks 2-3
- **What:** Fictional customer (50 people, two sites, mixed on-prem/cloud). Compare Meraki vs FortiGate vs UniFi. Requirements, three designs, bill of materials (verify current list pricing), 3-year TCO, tradeoff matrix, final recommendation, one-page customer summary.
- **Deliverables:**
  - [ ] Customer brief and requirements
  - [ ] Three design diagrams
  - [ ] BOM + 3-yr TCO (spreadsheet in repo)
  - [ ] Tradeoff matrix and recommendation
  - [ ] One-page customer summary (PDF)
  - [ ] Blog post
  - [ ] 5-10 min video (present it as a customer pitch)
  - [ ] LinkedIn post
  - [ ] Publish gate passed
- **Links:** Post: ___ | Repo: ___ | Video: ___
- **Notes:**


### P2: Conditional Access Baseline as Code
- **Status:** not-started
- **Target roles:** Cloud Security Engineer
- **Certs:** AZ-500, SC-900 (done), builds toward SC-200
- **Effort:** ~10-12 hrs | **Cost:** $0 (dev tenant; verify current eligibility for the M365 Developer Program)
- **Target window:** Weeks 4-5
- **What:** Deploy an Entra Conditional Access baseline via Graph API/PowerShell in a **personal dev tenant only**. Policies: block legacy auth, MFA for admins, MFA for all users, risky sign-in response, device compliance. Include break-glass exclusions. Deploy in **report-only** first, then enforce.
- **Deliverables:**
  - [ ] Policy set as code (PowerShell/Graph) with README
  - [ ] Rationale table (why each policy exists, what it blocks)
  - [ ] Rollback procedure
  - [ ] Report-only vs enforced comparison screenshots (sanitized)
  - [ ] Blog post
  - [ ] 5-10 min video
  - [ ] LinkedIn post
  - [ ] Publish gate passed
- **Links:** Post: ___ | Repo: ___ | Video: ___
- **Notes:**


### P3: Sentinel Detection Engineering (KQL)
- **Status:** not-started
- **Target roles:** Cloud Security Engineer, SOC/Detection roles
- **Certs:** SC-200
- **Effort:** ~12-15 hrs | **Cost:** low (verify current free-trial and ingestion terms; set a budget alert)
- **Target window:** Weeks 6-7
- **What:** Write and test KQL analytics rules for: impossible travel, MFA fatigue, suspicious inbox rules, password spray. Map each to MITRE ATT&CK. Show how you generate test data and tune false positives.
- **Deliverables:**
  - [ ] KQL rules in repo with MITRE mapping table
  - [ ] Test data/attack simulation notes
  - [ ] False-positive tuning notes
  - [ ] Workbook/dashboard screenshot (sanitized)
  - [ ] Blog post
  - [ ] 5-10 min video
  - [ ] LinkedIn post
  - [ ] Publish gate passed
- **Links:** Post: ___ | Repo: ___ | Video: ___
- **Notes:**


### P4: Terraform Azure Landing Zone
- **Status:** not-started
- **Target roles:** Cloud Solutions Architect, Cloud Engineer
- **Certs:** AZ-104, groundwork for AZ-305
- **Effort:** ~15-20 hrs | **Cost:** watch it. Azure Firewall and gateways bill hourly. Deploy, capture evidence, `terraform destroy`. Set a budget alert first.
- **Target window:** Weeks 8-9
- **What:** Hub-and-spoke VNets, NSGs, Log Analytics, basic policy, and optionally Azure Firewall. Remote state, `fmt`/`validate` in GitHub Actions.
- **Deliverables:**
  - [ ] Architecture diagram
  - [ ] Terraform modules in repo with README
  - [ ] GitHub Actions workflow (fmt, validate)
  - [ ] Cost notes (what it costs per day, what I tore down)
  - [ ] Blog post
  - [ ] 5-10 min video
  - [ ] LinkedIn post
  - [ ] Publish gate passed
- **Links:** Post: ___ | Repo: ___ | Video: ___
- **Notes:**


### P5: Hybrid VPN, Cisco ASA (or pfSense) to Azure
- **Status:** not-started
- **Target roles:** Cloud/Network Architect, SE
- **Certs:** AZ-700, CCNP alignment (IKEv2, BGP)
- **Effort:** ~12-15 hrs | **Cost:** VPN Gateway bills hourly. Deploy, validate, capture, delete.
- **Target window:** Weeks 10-11
- **What:** Site-to-site IKEv2 VPN between the home lab and an Azure VNet. Add BGP if time allows. Include a troubleshooting section (the failures are the valuable part).
- **Deliverables:**
  - [ ] Topology diagram (on-prem + Azure)
  - [ ] Sanitized ASA/pfSense and Azure configs in repo
  - [ ] Validation steps (routing, ping, tunnel status)
  - [ ] Troubleshooting log: what broke and how I fixed it
  - [ ] Blog post
  - [ ] 5-10 min video
  - [ ] LinkedIn post
  - [ ] Publish gate passed
- **Links:** Post: ___ | Repo: ___ | Video: ___
- **Notes:**


### P6: "What I Ask Before Designing a Network" (discovery post)
- **Status:** not-started
- **Target roles:** Sales Engineer, Solutions Architect
- **Effort:** ~4-5 hrs | **Cost:** $0
- **Target window:** Weeks 12-13
- **What:** Discovery question framework (business goals, users, apps, uptime, compliance, growth, budget). Include a downloadable one-page checklist.
- **Deliverables:**
  - [ ] Blog post
  - [ ] Downloadable checklist (PDF/markdown)
  - [ ] Short video (3-5 min, on camera or voiceover)
  - [ ] LinkedIn post
  - [ ] Publish gate passed
- **Links:** Post: ___ | Video: ___
- **Notes:**


### P7: Architecture Decision Records (ADR series)
- **Status:** not-started
- **Target roles:** Solutions/Enterprise Architect
- **Certs:** AZ-305 groundwork
- **Effort:** ~6 hrs | **Cost:** $0
- **Target window:** Weeks 12-13
- **What:** Three ADRs applied to my own lab. Suggested topics: vSphere to Proxmox migration (why, tradeoffs); VLAN and addressing scheme; backup strategy.
- **Deliverables:**
  - [ ] ADR template in repo
  - [ ] ADR 1: hypervisor decision
  - [ ] ADR 2: VLAN/addressing scheme
  - [ ] ADR 3: backup strategy
  - [ ] Blog post summarizing the series
  - [ ] Publish gate passed
- **Links:** Post: ___ | Repo: ___
- **Notes:**


### P8 (backlog): Network Automation in Git with CI
- **Status:** not-started
- **Target roles:** Network Automation, Platform/DevOps
- **Effort:** ~10 hrs
- **What:** Extend the Netmiko VLAN audit into an Ansible role. Add GitHub Actions running `ansible-lint` and `yamllint`. Document the workflow.
- **Do only if:** the schedule has slack after P1-P7.
- **Deliverables:**
  - [ ] Ansible role in repo
  - [ ] CI workflow
  - [ ] Blog post
  - [ ] Publish gate passed


---


## 7. 13-week schedule (starts Mon 2026-09-21)


| Weeks | Dates | Focus | Done |
|---|---|---|---|
| 1 | Sep 21-27 | Phase 0 audit, decisions (section 4b), templates set up | [x] |
| 2-3 | Sep 28 - Oct 11 | **P1** SE design post | [ ] |
| 4-5 | Oct 12 - Oct 25 | **P2** Conditional Access as code | [ ] |
| 6-7 | Oct 26 - Nov 8 | **P3** Sentinel detection engineering | [ ] |
| 8-9 | Nov 9 - Nov 22 | **P4** Terraform landing zone | [ ] |
| 10-11 | Nov 23 - Dec 6 | **P5** Hybrid VPN | [ ] |
| 12-13 | Dec 7 - Dec 20 | **P6** + **P7**, portfolio polish | [ ] |


Assumes ~5-8 hrs/week alongside full-time work and cert study. If study takes priority in a given sprint, cut to a smaller v1.


### Portfolio polish (Weeks 12-13)
- [ ] Add a "Start here" section on the home page aimed at hiring managers (target roles, best 3 projects)
- [ ] Feature the best projects on the home page and projects page
- [ ] Pin best repos on GitHub with clear READMEs
- [ ] Update the LinkedIn Featured section and headline
- [ ] Confirm resume, site, and LinkedIn tell one consistent story (dates, certs, location)
- [ ] Refresh `resume.pdf`


---


## 8. Cert alignment


| Project | Certs it reinforces |
|---|---|
| P1 Design post | (SE skill, no cert) |
| P2 CA as code | AZ-500, SC-900 |
| P3 Sentinel/KQL | SC-200 |
| P4 Landing zone | AZ-104, AZ-305 |
| P5 Hybrid VPN | AZ-700, CCNP |
| P6 Discovery | (SE skill) |
| P7 ADRs | AZ-305 |


Every project is also cert prep. That's the point.


---


## 9. Definition of done (per project)


A project counts as `published` only when:
1. All deliverable boxes are ticked
2. Publish gate is passed
3. Post is live (`draft: false`) and links to the repo and video
4. LinkedIn post is out
5. Status and links are updated in this file


---


## 10. Progress log


| Week | Dates | Planned | Shipped | Blockers / notes |
|---|---|---|---|---|
| 1 | Sep 21-27 | Phase 0 audit, 4b decisions, templates | Audit done: high-risk posts drafted+sanitized, home page leaks fixed, 8021x genericized, low items gated. 4b decided (2026-09-21). | High-risk posts wait on personal-lab rebuilds |
| 2 | Sep 28 - Oct 4 | | | |
| 3 | Oct 5-11 | | | |
| 4 | Oct 12-18 | | | |
| 5 | Oct 19-25 | | | |
| 6 | Oct 26 - Nov 1 | | | |
| 7 | Nov 2-8 | | | |
| 8 | Nov 9-15 | | | |
| 9 | Nov 16-22 | | | |
| 10 | Nov 23-29 | | | |
| 11 | Nov 30 - Dec 6 | | | |
| 12 | Dec 7-13 | | | |
| 13 | Dec 14-20 | | | |


---


## 11. Scoreboard


| Metric | Target (13 wks) | Now |
|---|---|---|
| Existing posts audited and gated | 8 | 0 |
| Projects published (P1-P7) | 7 | 0 |
| Videos published | 6+ | 0 |
| LinkedIn posts | 7+ | 0 |
| Repos with README + diagram | 5+ | 0 |


---


## 12. Reminder


The cert path and lab work already serve every long-term destination: architect, sales engineer, vendor SE, and SP/carrier. This content shows the same skills to the people who hire for those roles. Nothing here closes a door.
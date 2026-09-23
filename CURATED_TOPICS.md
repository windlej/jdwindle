# Curated topics from your 4-year record

> I pulled each topic from a real project in `experience.xml`. You built these labs.

## How to use

- Pick one or two per month. Write 400 to 700 words and include one diagram or code block. Each guide needs topology, objective, steps, the gotcha you hit and the takeaway. See `content/lab-guides/*/index.md` for the template.
- Keep `draft: true` until you attach a config snippet or screenshot from your own gear. That means Proxmox or EVE-NG on the Lenovo ThinkCentre cluster, or a redacted Tegria/CleverPath example.

---

## Lab guides (highest signal for Network Engineer)

1. **Reverse-engineer undocumented 802.1X wireless** on FortiGate, HP ProCurve, UniFi and NPS/AD. The engineer left and you had no docs. You mapped the system, restored auth and documented the architecture. Source: `cleverpath-l2-2025` NPS/Wireless Recovery. *Draft frontmatter: `topics: [security] tools: [fortigate, hp-procurve, unifi] difficulties: [intermediate]`*

2. **RADIUS/NPS read-only roles for switches and Ansible push** for AAA at two hospitals. You used RADIUS/NPS and then standardized the configs with Ansible. Source: `tegria-sda-2026` Switch RADIUS/NPS. *This belongs at the top of a network resume.*

3. **VLANs and inter-VLAN routing** with trunk 10/20/99, SVIs and the native VLAN gotcha. Use EVE-NG on your Proxmox cluster. Source: `home_lab` and `skills/routing-and-switching`.

4. **Firewall zones and VPN** with NAT, extended ACLs, site-to-site IKEv2 and post-change checks. Run on EVE-NG / pfSense in the cluster. Source: `home_lab` and `philantech3-l2-2023` firewall work.

5. **Security segmentation on a budget** with VLAN 20 for a restricted segment, VLAN 30 for a shared services/DMZ behind pfSense, allow-list only. You integrated HVAC IP devices and building sensors on client LANs and enforced the same isolation. Frame it as least-privilege zoning with zero-trust overtones based on that work.

## Blog / field notes (shorter, reflection and code)

6. **Graph API CIS posture tool** across about 15 tenants with an auto HTML dashboard. Your strongest automation artifact. Source: `tegria-sda-2026` Graph API Tool. Show a redacted `Invoke-GraphRequest` snippet and compare manual checks with the automated run.

7. **ImmyBot and PowerShell staging pipeline** where one hour per device became 25 machines in under 30 minutes and helped the MSP grow from zero to 40 clients in five months. Source: `philantech3-setup-2022` Automated Device Staging. Show one `foreach` example and the math.

8. **Incident response pipeline and RCA templates** with checklists you used for 40+ clients. Source: `philantech3-l2-2023` IR Pipeline.

9. **RDS rebuild in a day for a CPA firm** for 20 staff in tax season. You had no handoff docs. You built the VM, NAT, firewall and VPN in one day. Source: `philantech3-l2-2023` Emergency RDS Rebuild. This shows work under pressure.

10. **MXDR SIEM onboarding (200 endpoints)** with IronPort, M365 and SentinelOne in one pipeline for HIPAA. Source: `tegria-sda-2026` MXDR. Focus on log source mapping.

11. **What change control with rollback looks like at an MSP** from Philantech3 firewall and ACL work with post-change checks. Maps to `philantech3-l2-2023` firewall items.

## Role-inflation guardrails

- Keep the header as `jeremiah windle, spokane, WA` (`hugo.toml:3`) and `IT to Networking` (`layouts/_partials/header.html:3`). Let labs and tools show the transition.
- Frame CleverPath/Philantech3 as 4 years at one org from Feb 2022 to Apr 2026. Keep that header on the resume page.
- Keep CCSV UniFi and coaching as two-line items under Additional. You owned the network solo at CCSV and you coached 6 days a week for 4.5 years, grew the roster from 12 to 30 and won state.

## Cert roadmap wording

`data/certs.yaml:1` holds short captions such as "Core routing, switching, and automation" for CCNA and "Azure networking: VNets, gateways, NSGs" for AZ-700. That file feeds `layouts/cert-roadmap/section.html:1`.

---

### Next step

Pick two or three to draft first. I will scaffold `content/lab-guides/` and `content/blog/` with frontmatter and redacted outlines so you fill in steps and gotchas. Drop your Monroe image as `static/img/spokane-banner.jpg` and I will crop it to 840 by 210.

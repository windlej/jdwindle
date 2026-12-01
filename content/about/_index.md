---
title: "About"
description: "Jeremiah Windle: network and infrastructure work in Spokane, Washington. Experience, lab, and certifications."
aliases:
  - "/resume/"
---

I'm Jeremiah. I work on networks and the systems around them in Spokane, Washington. I spent four years at one MSP, from helpdesk to L2 escalations, and I'm now on contract in healthcare IT. I'm working toward a network engineering role. The [case studies](/work/) have the longer versions of the work below.

## Tegria . Senior Desktop Analyst (contract) . Apr 2026–present

Healthcare IT, HIPAA-regulated. The title is desktop support. Alongside it I do project work with the networking and server teams:

- Designing AD-backed read-only admin roles for switches over RADIUS/NPS at two regulated sites, with standardized config pushed through Ansible (in progress).
- Upgraded FortiGates that were several firmware versions behind, stepping through Fortinet's documented upgrade path.
- Documented 500+ FortiGate virtual IPs carrying a third-party integrator's traffic into an application platform. None of them had comments.
- Wrote a PowerShell audit of NTLMv1/v2 usage from event logs across about five environments, ahead of Microsoft's NTLM deprecation. It turned up older 802.1X auth that still depends on NTLM between NPS and the domain controllers (in progress).
- Onboarding Cisco IronPort, Microsoft 365, and SentinelOne logs into an MXDR SIEM across about 200 endpoints (in progress).
- Built a Microsoft Graph API tool that benchmarks about 15 Microsoft 365 environments against CIS and generates a license-aware HTML report.
- Ran a zero-downtime ISP cutover for our office, including recabling and the circuit documentation that didn't exist before.
- Upgraded legacy Entra Connect sync servers and administer Windows Server DNS and DHCP across several regulated environments.

Day to day: endpoints, Intune, Microsoft 365, SharePoint migrations, Teams Phone, and ServiceNow.

## CleverPath IT (formerly Philantech3) . Feb 2022–Apr 2026

CleverPath acquired Philantech3 in June 2025. One continuous tenure, three roles.

### L2 Helpdesk Technician . Aug 2023–Apr 2026

Escalations only, on a team of six. 40+ organizations and 1,500+ endpoints before the acquisition, 100+ organizations and 3,000+ endpoints after.

- Restored [802.1X wireless nobody had documented](/work/undocumented-8021x/) across FortiGate, HP ProCurve, UniFi, and NPS/AD, and wrote the client's first architecture doc.
- Ran day-to-day network operations on FortiGate, Meraki, and UniFi: firewall rules, NAT, security zones, site-to-site VPNs, and ACLs under change control with rollback plans.
- [Rebuilt a client's RDS environment in one day](/work/rds-rebuild-one-day/) during tax season, with no handoff, for 20 staff.
- Built the team's incident response checklists and RCA templates, and worked incidents across SentinelOne, Huntress, Blackpoint, and Perch.
- Handled Entra ID Conditional Access and MFA, Exchange Online and Google Workspace migrations, and SPF/DKIM/DMARC across client tenants.
- Supported PCI DSS and HIPAA compliance documentation, including network and firewall controls.
- Built a third-party patching process in ImmyBot and ran vulnerability remediation with ConnectSecure and Windows Autopatch.
- Trained new technicians on escalation, troubleshooting, and documentation standards.

### Setup Specialist . Nov 2022–Jul 2023

- [Automated device staging](/work/device-staging/) with ImmyBot and PowerShell: about an hour per computer became 25 computers in under 30 minutes.
- Set up the network side of onboarding (routing rules, firewall policy, third-party IP devices) while the MSP grew from 0 to 40 clients in under five months.

### Helpdesk Technician . Feb 2022–Nov 2022

Frontline support by phone, email, and on site. Meraki and UniFi monitoring, Microsoft 365 and Azure AD accounts, Hyper-V-hosted domain controllers.

## PISCES . SOC Analyst (college co-op) . Jan–Mar 2022

Monitored live Washington city government networks in Kibana and escalated previously unknown vulnerabilities to senior analysts.

## Outside the day job

- **CCSV, Sep 2022–Apr 2026.** Part-time tech and children's ministry role. I was the only admin for the UniFi network, Google Workspace, the website, and DNS, with no one above me to escalate to.
- **Medical Lake High School, 2021–2025.** Volunteer cross country and track coach, six days a week, year-round. Grew the boys' program from 12 to 30 athletes and coached a state cross country champion.

## Lab

A three-node Proxmox VE cluster on Lenovo ThinkCentres, mostly running EVE-NG for Cisco, Fortinet, and Juniper topologies. Details on the [lab page](/lab/). Before that I built a two-host VMware vSphere cluster with vMotion and HA on a Dell R630 and HP DL380, and configured a Cisco ASA 5516-X (NAT, ACLs, site-to-site IKEv2 VPN) and a 3750G stack from a clean start.

## Education and certifications

AAS in Information Technology, Spokane Falls Community College, 2022.

CCNA (200-301) . CompTIA Security+ . CompTIA A+ . MS-900 . SC-900. What's next is on the [cert roadmap](/cert-roadmap/).

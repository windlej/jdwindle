---
title: "Wi-Fi Calling Is a Site-to-Site VPN in Your Pocket"
date: 2026-11-30
draft: true
description: "A ticket to make Wi-Fi calling work in a default-deny network turned into a lesson in ePDG, IKEv2, and the IPsec tunnel hiding behind the toggle."
tags: ["networking", "wifi-calling", "ipsec", "firewall", "vowifi"]
---

> **Scaffold.** Section skeleton and working notes. Fill the `FILL` blocks, cut anything that didn't happen, then flip `draft: false` after the publish gate in `CONTENT_GUIDE.md`.

A ticket came in that read, more or less, "Wi-Fi calling doesn't work for this user." On the surface that sounds like a Wi-Fi problem. It isn't. The Wi-Fi was fine. The phone had an address, the internet worked, and every other app was happy. What didn't work was the chain of things the phone does automatically the moment someone flips the Wi-Fi Calling toggle: resolve the carrier's ePDG, build an IKEv2/IPsec tunnel to it, authenticate the SIM, register with the carrier's IMS core, and register an emergency address. None of that is visible on the phone, and in a network that denies by default, none of it happens.

That's the part people don't think about. Wi-Fi calling isn't a voice app riding on Wi-Fi like a normal client. It's a miniature site-to-site VPN from the handset to the carrier's core, and the carrier's core is the only place the call exists. Your firewall sees an encrypted tunnel to somebody else's network and, if it's doing its job in an implicit-deny environment, blocks it.

This is the write-up of how I figured that out, what the phone was actually doing, and the smallest policy change that made it work.

<!-- FILL: One or two lines on the actual ticket. What was asked, who asked, what the user reported. No names, no customer identifiers. -->

## The ask

<!-- FILL: The ticket in plain language. Keep it short. Example shape: "User needs Wi-Fi calling on the corporate SSID. It works on cellular and on their home network, but not here. Network is default-deny egress. Everything else on the phone works." -->

The useful framing was not "turn on Wi-Fi calling." It was "prove what Wi-Fi calling needs, then allow only that." In a default-deny network, the feature is already enabled. The network is the thing saying no.

I also had to separate two things that get called the same name:

- **Carrier Wi-Fi calling (VoWiFi).** The handset builds an IPsec tunnel to the carrier's ePDG and registers with the carrier's IMS core. The call is a carrier call. This is what the ticket was about.
- **A VoIP app or softphone on Wi-Fi.** SIP/RTP (or WebRTC) to a PBX, SBC, or cloud voice provider. Different traffic, different firewall rules, different troubleshooting.

If someone says "Wi-Fi calling is broken" and you start looking for SIP, you're in the wrong architecture. In the carrier case, SIP is inside the tunnel. You will never see it on the wire.

## What the phone is actually doing

The toggle makes it look like one feature. Behind it is a stack:

```text
 handset                         default-deny edge              carrier
+-----------+   DNS query    +----------------------+      +-------------+
| Wi-Fi     |--------------->|  firewall / egress   |----->| ePDG        |
| calling   |   UDP 500      |  policy (implicit    |      |   |         |
| stack     |   UDP 4500     |  deny at the bottom) |      |   S2b       |
|           |   ESP (proto 50)|                     |      |   |         |
+-----------+                +----------------------+      |  PGW / IMS  |
                                                            +-------------+
```

Step by step, roughly:

1. **Find the gateway.** The phone resolves the carrier's ePDG FQDN. 3GPP defines the public format as `epdg.epc.mnc<MNC>.mcc<MCC>.pub.3gppnetwork.org`. Some carriers use their own names, but the shape is the same: a DNS lookup most people never see.
2. **Start IKEv2.** `IKE_SA_INIT` goes to the ePDG on UDP 500: crypto proposals, Diffie-Hellman, no authentication yet.
3. **Authenticate.** `IKE_AUTH` finishes the tunnel. The phone validates the carrier's ePDG certificate. The carrier authenticates the subscriber with EAP-AKA using the SIM, which is why a phone without the right SIM can't just connect to any ePDG.
4. **Detect NAT and move.** Almost every enterprise edge NATs. Once NAT is detected, IKE and ESP move to UDP 4500 (NAT-T), because ESP itself has no ports to translate. If 500 works and 4500 doesn't, the tunnel gets far enough to look alive and then dies.
5. **Carry the traffic.** Voice and signalling ride inside ESP, encapsulated in UDP 4500. The ePDG hands the session to the carrier's packet core over S2b, and the IMS core handles registration and the call.
6. **Register the emergency address.** The carrier stores the E911 location associated with the phone. That's a carrier-side provisioning step, not a firewall flow, and it's easy to forget until someone needs it.

The phone also talks HTTPS to carrier entitlement/activation services when the toggle is first enabled or after a carrier settings update. If that path is broken, the toggle can sit on "Activating" forever even though the IPsec path would work.

<!-- FILL: What the phone actually showed. "Wi-Fi Calling" on but calls fail? Stuck activating? Works for 30 seconds then drops? One-way audio? The symptom is the clue. -->

## Why implicit deny eats it

"Implicit deny" means the last rule is deny, and in a mature environment there is no "allow internet" rule to hide behind. Every flow is either explicitly permitted or dropped and logged. That's the correct design. It also means a consumer feature that assumes open internet has to be justified like any other application.

The flows that matter:

| Flow | Protocol / port | What it does | If it's blocked |
|---|---|---|---|
| DNS | UDP/TCP 53 (or 853) | Resolves the ePDG FQDN | Phone never finds the gateway; toggle may look enabled but nothing starts |
| IKE | UDP 500 | `IKE_SA_INIT`, then `IKE_AUTH` | No tunnel, no registration, no calls |
| NAT-T | UDP 4500 | Encapsulates ESP when NAT is in the path | Tunnel starts, then stalls or drops; calls fail after setup |
| ESP | IP protocol 50 | Encrypted voice and signalling | Only works if there's no NAT; in a NATed enterprise, usually broken |
| HTTPS | TCP 443 | Carrier entitlement, activation, carrier settings | Toggle stuck on "Activating," or feature disappears after an update |
| ICMP | Type 3, code 4 | Path MTU discovery | Call connects, then one-way audio or dead air on larger packets |

Two things about that table are easy to miss.

**First, there is no SIP row.** SIP and RTP are inside the tunnel. If you're staring at a capture looking for 5060, you're looking at the wrong layer. The only visible signature is the tunnel to the ePDG.

**Second, ESP is not a port.** It's IP protocol 50. A lot of policy models are built around TCP/UDP ports, and ESP doesn't fit. Then NAT makes it worse: ESP can't be port-translated, so the phone and the firewall have to agree on NAT-T. If the edge blocks 4500 while allowing 500, you get the most annoying failure mode in the whole post: a tunnel that negotiates and then can't carry anything.

Other ways a default-deny environment breaks this without ever mentioning Wi-Fi calling:

- **DNS filtering.** The resolver is allowed, but the ePDG domain is sinkholed or blocked by category. The phone gets no answer, and the firewall never sees a packet to deny.
- **TLS inspection.** The IPsec tunnel can't be inspected, but the HTTPS activation path can. If the carrier's entitlement service is pinned or the certificate chain doesn't survive inspection, activation fails.
- **App-ID / IPS.** Some platforms classify IKE and ESP as VPN or evasion and block them by default, even when the port is allowed. The rule says permit; a later profile says reset.
- **ALGs.** An IPsec or SIP ALG that tries to "help" with NAT-T can rewrite the wrong thing. Turning the ALG off is often part of the fix.
- **Idle timeouts.** UDP 4500 state that expires in 30 seconds while the phone keeps the tunnel alive on a longer interval produces calls that work, then don't, then work again.
- **IPv6-only Wi-Fi.** If the network is IPv6-only with NAT64/DNS64 and the ePDG is IPv4-only (or the phone won't synthesize), the lookup succeeds and the connection doesn't. This one looks like a DNS problem and isn't.

<!-- FILL: Which of these were actually in play? Cut the rest or keep them as a general checklist. Do not leave a list of maybes presented as what happened. -->

## How I learned it

I didn't start from the standard. I started from the phone and worked backward.

1. **Confirm the feature and the device.** Is Wi-Fi calling enabled by the carrier and allowed by MDM? A managed device can have the toggle greyed out by profile, and no firewall rule fixes that. Then test on a known-open network, like a phone hotspot. If it works there, the device and carrier are fine and the problem is the network policy.
2. **Make it fail on purpose.** With the phone on the restricted SSID, watch the firewall's deny log while toggling Wi-Fi Calling and placing a call. Implicit deny is useful here: the log usually gives you the exact five-tuple that got dropped. That's your first real evidence.
3. **Watch DNS before you watch IPsec.** If the ePDG name never resolves, there's no tunnel to capture. Check the resolver logs, then `dig` the ePDG FQDN from a host on the same VLAN. A sinkholed answer is a policy problem, not a routing problem.
4. **Capture the tunnel.** On the edge, filter `udp port 500 or udp port 4500 or ip proto 50`. You should see `IKE_SA_INIT` go out and either a response or silence. Silence plus a deny log is a policy drop. A response followed by retransmits is usually NAT-T or ALG. A completed tunnel with no audio is usually MTU or a state timeout.
5. **Read the architecture, not the whole spec.** The three documents that made it click for me: 3GPP TS 23.402 (ePDG and S2b), 3GPP TS 24.302 (how the device attaches over non-3GPP access), and GSMA IR.51 (IMS over Wi-Fi). You don't need to memorize them. You need the diagram that shows the tunnel terminating at the carrier, not at your edge.
6. **Build the smallest rule that works, then test the failure modes.** Allow DNS to the ePDG name, UDP 500 and 4500 to the ePDG, and ESP if your platform needs it. Then test more than "the call connected."

<!-- FILL: What the capture or deny log actually showed. The first dropped flow, the retransmit pattern, the moment it clicked. This is the best paragraph in the post if you get it specific. -->

## The fix

The rule itself is boring. The work is scoping it so you're not just opening a hole for every VPN on the internet.

Shape, not a real config:

```text
# pseudo-policy — map to your platform
allow  <wifi-vlan> -> <carrier-epdg-fqdn>  udp 500,4500
allow  <wifi-vlan> -> <carrier-epdg-fqdn>  esp
allow  <wifi-vlan> -> <resolver>           dns for *.pub.3gppnetwork.org
allow  icmp type 3 code 4                  # path MTU, both directions
```

What mattered in practice:

- **Scope by destination, not by service.** "Allow IPsec from the Wi-Fi VLAN to anywhere" is a much bigger policy change than "allow these flows to the carrier's ePDG." Use an FQDN object if the platform supports it. If it doesn't, resolve the ePDG, pin the addresses, and put a reminder on the calendar to re-check, because carrier endpoints move.
- **Allow both 500 and 4500, and know which one is actually carrying the call.** The capture tells you. Don't assume.
- **Don't forget the return path.** Stateful firewalls handle the return for UDP, but ESP and asymmetric paths are less forgiving. Verify with a capture on both sides if the platform is doing anything unusual.
- **Leave the ALGs off.** If there's an IPsec or SIP ALG in the path, disable it for this flow and test again. The phone already knows how to do NAT-T.
- **Check the idle timer.** The UDP 4500 session has to outlive the phone's keepalive. If calls die after a quiet period, this is the first thing to check.
- **Exempt the activation path from inspection if you have to.** Only if the capture proves it, and only for the carrier's domains. Don't turn off TLS inspection broadly to make a toggle stop spinning.

<!-- FILL: The actual winning change. Sanitized rule, policy name, or change record reference. What you allowed, what you deliberately didn't. -->

## What bit me

<!-- FILL: Replace with the real ones. Keep the universal ones only if they actually happened. -->

- The phone showed "Wi-Fi Calling" as enabled the whole time. The toggle state is not a tunnel state.
- The first deny was DNS, not IPsec. I was capturing the wrong thing for longer than I'd like to admit.
- UDP 500 was allowed; UDP 4500 was not. The tunnel negotiated and then had nowhere to go.
- One-way audio showed up after the call connected, which pointed at MTU and blocked ICMP, not at the voice path.
- An ALG was rewriting the NAT-T flow. Turning it off fixed a problem the port rules couldn't.
- The ePDG address changed after a carrier update, and the pinned rule went stale. FQDN objects exist for a reason.

## Tradeoffs

The honest version: you are allowing an encrypted tunnel from a user device to a third party, and your firewall can't see inside it. That's the point of Wi-Fi calling, and it's also the policy question. A few ways to keep it defensible:

- **Scope it to the carrier and the Wi-Fi VLAN.** Not "VPN anywhere," not "all users," not "all networks."
- **Log it.** The tunnel is opaque, but the destination, the volume, and the duration aren't. Keep the logs.
- **Separate the trust zone.** If the corporate SSID has stricter egress than guest, Wi-Fi calling may belong on guest, or on a voice-specific SSID. That's a design decision, not a workaround.
- **Decide the policy before the ticket.** If the organization forbids encrypted tunnels that bypass inspection, Wi-Fi calling is a policy exception, not a firewall bug. Get that in writing before you open the rule.
- **Don't confuse "works" with "supported."** A carrier can change its ePDG, its ports, or its activation flow. A pinned rule with no owner is a future outage.

## Result

<!-- FILL: What actually worked. Calls tested, audio both directions, idle, handover, reboot, E911 registration. Keep it concrete and short. -->

The test matrix I used, and would use again:

- Toggle on, confirm the carrier / Wi-Fi indicator, place an outbound call to a landline and a mobile.
- Receive an inbound call.
- Confirm audio in both directions, not just "it rang."
- Leave it idle for longer than the firewall's UDP timeout, then call again.
- Walk out of Wi-Fi range mid-call and confirm the handover.
- Airplane mode on, Wi-Fi on, call again. That proves it's VoWiFi and not cellular fallback.
- Reboot the phone and repeat once.
- Confirm the E911 address is registered. Don't test it with an actual emergency call.

## What I'd do differently

<!-- FILL: The real lesson. Maybe: start with the architecture diagram, not the firewall log. Or: ask for the carrier and phone model in the ticket. Or: check MDM first. -->

The bigger lesson is the one I keep relearning: "it's just Wi-Fi" is almost never true. The phone is running a stack of protocols, doing its own PKI and SIM authentication, and building a tunnel to a network I don't own. The feature is automated on the handset and invisible to the user. The network policy is the part that has to be deliberate.

Once I stopped thinking of it as a voice feature and started thinking of it as an IPsec tunnel with a phone number attached, the ticket got a lot less mysterious.

## Recap

- **Problem:** A user needed carrier Wi-Fi calling to work on a default-deny network where every flow is denied unless explicitly allowed.
- **What it actually is:** An IKEv2/IPsec tunnel from the handset to the carrier's ePDG, then S2b into the carrier's packet core and IMS. SIP never appears on the enterprise wire.
- **Why it broke:** The implicit deny dropped the ePDG lookup and/or the tunnel flows; UDP 500, UDP 4500, ESP, DNS, and PMTUD all had to line up.
- **Build:** Learned the architecture from 3GPP TS 23.402 / 24.302 and GSMA IR.51, reproduced the failure, captured the tunnel, and scoped the minimum allow.
- **Tradeoffs:** An encrypted tunnel to a third party that the firewall can't inspect; scope it to the carrier and the Wi-Fi VLAN, log it, and get the policy decision documented.
- **Results:** Calls work in both directions, survive idle and handover, and the rule is narrow enough to defend.
- **Reproduce:** Any default-deny network, a carrier that supports VoWiFi, and a phone you can toggle; capture on the edge and work backward from the deny log.
- **Takeaway:** Wi-Fi calling is a site-to-site VPN in your pocket. Treat it like one.

<!--
Before publishing, per CONTENT_GUIDE.md:
- No customer/employer names, no carrier account numbers, no IMSI/IMEI, no phone numbers.
- No real public IPs, ePDG addresses, SSID names, or internal VLAN IDs. Use placeholders.
- Confirm the technical claims against the actual capture; cut any gotcha that didn't happen.
- Run the secrets scan and the 60-second test.
-->

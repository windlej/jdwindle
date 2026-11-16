---
title: "When Duct Tape Frays: Reading the FAA Ground Stop as a Network Engineer"
date: 2026-11-15
draft: false
description: "A four-hour nationwide ground stop traced to one router during a routine copper-to-fiber cutover. What we know, what I'm guessing at the protocol level, and the lessons I'm taking into my own change windows."
tags: ["networking", "incident", "legacy-infrastructure", "change-management", "faa"]
---

## Why I'm writing this

I don't work in aviation. I work on campus and branch networks, and I've spent the last year automating the boring parts of them. But Friday's FAA ground stop landed on my desk anyway, because every network engineer I know read the same headline and had the same thought: *that's a network problem, and it almost certainly started as a change.*

The short version: on Friday, November 13, 2026, the FAA halted departures nationwide for more than four hours. The trigger was a router problem during routine work at a remote FAA site. By the time the stop was issued, 17 of the agency's 22 en-route centers had detected instability, plus some TRACONs. About 3,500 aircraft were already in the air; they all landed safely. Roughly 12,462 flights were canceled that day, not all of them because of the stop.

What makes it interesting to me is not the headline. It's the shape of it: a single site's maintenance work propagated across most of the national airspace system's telecom backbone, and the system's own safeguards were the thing that *failed to contain it*. That's a network design and change-management story, and it's the kind of story I'd rather learn from someone else's outage than my own.

One caveat up front: the root cause is still under investigation. FAA, L3Harris, and law enforcement are examining the routers in a lab. Everything below that touches *how* the flood happened is my speculation, clearly labeled. The facts are facts; the protocol guesses are guesses.

## What happened (the facts)

A timeline, as reported by the FAA and Transportation Secretary Sean Duffy:

- **~3:30 p.m. ET, Nov 13:** instability begins in the FAA's legacy telecommunications systems. Data starts flooding the FAA Telecommunications Infrastructure (FTI) network at roughly 1,000 connection attempts every 4 to 5 seconds.
- L3Harris (the FAA's network service provider, which owns and operates FTI) had been performing work at a remote radio communications site in **El Dorado, Arkansas**, including deploying a new router as part of the ongoing copper-to-fiber conversion. A second site, a radar site in **Amarillo, Texas**, also showed the same behavior.
- The flood overwhelmed routers at one center and then spread to backup routers at other locations. It disrupted communications with aircraft and some radar feeds, but it was not a total loss of radio or radar — some frequencies and feeds stayed up, so controllers kept talking to and tracking aircraft already airborne.
- The FAA issued a nationwide ground stop out of an abundance of caution, to relieve pressure on the system while officials found the source.
- **~8:15 p.m. ET:** L3Harris blocked the two affected locations and disabled the "broadcasting function" on the new routers (and on roughly 60 similar routers system-wide). The network stabilized and the stop was lifted.

Supporting context:

- FTI is the private communications backbone for the National Airspace System. L3Harris has been the long-time provider.
- The copper-to-fiber conversion is routine modernization of aging analog (TDM) lines that are being discontinued for obsolescence. More than 3,500 of the 5,170 slated lines have been replaced — over 70%.
- The affected systems were the **legacy** equipment. Newer IP switches and routers did not fail in the same way.
- Critical flights (life-safety, law enforcement, military) continued throughout. Controllers and pilots followed established procedures.
- Multiple consistent reports indicate the new equipment involved **Juniper Networks routers** (HPE owns Juniper). HPE has stated the devices "did not fail" and appeared to work as designed. Officials have pointed to a broadcasting/feature setting that sent data more broadly than needed across the network, which the aging FTI infrastructure could not handle.
- FAA Administrator Bryan Bedford: "zero evidence of anything nefarious, and zero evidence of anything AI-related." The FAA has said it will reevaluate its practice of doing maintenance at remote sites during daytime hours.
- Transportation Secretary Duffy cited the outage in his push to Congress to fund upgrades; the administration has requested $30 billion (he floated $50 billion on Friday).

## The number that matters: 17 of 22

Seventeen of twenty-two en-route centers. That's not "one site had a problem." That's "one site's problem became everyone's problem."

Aviation expert Jeff Guzzetti called it "inconceivable" that work at one site could affect so many facilities, and said it "should not have happened" — that there should have been safeguards. He's right, and the safeguards question is the whole post for me.

Think about what had to be true for that propagation to be possible:

- The new router's traffic had a path to every other center. There was no containment boundary — no VRF, no firewall, no rate limit, no storm control — between a remote radio site in Arkansas and the national backbone.
- The legacy FTI network could not absorb even a modest flood. ~1,000 attempts every 4–5 seconds is roughly 200–250 attempts per second. On a modern network that's a rounding error. On aging TDM-era infrastructure with small control planes and no QoS, it's enough to make radar feeds and voice circuits stutter.
- Backup routers failed the same way as primaries. That's the part that worries me most. Redundancy that shares a failure mode isn't redundancy; it's a wider blast radius with a spare name on it.

GAO official Kevin Walsh, who has warned Congress about aging air traffic control systems for two years, put it better than I could: "We're seeing the duct tape starting to fray. This is like layer on layer on layer on layer of duct tape." The system works because of the people operating it, not because of the engineering. That's a compliment to the controllers and a problem statement for everyone else.

## What we don't know

Worth being honest about the gaps, because the investigation is live:

- The exact root cause (configuration/installation error vs. equipment behavior in this environment) is unresolved.
- The routers are being examined at an L3Harris lab, with FAA and law-enforcement involvement.
- Whether it was one of the two sites or an interaction between them.
- Whether the "broadcasting function" was a default Junos feature, a misconfiguration, or an installation error.
- Whether daytime maintenance played a role, though the FAA has said it will reevaluate that practice.

Anyone who tells you they know the root cause today is selling something. Including, possibly, me in the next section.

## The clue: "broadcasting function"

Here's the detail I keep coming back to. When they stabilized the network, they didn't reboot everything or fail over to a backup. They **disabled the "broadcasting function" on the new routers** — and on about 60 similar routers across the system.

That choice tells you a lot about what they thought was happening:

1. They identified a **common element** across the new fleet (a feature/setting) and turned it off as a containment measure. Classic incident response: find the shared thing, disable it, verify stabilization.
2. The word "broadcasting" is doing a lot of work. It implies the flood was not unicast TCP to a single peer. It was traffic sent out broadly — to many destinations, possibly to a broadcast or multicast address, or to a list of peers derived from a discovery/announcement mechanism.
3. It was something the **new** routers did and the **old** gear didn't. The legacy equipment survived; the new IP gear is what misbehaved. So this isn't purely a capacity story. It's a behavioral difference between new and old equipment in an old environment.

HPE's statement that the devices "did not fail" and "appeared to work as designed" fits this reading: the router did exactly what it was configured/programmed to do. The problem is that what it was designed to do was wrong for the environment it landed in. That's a much more interesting and common failure mode than a broken box.

## Speculation: what could the protocol-level failure have been?

Everything below is labeled speculation. I'm reasoning from the reported symptoms, not from evidence I don't have. The goal is to think through plausible mechanisms, because that's the exercise that actually teaches me something.

**Candidate 1 — An ARP storm / gratuitous ARP flood (my leading guess)**

ARP is the most "broadcasting" protocol in the stack, and it's the one that bites hardest in flat or poorly segmented networks. A few ways this could have happened:

- The new router, on link-up during the copper-to-fiber cutover, began emitting **gratuitous ARP** (GARP) announcements — possibly for a VIP, a default gateway, or a whole subnet it thought it owned. Juniper in particular sends GARP on interface up and on certain config changes. If the link flapped or the config was re-pushed, that's a GARP every few seconds, times every prefix.
- **Proxy ARP** enabled on the new router, answering ARP requests for addresses it shouldn't, drawing traffic toward a device that then had to handle it.
- A misconfigured subnet mask or secondary address causing the router to ARP for an enormous range (a /8 where a /24 was intended), generating thousands of ARP requests.

Why I lean this way: "broadcasting function" maps almost perfectly onto ARP. ARP floods are broadcast by nature. They propagate across L2 domains and bridged segments. Legacy TDM-over-IP and flat FTI segments would carry them everywhere. And ~1,000 attempts per 4–5 seconds is a very ARP-shaped rate — not a high-speed flood, just a steady drumbeat of "who has X?" that legacy gear can't ignore because ARP is control plane.

The containment (disable ARP broadcasting/GARP on the new routers) also fits: you can turn off gratuitous ARP and proxy ARP on Junos without rebooting, and the storm stops.

**Candidate 2 — A routing protocol hello/LSA flood (OSPF, BGP, EIGRP)**

Routing protocols chatter constantly, and a misconfigured new router can make them chatter a lot more:

- **OSPF:** a router with a huge number of redistributed routes, or one flapping an adjacency, can flood LSAs. If the new router was placed in the wrong area, or advertised a summary it shouldn't, you get LSA floods and SPF recalculations across the domain. "Communication attempts" between routers is also how BGP/OSPF TCP sessions look from the outside.
- **BGP:** if peer IPs were wrong or a session was configured to a broadcast/multicast group, you could get repeated TCP SYN attempts — ~200/s of connection setup traffic toward peers that never complete. That's a very "1,000 attempts every 4–5 seconds" shape.
- **EIGRP:** stuck-in-active (SIA) queries flood outward when a route is lost; a flapping link during cutover is a perfect trigger.

Why it's plausible but I rank it second: routing protocol floods are usually unicast between peers (or multicast to 224.0.0.x), and the official language emphasized "broadcasting," which leans L2 broadcast rather than L3 multicast. Also, routing protocol issues tend to be contained by area design — unless FTI is one big area, which, given the "duct tape" description, is not impossible.

**Candidate 3 — A spanning tree / L2 loop introduced during cutover**

If the copper-to-fiber work briefly put both the old path and the new path in service at once, you could create a loop. STP would detect it and block a port, but during reconvergence you get a broadcast storm — every broadcast frame circulating forever. That's the textbook version of "one site's change took down the network."

Why I rank it third: STP storms are usually *fast* and *total* — links saturate, not 200 pps. And the fix was disabling a feature on routers, not unblocking a port or fixing a topology. Still, a partial loop on a bridged legacy segment could produce exactly this profile.

**Candidate 4 — A link-flap cascade triggering control-plane churn**

Copper out, fiber in. If the old copper didn't go cleanly down — or came back up briefly — you get link flaps. Every flap makes the router re-announce, re-ARP, and re-establish routing adjacencies. Multiplied across 60 similar routers all doing the same maintenance, you get a synchronized control-plane storm. This one doesn't need any single bug; it just needs correlated change work across many sites with no jitter or staggering.

Why it matters: this is the most "process" candidate and the least "bug" candidate. It's also the one most consistent with "maintenance historically done during daytime hours with low perceived risk" — if 60 sites are all cutting over in the same window, correlation alone can create the flood.

**Candidate 5 — A management-plane flood (SNMP, syslog, NTP, DNS)**

Less likely, but worth ruling out. If the new router was configured to send SNMP traps or syslog to a collector that didn't exist, or NTP to a server that blackholed, you'd get retries. But those are usually unicast and bounded, and "broadcasting function" doesn't describe them well. I'm including this mostly to say I don't think it's this.

**What I lean toward**

My money is on a combination: **Candidate 1 (ARP/GARP behavior on the new routers) amplified by Candidate 4 (correlated cutover work creating link flaps), running over a legacy network with no containment (no storm control, no CoPP, no segmentation).** The new router did something broadcast-heavy that the old gear never did; the cutover made it flap; the flat legacy backbone carried it everywhere; and nothing along the path said "stop."

I could be completely wrong. The investigation may come back with "misconfigured OSPF area" or "a default-on Junos feature we've never heard of." But the reasoning exercise is the point: when you read an outage, the skill is generating hypotheses that are testable against the reported symptoms, and being willing to be wrong.

## Why the legacy network couldn't absorb it

The flood was the trigger. The fragility was pre-existing. A few things had to be true for ~200 pps to matter:

- **Flat or bridged domains.** Broadcasts only travel as far as the L2 domain lets them. If FTI segments are large and flat — common in legacy telecom, where everything was designed for voice circuits, not IP — a single broadcast source reaches everyone.
- **No storm control.** Modern switches can be told "if broadcast exceeds X% of interface bandwidth, shut the port." If that's not configured, a storm just keeps going.
- **No control-plane policing (CoPP).** Routers need to protect their own CPU from floods of ARP, routing hellos, and management traffic. Without CoPP, the control plane takes the hit, and the data plane (or the radio/radar feeds) suffers.
- **No QoS / traffic separation.** Voice, radar, and control traffic sharing a pipe with no prioritization means a flood starves the things that actually matter.
- **Daytime maintenance windows.** Doing this work during business hours, when traffic is highest and everyone is watching, maximizes impact. The FAA has said it will reevaluate this.
- **Correlated change work.** 60+ routers in the same conversion program, presumably on similar schedules, with no staggering or canary.

None of these are aviation problems. They're the same problems every network with legacy gear has. The FAA just has the most expensive version of them.

## What I'd take into my own change windows

I'm not going to pretend my campus network is the FAA's. But the lessons transfer, and I'm writing them down so I actually apply them:

1. **Containment before change.** Before I touch anything, I want to know: if this goes wrong, what's the blast radius? Is there a VRF, a VLAN, a firewall, a rate limit between this device and everything else? If the answer is "no, it's all one flat network," that's the project, not the change.
2. **Storm control and CoPP are not optional.** They're the seatbelts. `storm-control broadcast level` on access ports, CoPP on routers, and I should actually verify they're doing something, not just present in config.
3. **Canary, then stagger.** Never change 60 devices in the same window. Change one. Watch it for a day. Then a handful. Then the rest, spread out. The copper-to-fiber program is at 70% — the remaining 30% is exactly where I'd slow down and add soak time, not speed up.
4. **Rollback is a plan, not a hope.** "We can just revert the config" is not a plan if reverting requires a maintenance window you don't have. Rollback needs to be tested, timed, and documented before the change, not improvised at 4 p.m.
5. **Maintenance windows are a safety control, not a scheduling preference.** Daytime work on critical infra because "perceived risk is low" is how you find out the perceived risk was wrong. Nights and weekends exist for a reason, and so do change freezes.
6. **Test in a lab that resembles prod.** If the new router's "broadcasting function" had been exercised in a lab with legacy-style flat segments and old TDM gear, the behavior might have shown up before it reached Arkansas. Lab fidelity is the cheapest insurance there is.
7. **Assume "works as designed" is the dangerous case.** HPE's statement is technically a defense and practically a warning. Equipment that does exactly what it was told is harder to catch than equipment that's broken, because broken is loud and "working as designed" is silent until it isn't.

## A small preventive sketch

Not a config I'd push anywhere near production, but the shape of what I mean. Cisco-flavored, because that's what I speak:

```ios
! Storm control on access/edge ports: drop broadcast above 1% of bandwidth
interface range GigabitEthernet1/0/1-48
 storm-control broadcast level 1.00
 storm-control action shutdown

! Protect the control plane from floods
control-plane
 service-policy input COPP-POLICY

! ARP inspection where the platform supports it
ip arp inspection vlan 10,20,30
```

And the habit that matters more than any of those lines: a pre-change checklist that asks "what does this device do that the old one didn't, and what in the path can't handle that?" If I can't answer that in two sentences, I'm not ready to make the change.

## The bigger point

There's a temptation to read this story as "the government can't run networks." I don't think that's the lesson, and I don't think it's fair. The lesson is that **modernization is itself a risk event.** You don't get to replace 5,170 copper lines with fiber without touching the network 5,170 times, and each touch is a chance for a behavioral difference between old and new gear to meet an environment that was never designed for the new gear's defaults.

The FAA is doing the right thing by converting. The copper is genuinely end-of-life. The TDM lines are being discontinued. The work has to happen. The failure was in the blast radius, the change cadence, and the absence of containment — not in the decision to modernize.

That distinction matters to me professionally. I'm going to be the person proposing modernization projects for the rest of my career. "Replace the old thing" is easy to sell. "Replace the old thing without taking down the network it supports" is the actual job. Walsh's duct tape metaphor cuts both ways: you can't leave the tape forever, but you also can't rip it all off at once and expect the thing underneath to hold.

I'll be watching the investigation results. If they publish a root cause, I'll come back and grade my guesses above. That's the deal I'm making with myself: speculate in public, then check your work when the facts arrive.

## Recap

- **Problem:** A routine copper-to-fiber cutover at one remote site flooded the FAA's legacy telecom backbone with ~1,000 connection attempts every 4–5 seconds, forcing a 4-hour nationwide ground stop. 17 of 22 en-route centers were affected.
- **Design (as reported):** FTI backbone owned/operated by L3Harris, legacy TDM copper being converted to fiber; new Juniper routers deployed at remote sites; "broadcasting function" disabled on ~60 routers as containment.
- **Tradeoffs:** Modernization is necessary (copper/TDM end-of-life) but each cutover is a risk event; speed of conversion vs. soak time and blast-radius control.
- **Results:** Network stabilized after blocking two sites and disabling the broadcasting function; all ~3,500 airborne aircraft landed safely; ~12,462 flights canceled that day (not all due to the stop). Root cause still under investigation; no evidence of cyberattack or AI involvement.
- **Speculation (mine):** Leading guess is ARP/GARP behavior on the new routers amplified by correlated cutover work, over a flat legacy backbone with no storm control, CoPP, or segmentation. Could be wrong; investigation will tell.
- **Reproduce:** N/A — this is an incident review, not a lab. The transferable part is the change-window checklist and the containment habits.
- **Takeaway:** The duct tape is fraying, and we do have to replace it. But the replacement has to be staged, contained, and reversible — because "works as designed" is the failure mode that's hardest to see coming.
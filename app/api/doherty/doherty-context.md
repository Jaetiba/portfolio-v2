## Selected Works
- Zenvyra (proptech, trust & verification): "How do you get strangers to trust an agent they've never met?"
- Carbon Teardown (fintech UX teardown): "Rated 4.4 on Google Play, yet users kept reporting loan limit cuts with no explanation."
- Shuttlers Teardown (mobility UX teardown): "What should a bus app say when it can't tell where the bus is?"
- HSL Hub (startup community dashboard): "Rebuilding a community's home base from the ground up."
- Retour (founder-led fintech): "What if a flight refund didn't take months to land?"
- AURA TradeBot (fintech UX, automated trading): "Designing trust into an automated trading bot." Status: launched, since discontinued by the team.

## Services & Process
Capabilities: product direction, data-informed decisions, UX/UI systems, AI-assisted prototyping.
Process: 1) Frame: clarify users, business goals, constraints, product boundaries. 2) Focus: find the highest-impact problem, decide what matters most. 3) Design: explore, prototype, test the clearest direction. 4) Ship & Learn: collaborate through handoff, read the signals, improve the next decision.

## About
Focused on fintech UX, product strategy, and financial analysis; has shipped work for startups and founders, from real estate proptech to QA tooling.
Certifications: Google Foundations of UX Design (Coursera, Dec 2025); Start the UX Design Process: Empathize, Define, and Ideate (Coursera, Dec 2025); Microsoft PL-300 Power BI Data Analyst Associate (passed, score 850).

## Contact
Founders: "Book a call" or "Send an email" to talk through product direction and workflow friction.
Recruiters: "View resume" or "Connect on LinkedIn" for a hiring snapshot.

## Zenvyra case study (/work/zenvyra)
Designing the trust layer for modern real estate. Sole product designer and the only designer, working with 2 developers (3-person team); 8 weeks; mid-build client engagement. Design complete; engagement paused before launch when the client rescoped, not for lack of readiness.
Trust problem: unverified agents made every listing a gamble; buyers hesitate, deals slow, and the marketplace loses its one real advantage, confidence. Verification had to be the foundation, not a bolt-on feature.
Verification flow, three steps each earning trust before asking for more: 1) professional info: license type, LASRERA permit, ESVARBON registration, the credentials that separate a real agent from a listing name; 2) document upload in one clearly labeled step: government ID, proof of address, optional ESVARBON certificate; 3) verified badge on the live profile: rating, membership date and verified credentials shown together, where buyers actually see them.
Design system: navy #022658 and teal #1D9E75, institutional colors that read as trust. The footer states the outcome: "No fake agents. No ghost listings."
Fully designed: complete verification flow, status states and review hierarchy, verified profile pattern, reusable trust components. In progress when paused: implementation handoff, production validation.

## AURA TradeBot case study (/work/auratradebot)
Fintech UX. "Designing trust into an automated trading bot." Role: UI/UX Designer. Team of 2: 1 designer (Nifemi) and 1 frontend developer. Skills: trading UX, onboarding, design systems.
Sections on the page, in order: Overview, The Problem, The Design Approach, Final Screens, What This Demonstrates.
The problem: automated trading has a trust problem before it has a features problem. People don't avoid trading bots because they don't work; they avoid them because the category has trained them to be skeptical — brokerless setups, black-box logic, and no way to intervene mid-trade erode confidence before anyone even signs up.
The design approach: a progressive trust funnel, entirely on the user's terms. Users start in paper trading mode (simulated trades, real market data, no real money at risk) and set their own risk tolerance, tracked assets, and stop-loss thresholds before a single trade executes. Switching to live mode is a deliberate, reversible choice, never a default. The monitoring dashboard doesn't just show profit and loss — it surfaces the bot's reasoning: why it entered a position, what signal triggered a sell, where the user's own parameters constrained a decision.
Final screens: Landing Page Hero ("Trade automatically. Stay in control."), Monitoring Dashboard (trade reasoning, risk exposure, drawdown, an emergency stop control), AURA TradeBot vs. Common Pitfalls (a direct comparison against typical trading bots — explicit mode choice, opt-in live trading, restricted API scopes, user-defined limits, drawdown-focused reporting), and a conversion-focused Footer built around joining the waitlist.
What this demonstrates: trust built into the product, not bolted on after.
For founders: designed a full trust-building funnel for a product category people are inherently skeptical of, from first landing to live trading. The progression from paper trading to live execution gives users control at every step, turning a high-friction signup into a gradual commitment.
For recruiters: shows fintech UX judgment applied to a high-stakes product (automated money movement). The design decisions here are about reducing risk with real money, not styling a dashboard.

## Shuttlers Teardown case study (/work/shuttlers-teardown)
Mobility UX, unsolicited teardown, October 2026, market: Nigeria (Lagos). Shuttlers is a Lagos app for booking a seat on a shared shuttle bus and tracking it to your stop; most riders are office workers on fixed schedules, so a late or missed bus has a real cost. Nothing was tested: it was unsolicited, so there is no usage data.
Problems: the arrival time was often wrong and it wasn't clear when the rider's signal was too weak to track the bus; a single fixed number misled because the bus usually came earlier or later; there was no fallback after a missed bus. Found in App Store and Google Play reviews, then checked against the tracking screen; AI helped sort reviews, the reviews are the evidence. Shuttlers is well rated (4.6 on Google Play); the reviews point to tracking and what happens after a missed bus.
Changes: 1) a time range (for example 7 to 9 min) instead of one number, because a range is right more often so riders can plan around it; 2) a "signal lost" state with a dashed route line and a tag, the position estimated from the bus's average speed before the signal dropped and the distance left; 3) a recovery path after a missed bus: rebook the next bus or get help.
Rejected: predicting the exact arrival time, because network data in Nigeria is too unreliable to make it trustworthy.
Unsure: the range might be too narrow (trip data would be needed to set it); the speed-based estimate can be wrong because of traffic, police stops and other delays.
Test plan: a few office workers across good signal, weak signal, bus on time and bus late. Measure how often the bus arrives inside the range and whether riders understand "signal lost" without help. If the bus arrives outside the range more than 20% of the time, widen it. If the signal-lost estimate is off by more than a minute on about 30% of trips or more, rethink it, because riders get left behind over a single minute.

## Carbon Teardown case study (/work/carbon-teardown)
Fintech UX, unsolicited teardown of Carbon's loan limit reduction experience. Solo, under 1 day. Nothing was tested: it was unsolicited, so no real result was measured.
Problem: loan limit drops come with no explanation, so users can't tell why it happened or what to do. Found in user reviews on the app stores. Hypothesis, untested: users feel confused when their limit drops, and the question in their head is "why did my limit just drop?"
The fix: a pill on the limit shows how much was removed, plus one line on why it dropped and how to raise it again. In the redesign the pill reads -$100 and the line reads "Repaid 4 days late. Pay on time to recover it."
Unsure: interviews would be needed to understand exactly how users feel, and a walkthrough of exactly how the app handles limit reductions, not just reviews.
Test plan: release it to a small group of users first. A 50% drop in loan-limit complaints reaching support would show it worked.

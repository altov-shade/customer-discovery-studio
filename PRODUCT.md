# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Senior marketing and growth executives, recruiters, and prospective consulting or fractional clients, weighted equally. They open the demo from Alto Dashboard, the GitHub profile, or a shared link, usually on desktop, and spend a few minutes judging whether the author can turn messy customer evidence into a sound research decision.

## Product Purpose
An interactive portfolio demo showing how a marketer moves from customer evidence to a research decision. Using Loomwork, a fictional B2B workflow tool, it asks: why do trial users drop off when asked to invite a teammate? Success means a visitor completes the three steps (review evidence, choose what to investigate, create a discovery brief) and leaves convinced the author reasons honestly about evidence strength, gaps, and bias.

## Positioning
It shows judgment, not just output: evidence is rated per segment, and contradictions and missing perspectives are shown explicitly. The interview plan is checked for whether it could disprove the hypothesis, and the brief states what findings would change the recommendation. Follow-up A/B evidence is kept separate from what was known during discovery.

## Operating Context
- Three-step workflow: Review the evidence → Choose what to investigate → Create a discovery brief.
- Visitors choose a segment (small teams, larger teams, or both), one of four hypotheses, and up to three interviewees from eight candidates. The app then generates a brief they can copy as plain text.
- A "Load example path" shortcut fills in larger teams, "Approval blocks invites", and P3, P4 and P5.
- It is linked from Alto Dashboard (Marketing & Growth) and the altov-shade GitHub profile, next to Growth Experiment Studio.

## Capabilities and Constraints
- Static site: plain HTML, CSS and JS with no build step, deployed with GitHub Pages at altov-shade.github.io/customer-discovery-studio.
- Business logic lives in js/data.js (simulated evidence, hypotheses, candidates) and js/analysis.js (evidence tiers, gaps, coverage checks, next research decision, brief text). Both must be preserved; node tests cover them.
- Desktop-first, but usable at phone width.
- Has its own visual identity, separate from Growth Experiment Studio (confirmed by the user, 2026-12-01).

## Brand Commitments
- Loomwork stays a fictional company. Every customer quote, ticket and number is clearly labelled simulated.
- Funnel numbers and the follow-up Explore-first A/B result are reused from Growth Experiment Studio. The larger-team A/B result must read as inconclusive and be labelled follow-up evidence.
- Voice: plain, precise, corporate, non-hyped.

## Evidence on Hand
Only simulated data in js/data.js. There are no real customers, testimonials, logos, or metrics; never present any as real.

## Product Principles
1. Honesty about evidence beats confident storytelling: show what is mixed and what is missing.
2. Every screen should end in a decision, not just a display.
3. A senior reader should grasp each step within seconds, with the detail one level down.
4. "Simulated" must never be ambiguous.

## Accessibility & Inclusion
Keyboard-operable controls with visible focus, WCAG AA contrast, and reduced-motion respected.

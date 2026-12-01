# Customer Discovery Studio

Interactive portfolio demo: **Review the evidence → Choose what to investigate → Create a discovery brief**, built around Loomwork, the fictional B2B workflow tool from Growth Experiment Studio. Question: *why are trial users dropping off when asked to invite a teammate?* **All customer quotes, tickets and numbers are simulated.** Funnel numbers and the follow-up Explore-first A/B result (small teams: activation rose; larger teams: inconclusive) are reused from Growth Experiment Studio, and are labelled as follow-up evidence.

## Run

```bash
python3 -m http.server 4392 --bind 127.0.0.1
# open http://localhost:4392
```

No build step. Any static file server works.

## Test

```bash
node --test tests/analysis.test.js
```

## Design

The interface uses a light "Hypothesis Board" design: hypotheses rank live by evidence strength and rerank when the segment changes. See `DESIGN.md` for the design system and `PRODUCT.md` for product context.

## Layout

- `js/data.js` simulated funnel, interviews, tickets, hypotheses, interview candidates
- `js/analysis.js` evidence tallies, coverage checks, research decision, brief text
- `js/app.js` UI state and views

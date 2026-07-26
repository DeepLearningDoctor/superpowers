---
name: disease-meta-framework
description: Research and return an evidence-backed JSON meta-profile of a disease, including identity, US epidemiology, natural-history timing, burden, diagnostic and treatment characteristics, US economic burden, outcomes, follow-up, public-health impact, and research landscape. Use when asked to compare diseases or summarize disease burden, diagnostic delay, costs, prognosis, or research gaps.
---

# Disease Meta Framework

Produce one JSON object conforming to [output-schema.json](references/output-schema.json). Use [example-output.json](references/example-output.json) only as a shape example.

## Workflow

1. Fix disease subtype, population, geography, time period, and perspective before collecting metrics. Default to the United States for epidemiology and costs, but never treat US figures as global figures.
2. Prefer current US registries and public-health agencies for incidence/prevalence; guidelines and systematic reviews for diagnosis/treatment; claims, payer, peer-reviewed cost-of-illness, or government reports for costs; and trial registries, regulators, and systematic reviews for the research landscape.
3. Record a direct source URL and context for each reported metric: denominator, calendar years, population, stage/line, price year, currency, and whether a cost is billed, allowed, paid, list price, or societal.
4. Populate all 11 sections in the `profile` object. Use a named scale only when it is operationalized; for diagnostic difficulty, explain whether the barrier is recognition, test performance, availability, or diagnostic delay.
5. Validate the JSON against the schema and return JSON without prose unless requested otherwise.

## Evidence and missing-data rules

- Never extrapolate a national rate, treatment duration, cost, cure rate, or diagnostic delay from a mismatched population without labeling it as an indirect estimate.
- Represent unavailable, inapplicable, or unsupported values as JSON `null`, then explain the absence in `evidence.data_gaps`.
- Use an `estimate` object for every quantitative result. Preserve range, units, denominator, time horizon, and context rather than rounding away uncertainty.
- Keep incidence (new cases over a period), prevalence (existing cases at a stated point/period), survival, mortality, cure, remission, recurrence, and relapse as separate concepts.
- Make natural-history intervals event-to-event and explicitly distinguish biological latency, incubation, symptom-to-contact delay, and contact-to-diagnosis delay.
- For US costs, record the price year and payer/perspective; do not combine episode, annual, and lifetime costs.
- Treat this as educational disease research, not individualized medical, insurance, or financial advice.

## Required profile sections

`identity`, `epidemiology`, `natural_history_timeline`, `disease_burden`, `diagnostic_characteristics`, `treatment_characteristics`, `economic_burden_us`, `outcomes`, `follow_up_characteristics`, `public_health_impact`, and `research_landscape` must all be present, even when their values are null or their item arrays are empty.


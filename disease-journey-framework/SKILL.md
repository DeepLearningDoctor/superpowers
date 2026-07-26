---
name: disease-journey-framework
description: Research and return an evidence-backed JSON disease journey covering risk factors, preclinical disease, clinical manifestations, current diagnostic criteria, management, cure/remission or disease-control criteria, and follow-up. Use when asked to map a disease's natural history, clinical pathway, guideline-based care, or structured disease profile.
---

# Disease Journey Framework

Produce one JSON object conforming to [output-schema.json](references/output-schema.json). Use [example-output.json](references/example-output.json) only as a shape example.

## Workflow

1. Normalize the disease name, subtype, population, care setting, and geography. State any necessary scope assumption in `scope`.
2. Research current, authoritative evidence. Prefer specialty-society guidelines, government agencies, regulatory labels, high-quality systematic reviews, and major registries. Verify diagnostic criteria and treatment recommendations at execution time.
3. Capture every material claim in `evidence.sources` with a direct URL, publisher, publication/update date, and source type. Attach relevant source IDs to each section or item.
4. Distinguish established facts from estimates, associations, and expert consensus. Preserve denominators, populations, time horizons, thresholds, and certainty.
5. Populate all seven stages: risk factors; preclinical disease; clinical manifestations; diagnosis; management; outcomes; and follow-up. Make guideline recommendations conditional when stage, subtype, pregnancy, age, comorbidity, or local availability changes them.
6. Validate the JSON against the schema before returning it. Return JSON without prose unless the user asks for a narrative as well.

## Evidence and missing-data rules

- Do not invent a value, guideline, test threshold, outcome definition, or follow-up schedule.
- Use JSON `null` when a field is not established, is not applicable, or cannot be supported for the requested scope. Add a concise entry to `evidence.data_gaps` explaining why.
- Use `evidence_note` when evidence is indirect, heterogeneous, setting-specific, or changing; do not convert uncertainty into false precision.
- Give time intervals as `{ "value", "unit", "range" }` and state the anchor events. Keep infectious incubation periods distinct from chronic-disease latency.
- Use current guideline criteria rather than a diagnostic test alone. Name guideline version/date and quote thresholds in structured fields, not paraphrase-only text.
- Treat this as educational clinical research, not individualized diagnosis or treatment advice.

## Stage-specific minimums

- **Risk factors:** non-modifiable, modifiable, environmental/occupational, medical, medication-related, infectious, and protective factors when applicable.
- **Preclinical disease:** pathogenesis, molecular/cellular and organ changes, early biomarkers, and transition to symptomatic disease.
- **Clinical manifestations:** symptoms, signs, organ involvement, severity/staging, complications, and untreated course.
- **Diagnosis:** latest guideline, criteria, work-up, differential diagnoses, staging/classification, test availability, and screening where relevant.
- **Management:** non-pharmacologic care, medicines, procedures/devices/surgery, rehabilitation, prevention, monitoring, and escalation. Include monitoring and major safety caveats; do not provide patient-specific dosing unless requested.
- **Outcomes:** define cure, remission, response, control, relapse, and progression only where meaningful for the disease.
- **Follow-up:** objectives, cadence by state, monitoring tests, toxicity checks, complications, relapse triggers, prevention, and patient-reported outcomes.


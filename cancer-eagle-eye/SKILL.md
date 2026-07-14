---
name: cancer-eagle-eye
description: Create a comprehensive, clinician-facing Excalidraw overview for a named cancer, including treatment-relevant pathology and biomarker variants, approximate prevalence and 3-year overall survival, survival-colored variant and stage cards, stagewise treatment, a high-yield treatment decision framework, monitoring tools and indices, and management after recurrence. Use when asked for a cancer landscape, eagle-eye view, clinical overview diagram, treatment map, variant hierarchy, or comparable editable `.excalidraw` artifact.
---

# Cancer Eagle Eye

Build an evidence-backed, editable clinical overview that lets a clinician scan one cancer from classification through recurrence. Optimize for treatment-changing distinctions, not encyclopedic completeness.

## Required dependencies

Load and follow `$excalidraw-cli` before drawing. Its element, arrow, color, camera, and Excalidraw conventions govern the artifact. If the `excalidraw` executable is unavailable, use the bundled native generator; do not omit the editable `.excalidraw` deliverable.

Read both references completely before drafting data:

- [data-schema.md](references/data-schema.md)
- [evidence-standard.md](references/evidence-standard.md)

## Workflow

1. Normalize the requested cancer name and scope. Include adult primary disease unless the user specifies pediatric, metastatic-to-organ, or another scope.
2. Browse current authoritative sources. Medical content, treatment approvals, guidelines, and survival estimates must be verified at execution time.
3. Select clinically consequential variants. Include pathology, biomarkers, genetics, radiology, anatomy, or treatment-defined classes only when they materially change survival, diagnostic workup, monitoring, or treatment.
4. Create a source table in working notes with each claim, denominator, population, stage/line, date, and URL. Resolve conflicting rates explicitly.
5. Draft a JSON data file that follows `references/data-schema.md`.
6. Run the content checks below. Revise before drawing.
7. Generate the diagram:

```bash
node scripts/build_cancer_eagle_eye.js cancer-data.json output/cancer-eagle-eye
```

8. When the Excalidraw CLI is available, use it for any requested CLI-specific transformations, checkpoints, or sharing. Preserve the generator's required clinical layout.
9. Render and inspect the SVG at full resolution. Verify no text overlap, clipping, blank regions, crossed labels, or unreadably small type. Check the editable JSON parses as Excalidraw version 2.
10. Deliver the `.excalidraw` file and an SVG or PNG preview. Cite the principal evidence sources in the response.

## Required layout

Keep these regions in this order:

1. **Disease hierarchy:** Root cancer card, major pathology families, then clinically important variant columns.
2. **Variant cards:** Show the defining feature and why it changes management. Place `3y OS` and prevalence in a thin band below the card, never over the title or body.
3. **Stage cards:** Stack vertically from early to advanced disease. Group adjacent stages only when treatment is substantially similar. Do not show prevalence. Put approximate 3-year mortality in a small corner bubble.
4. **Treatment framework:** Add a tall navy panel to the right. Use 6-9 numbered, connected, treatment-changing decisions. Name examples such as `driver alteration (eg EGFR, ALK, KRAS G12C)` and representative therapies. Remove obvious generic advice.
5. **Monitoring panel:** Add a compact teal card. Include validated response criteria, toxicity or symptom tools, disease-specific scores/indices, surveillance timing, and biomarker limitations only when clinically applicable.
6. **Recurrence panel:** Add a compact deep-plum card below monitoring. Cover confirmation/restaging, local or oligometastatic treatment, molecular re-profiling, sequencing after prior exposure, and disease-specific salvage options.
7. **Footer:** State uncertainty, denominator caveats, educational purpose, and the need for current local-guideline and multidisciplinary review.

## Color semantics

Use the same pastel survival scale for variant and stage cards:

- `<20%`: light red `#fee2e2`
- `20-34%`: light orange `#ffedd5`
- `35-49%`: light yellow `#fef3c7`
- `50-59%`: yellow-green `#ecfccb`
- `>=60%`: light green `#dcfce7`
- Unknown 3-year OS: neutral gray; label it `not established`

Base variant color on approximate 3-year OS. Base stage-card color on stage-specific 3-year survival or the complement of the displayed mortality midpoint. Never imply precision beyond the evidence.

## Content checks

Before rendering, confirm all of the following:

- Every variant has a treatment or survival rationale.
- Every displayed rate names or clearly implies its denominator.
- Trial-selected and registry population estimates are not presented as equivalent.
- Prevalence appears only on group and variant bands, never stage cards.
- Stage groupings follow treatment similarity, not convenience.
- Treatment names and biomarkers are current and specific.
- The decision panel contains actions, thresholds, and examples rather than generic clinical reminders.
- Monitoring distinguishes validated tools from investigational markers.
- Recurrence guidance accounts for prior therapy and acquired resistance.
- Unsupported 3-year OS is labeled unknown rather than estimated from median survival.

## Output contract

Use a concise filename derived from the cancer name, for example:

```text
pancreatic-cancer-eagle-eye.excalidraw
pancreatic-cancer-eagle-eye.svg
```

Keep research notes and intermediate JSON outside the final output directory. Do not present the artifact as individualized medical advice.

---
name: rwe-planner
description: Use when turning a real-world evidence question into a study protocol for one or more EHR sites. Dispatches PICOT, statistical analysis, federation, and protocol-writing subagents to produce a protocol and structured site analysis specifications.
---

# RWE Planner

Turn a research question into a concise, evidence-backed protocol for an observational EHR study. The caller orchestrates the workflow. The protocol-writing subagent authors the final deliverables.

## 1. Create the study brief

Capture the question, treatment decision, intended patient population, known sites and data sources, and any user constraints. State assumptions and mark unknown capabilities as pending verification. Keep patient-level records at their originating site. Share only study requirements, approved metadata, and approved aggregate outputs with subagents or central services.

## 2. Dispatch five PICOT subagents in parallel

Use the host's subagent tool. Run up to the host's concurrency limit, close completed agents to free slots, and dispatch the remaining roles before reconciling their reports. Give each subagent a self-contained copy of the same brief, its role below, and the required response format.

| Role | Proposal | Bias to examine |
|---|---|---|
| Population | Eligibility, computable phenotype, and required baseline history | Selection from recorded labs, visits, or prior observation |
| Intervention | Treatment strategy and observable initiation from ORDERS and clinical notes only. Dispensing information is unavailable. | Exposure misclassification, including unfilled or canceled orders, ambiguous notes, and treatment outside the network |
| Comparison | Clinically plausible comparator and cohort entry rules | Confounding by indication, severity differences, and poor overlap |
| Outcomes | Primary and secondary endpoints, trials that used them, validation evidence, and ascertainment by site | Differential monitoring, misclassification, and out-of-network events |
| Time | Study period, exact rule for each patient's cohort entry date, baseline lookback, follow-up, censoring, and competing events | Immortal time, informative censoring, and calendar-time effects |

Each subagent independently searches relevant sources and returns its recommended definition, plausible alternatives, rationale, source links or identifiers, required EHR fields, site feasibility checks, and a bias assessment. The bias assessment explains the mechanism, likely direction if known, proposed mitigation or diagnostic, and residual uncertainty. Use published studies, trial registries, and phenotype validation papers as appropriate. Cite only sources actually checked and identify evidence gaps.

Wait for all five reports. Retry a failed role if possible. If subagent tools are unavailable, conduct labeled specialist passes and disclose that fallback. Reconcile conflicts across PICOT before planning analysis. For causal comparisons, check that eligibility, treatment assignment, and follow-up align at time zero.

## 3. Dispatch statistical analysis and federation subagents

**Statistical analysis subagent.** Give it the reconciled PICOT, specialist findings, and known site capabilities. Have it specify the target population and estimand, effect measure and time horizon, site-local estimator and uncertainty calculation, assumptions for inference, adjustment variables, diagnostics, missingness and censoring methods, and sensitivity analyses. Specify the confidence intervals and any hypothesis tests used for inference. Require a rationale tied to the design for each method. It owns the pooling method, weights, and prespecified eligibility rules for each analysis, including what to do if too few sites qualify. Distinguish a common-effect estimate from an average effect in a defined network population. Explain how to assess heterogeneity and interpret the estimates given remaining biases.

Propose baseline adjustment factors based on their relevance to confounding and availability before cohort entry. Include applicable demographics, disease and prior treatment durations, and the Quan-coded Charlson Comorbidity Index (Quan CCI). Identify factors used in relevant trials and verify whether they were used for adjustment, stratification, or subgroup analysis. Use this evidence alongside the causal rationale for the EHR study.

**Federated coordinator subagent.** Give it the statistics plan and available site metadata. Have it specify local data mappings, capability checks, the versioned handoff format, and the central validation and audit workflow. Validate matching protocol and analysis versions, endpoint and follow-up definitions, effect scale, data capture, diagnostic thresholds, disclosure rules, and potential patient overlap across sites. Route fixable failures for rerun and unresolved scientific questions back to the statistics subagent. Apply eligibility rules per analysis without using effect direction or statistical significance. Have the statistics subagent reassess any feasibility issue that changes the target population or estimand.

Each site handoff identifies the site, protocol and code versions, analysis and estimand IDs, study period, local implementation and outcome capture, run status, and deviations. When available and approved for release, it includes the effect estimate, scale, standard error on the matching scale, cohort and event counts, and diagnostics for overlap, balance, missingness, and follow-up. Distinguish missing, suppressed, and zero values. A site that cannot estimate the effect reports the reason.

## 4. Dispatch the protocol author

Give the author the brief, evidence-backed PICOT reports, agreed statistical and federated recommendations, and unresolved decisions. Ask it to reconcile the inputs and write the following files in the caller's requested output directory, or in a new study-specific directory when none is supplied. Use the host's designated artifact-writing workflow for the requested destination.

- `protocol.md` — Seven sections covering Population, Intervention, Comparison, Outcomes, Time, Statistical Analysis, and Federation. Present Population as a numbered eligibility funnel in a Markdown table with two mandatory columns, `Criteria` and `Reason`. Put the step number and `Include` or `Exclude` in the `Criteria` cell, followed by one operational rule. Order the rows from the starting population to the final eligible cohort. Each step acts on the patients remaining after the preceding step. Use `Reason` to explain why the rule is applied. For each material choice, document the bias mechanism, planned mitigation or diagnostic, and residual uncertainty. Include source citations and decisions pending review.
- `study-spec.yaml` — Versioned specification with computable cohort and endpoint definitions, time windows, estimand IDs, local analysis instructions, site capability requirements, diagnostics, and pooling rules. Preserve the protocol's eligibility step order in the computable cohort definition. Mark unresolved definitions and distinguish draft from approved plans.
- `site-handoff.schema.json` — JSON Schema for the approved aggregate fields, including conditional requirements for successful, failed, and suppressed analyses. Keep analysis IDs, scales, and field meanings consistent with the study specification.
- `bias-register.csv` — One row per material design choice with section, decision, bias mechanism, likely direction if known, diagnostic or mitigation, residual uncertainty, and review status.

Check that the four files agree on definitions, estimands, site eligibility, and unresolved decisions. Validate the handoff schema using a valid synthetic handoff and a malformed one. Check scientific eligibility with three synthetic sites, including two eligible sites with effects in opposite directions and a third with different endpoint capture. A site capturing only in-network admissions cannot enter an all-admissions pool, but it may qualify for a prespecified in-network analysis. An otherwise eligible site with an opposite-direction effect must still enter the relevant pool.

### Format for the remaining protocol sections

- **Intervention**. Start with the operational definition. Specify qualifying ORDERS records and clinical note evidence, the date used to identify initiation, and how to handle disagreements between sources. Treat an order as evidence of prescribing and specify what note evidence supports actual initiation. Follow with a **Caveats** subsection and a bulleted list covering unavailable dispensing data, uncertainty about initiation and adherence, and other relevant limitations.
- **Comparison**. Use a table with `Comparator arm` and `Remarks` columns. Define how to identify each arm in the EHR and use Remarks for confounding by indication, baseline severity, overlap, and other arm-specific caveats. End with a **Note** on other important considerations.
- **Outcomes**. Use a table with `Endpoints`, `Trial name(s)`, `Pros`, and `Cons` columns. Indicate which endpoints are primary or secondary and cite trials that used each endpoint. Use Cons to explain implementation difficulty, indirect or incomplete capture in the EHR or clinical notes, and any proxy required. Mark unverified trial use explicitly. End with a **Note** on other important considerations.
- **Time**. State **Study period** and **Cohort entry date** explicitly before the table. Give the study period's start and end dates or mark dates pending. Define the observable event and date selection rule for individual cohort entry, by arm if needed. Put the other timing rules and their rationale in a table with `Criteria` and `Reason` columns. Cover applicable baseline lookback, washout, follow-up, censoring, and competing events.
- **Statistical Analysis**. Present recommended baseline adjustment in a table with `Factor`, `Baseline definition`, and `Reason` columns. Give the measurement window and coding where relevant. When relevant trials used specific factors, add a table with `Factor` and `Trial(s)` columns. Cite each trial and identify the role of the factor. End with a **Note** on other important considerations, caveats, and analysis ideas.
- **Federation**. Show the expected site handoff as a field table or a dictionary of named pandas DataFrames. Specify the grain, field names, data types, and required or conditional fields, using the aggregate fields in Section 3 and matching the JSON Schema. Put other federation details and caveats, including site eligibility, validation, and pooling considerations, in a closing **Note**.

## 5. Review federated results when supplied

Use the approved, version-matched plan. Have the coordinator validate the handoffs and record a disposition with reasons for each site and analysis. Combine eligible estimates using the approved method and report the pooled estimate and interval, contributing site estimates as disclosure rules permit, heterogeneity, and the population represented. If the plan cannot support pooling, document why and report the available site results as permitted. Without site handoffs, deliver the planning artifacts and mark site eligibility as pending.

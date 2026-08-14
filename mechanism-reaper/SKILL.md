---
name: mechanism-reaper
description: Model molecular mechanisms as evidence-grounded YAML files.
version: 0.1.0
author: Sandy, Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [molecular biology, physiology, pathology, pharmacology, YAML]
    related_skills: [cancer-eagle-eye]
---

# Mechanism Reaper

Create compact, machine-readable YAML representations of molecular mechanisms in physiology, pathology, and pharmacology. One YAML file represents one coherent causal mechanism; do not force independent pathways, normal physiology, disease effects, or a drug mechanism into one file.

## When to Use

- A user asks for a molecular mechanism of action, physiology, pathology, signaling pathway, disease mechanism, or pharmacologic mechanism in YAML.
- A user wants causal biology represented as nodes, directed steps, and outcomes for later visualization, comparison, or analysis.
- A requested topic contains separable mechanisms that need distinct files.

Do not use for individualized diagnosis, treatment recommendations, dosing, or a substitute for clinical guidelines.

## Prerequisites

- Use current, authoritative sources for claims that may change, including drug labels, safety information, disease classifications, and guidelines.
- Cite sources in each YAML's `evidence` section. Prefer primary literature, drug labels, professional guidelines, and major reference databases.
- Read [mechanism-schema.md](references/mechanism-schema.md) before producing files.

## Procedure

1. **Define scope and units.** Normalize the entity, species, tissue/cell type, disease state, and time scale. State material uncertainty or scope boundaries in `scope`. Completion: every file has a single named mechanism and explicit biological context.
2. **Partition the request.** Create one file per independently understandable causal mechanism. Separate baseline physiology from pathological disruption, and separate each drug or intervention mechanism from its target pathway. Completion: no file requires an unrelated mechanism to explain its causal chain.
3. **Name files precisely.** Use lowercase kebab case ending in `.yaml`, with a mechanism-specific suffix. Completion: filenames identify entity, context, and mechanism, such as `coagulation-intrinsic-pathway.yaml`, `coagulation-extrinsic-pathway.yaml`, and `warfarin-vitamin-k-cycle-inhibition.yaml`.
4. **Model causal steps.** Give each node a stable ID and each directed edge one mechanistic verb. Include molecular participants, cell/process context, activation or inhibition direction, and downstream consequence. Do not turn association into causation. Completion: every edge references existing node IDs and reads as a causal statement.
5. **Represent perturbations.** For pathology, include the normal process only when needed to make the disruption intelligible, then model the disease perturbation as its own YAML. For a drug, include target engagement, proximal biochemical effect, pathway effect, and physiological/clinical consequence in a separate YAML. Completion: baseline, disease, and drug YAMLs remain distinct.
6. **Ground and qualify evidence.** Attach sources to the file and add claim-level citations for contested, quantitative, or clinically consequential claims. Mark indirect, model-system, or uncertain links rather than overstating certainty. Completion: all major mechanistic assertions are traceable to evidence.
7. **Validate and deliver.** Parse every file as YAML, verify unique node IDs and valid edge references, then provide the files and a short index. Completion: every requested mechanism has a valid, separately named YAML file.

## Partitioning Rules

- **Anticoagulant request:** model intrinsic coagulation, extrinsic coagulation, and each requested anticoagulant as separate YAMLs. Add a shared common-pathway YAML only if the user needs it and it materially improves interpretation.
- **Type 1 diabetes request:** model normal glucose-stimulated insulin secretion as one physiology YAML and autoimmune beta-cell destruction with insulin-deficiency consequences as a separate pathology YAML.
- **Multiple drugs:** create one YAML per drug unless drugs share identical target engagement and the user explicitly requests a class-level mechanism.
- **Multiple diseases:** create one YAML per disease mechanism, even when they converge on the same endpoint.
- **Alternative hypotheses:** create separate YAMLs or explicitly labeled branches; never merge incompatible mechanisms as established fact.

## Pitfalls

- Do not represent a pathway as an unordered list. Preserve direction, compartment/cell context, and activation versus inhibition.
- Do not combine correlation, biomarker status, and causal mechanism without an evidence qualifier.
- Do not use clinical outcomes as a molecular edge unless the intermediate causal chain is either represented or explicitly marked as a high-level abstraction.
- Do not infer drug mechanisms, approvals, contraindications, or disease classifications from stale knowledge.
- YAML is an educational/research representation, not individualized medical advice.

## Verification

Before delivery, confirm:

- Every YAML parses successfully.
- Each file has one coherent mechanism, explicit scope, nodes, edges, outcomes, and evidence.
- Every edge source and target exists in `nodes`.
- Node IDs are unique within a file.
- Independent physiology, pathology, pathways, and drug mechanisms are separate files.
- Evidence includes source title, publisher or journal, year, URL or DOI, and an appropriate evidence level.

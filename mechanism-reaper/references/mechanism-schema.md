# Mechanism YAML Schema

Use this template for each mechanism. Keep it valid YAML. Fields shown as lists must remain lists even if they contain one item.

```yaml
schema_version: "1.0"
id: glucose-stimulated-insulin-secretion
name: Glucose-stimulated insulin secretion
mechanism_type: physiology # physiology | pathology | pharmacology | signaling | pathway
scope:
  species: Homo sapiens
  tissue_or_cell: pancreatic beta cell
  condition: postprandial normoglycemia
  time_scale: minutes
  boundaries:
    - Describes canonical stimulus-secretion coupling; excludes incretin amplification.
summary: >-
  Rising glucose increases beta-cell ATP production, closing KATP channels,
  depolarizing the membrane, and triggering calcium-dependent insulin exocytosis.
inputs:
  - id: extracellular-glucose
    name: Extracellular glucose
nodes:
  - id: glucokinase
    name: Glucokinase
    kind: protein # molecule | protein | complex | cell | process | phenotype | clinical_outcome
    compartment: beta-cell cytosol
    state: active
  - id: atp-adp-ratio
    name: Increased ATP/ADP ratio
    kind: process
    compartment: beta-cell cytosol
  - id: katp-channel
    name: KATP channel
    kind: ion_channel
    compartment: beta-cell plasma membrane
    state: closed
edges:
  - id: e1
    source: extracellular-glucose
    relation: activates # activates | inhibits | converts_to | translocates | causes | permits | binds
    target: glucokinase
    mechanism: Glucose is phosphorylated and enters glycolytic metabolism.
    evidence_refs: [ref-1]
  - id: e2
    source: glucokinase
    relation: causes
    target: atp-adp-ratio
    mechanism: Glucose metabolism increases ATP production relative to ADP.
    evidence_refs: [ref-1]
  - id: e3
    source: atp-adp-ratio
    relation: inhibits
    target: katp-channel
    mechanism: ATP binding reduces KATP channel opening.
    evidence_refs: [ref-1]
outcomes:
  - id: insulin-exocytosis
    name: Calcium-triggered insulin-granule exocytosis
    level: physiological # molecular | cellular | tissue | physiological | clinical
    direction: increased # increased | decreased | altered | context_dependent
    mechanism_node_ids: [katp-channel]
perturbations:
  - id: optional-perturbation
    entity: KCNJ11 loss-of-function variant
    effect: Reduced KATP channel activity can alter stimulus-secretion coupling.
    direction: context_dependent
    evidence_refs: [ref-2]
evidence:
  - id: ref-1
    citation: Author et al. Title. Journal. Year.
    source_type: review # primary_study | review | guideline | label | database
    evidence_level: established # established | supported | emerging | uncertain
    url_or_doi: https://doi.org/example
    supports: [e1, e2, e3]
  - id: ref-2
    citation: Author et al. Title. Journal. Year.
    source_type: primary_study
    evidence_level: supported
    url_or_doi: https://doi.org/example
    supports: [optional-perturbation]
limitations:
  - Evidence may be species-, cell-model-, or disease-stage-specific.
```

## Required fields

- `schema_version`, `id`, `name`, `mechanism_type`, `scope`, `summary`, `nodes`, `edges`, `outcomes`, `evidence`, and `limitations` are required.
- Node `id` values must be unique. Every `source` and `target` in `edges` must refer to an input or node ID.
- `evidence_refs` must point to an `evidence.id`.
- `direction` captures the result in the stated scope, not a universal effect.

## File index template

When returning multiple files, include an `index.yaml` only if the user requests a package-level manifest:

```yaml
schema_version: "1.0"
name: Type 1 diabetes mechanisms
mechanisms:
  - file: glucose-stimulated-insulin-secretion.yaml
    role: normal physiology
  - file: type-1-diabetes-autoimmune-beta-cell-destruction.yaml
    role: pathology
```

# Cancer Data Schema

Create one UTF-8 JSON object with these required fields:

```json
{
  "cancer": "Cancer name",
  "subtitle": "What defines treatment-relevant variants",
  "groups": [
    {
      "name": "Major pathology family",
      "subtitle": "Treatment-defining feature",
      "prevalence": "~X% of this cancer",
      "variants": [
        {
          "name": "Clinically distinct variant",
          "descriptor": "Pathology / biomarker / radiology feature and why it matters",
          "os3y": "XX-YY%",
          "survivalRate3y": 55,
          "prevalence": "~X% of parent population",
          "stages": [
            {
              "label": "Stages I-II",
              "treatment": "Specific standard pathway; include representative drugs or modalities",
              "mortality3y": "~X-Y%",
              "survivalRate3y": 80
            }
          ]
        }
      ]
    }
  ],
  "decisionFramework": [
    { "title": "Treatment-changing decision", "body": "Specific action with examples" }
  ],
  "monitoring": [
    { "title": "Validated tool or index", "body": "When and how it changes management" }
  ],
  "recurrence": [
    { "title": "Recurrence decision", "body": "Specific treatment consideration" }
  ],
  "notes": "Definition and uncertainty notes"
}
```

Rules:

- Include only variants with materially different survival, diagnostic workup, or treatment.
- Make variants mutually intelligible; state overlap when biomarker and pathology categories are not mutually exclusive.
- Use `survivalRate3y` as the numeric midpoint used for card color. Keep `os3y` as the displayed evidence label.
- Arrange stages vertically. Group adjacent stages only when their treatment is substantially similar.
- Use `mortality3y` for the stage-corner bubble. Provide `survivalRate3y` when evidence supports it; otherwise the generator derives survival from mortality.
- Keep decision-framework bodies under 240 characters and monitoring/recurrence bodies under 260 characters.
- Prefer 6-9 decision steps and 5-7 items in each side panel.

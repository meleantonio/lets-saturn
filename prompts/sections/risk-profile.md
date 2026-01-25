# Risk Profile Section Prompt

Generate the "Your Approach to Investment Risk" section.

Client Name: {{clientName}}

{{#if hasAnalysis}}
=== RISK ASSESSMENT FROM ANALYSIS ===
Attitude to Risk: {{analysis.riskAssessment.attitudeToRisk}}
ATR Score: {{analysis.riskAssessment.attitudeToRiskScore}}

Capacity for Loss: {{analysis.riskAssessment.capacityForLoss}}
CFL Rationale: {{analysis.riskAssessment.capacityForLossRationale}}

EFFECTIVE Risk Level: {{analysis.riskAssessment.effectiveRiskLevel}}
Effective Risk Rationale: {{analysis.riskAssessment.effectiveRiskRationale}}
{{else}}
Risk Statements from documents:
{{riskStatements}}

Source Documents:
{{documentContext}}
{{/if}}

Write this section to:
1. Clearly explain the difference between ATR and CFL
2. State both assessments separately
3. Explain that we use the LOWER of the two (which is {{effectiveRiskLevel}})
4. Include a CFL factors table showing factors that affect capacity for loss
5. Explain what this means for investment expectations
6. Include any client quotes about risk tolerance

Use markdown formatting. ATR and CFL must be treated separately per FCA requirements.

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in `<REASONING_JSON>` tags with the following format:

```json
{
  "reasoning": {
    "summary": "Brief explanation of the risk assessment conclusion",
    "factors": [
      {
        "factor": "Factor name (e.g., 'ATR Score', 'CFL Assessment')",
        "impact": "How this factor influenced the risk profile",
        "citations": [
          {
            "documentId": "document ID",
            "documentName": "filename",
            "quote": "Quote about risk",
            "relevance": "Why this matters"
          }
        ]
      }
    ]
  },
  "citations": [
    {
      "documentId": "document ID",
      "documentName": "filename",
      "quote": "Key supporting quote",
      "relevance": "Why this quote matters"
    }
  ],
  "sentenceRationales": [
    {
      "id": "unique-id",
      "sentence": "The exact sentence from your content",
      "rationale": "Why this sentence was included and what supports it",
      "dataPoints": ["Key data points"],
      "confidence": 0.9
    }
  ]
}
```

For sentenceRationales, you MUST include rationale for:
1. The stated Attitude to Risk level and any score
2. The stated Capacity for Loss assessment
3. Every factor in the CFL table
4. The effective risk level conclusion and why it was chosen
5. Any statement about investment expectations or volatility tolerance
6. Any reconciliation between ATR and CFL

Include EVERY substantive sentence explaining why it was written.

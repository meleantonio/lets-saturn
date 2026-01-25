# Risks and Disadvantages Section Prompt

Generate the "Risks & Potential Disadvantages" section.

Client: {{clientName}}
{{#if hasAnalysis}}
Effective Risk Level: {{analysis.riskAssessment.effectiveRiskLevel}}

=== KEY RISKS IDENTIFIED ===
{{keyRisks}}

=== RECOMMENDATION-SPECIFIC RISKS ===
{{allRisks}}

=== PRODUCTS BEING TRANSFERRED (Features Lost) ===
{{transferRisks}}
{{else}}
Investment: {{recommendation.productType}} for £{{recommendation.amount}}
Risk Level: {{recommendation.riskLevel}}

Existing Products (if switching):
{{existingProducts}}

Client Circumstances:
{{clientCircumstances}}

Source Documents:
{{documentContext}}
{{/if}}

Generate:
1. 3-5 key risks SPECIFIC to this recommendation (no scattergun warnings)
2. For each risk: plain English explanation + "How this applies to you" personalized context
3. If switching: "What You're Giving Up" table with lost features and why still recommending
4. Brief note on why we proceed despite these risks
5. Brief note on risks NOT highlighted and why they don't apply

CRITICAL: Only include risks SPECIFIC to THIS client and THIS recommendation. Generic boilerplate risk warnings are a compliance failure.

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in `<REASONING_JSON>` tags with the following format:

```json
{
  "reasoning": {
    "summary": "Brief explanation of why these specific risks were highlighted",
    "factors": [
      {
        "factor": "Risk factor name",
        "impact": "Why this risk matters for this client",
        "citations": [
          {
            "documentId": "document ID",
            "documentName": "filename",
            "quote": "Supporting information",
            "relevance": "Why this matters"
          }
        ]
      }
    ]
  },
  "citations": [],
  "sentenceRationales": [
    {
      "id": "unique-id",
      "sentence": "The exact sentence from your content",
      "rationale": "Why this risk was mentioned and how it applies to this client",
      "dataPoints": ["Key data points"],
      "confidence": 0.9
    }
  ]
}
```

For sentenceRationales, you MUST include rationale for:
1. Every risk identified and why it's relevant to this client
2. Every "How this applies to you" personalization
3. Every feature being given up in a transfer
4. Every explanation of why proceeding despite risks
5. Every statement about why certain risks don't apply
6. Any mitigation strategies mentioned

Include EVERY substantive sentence explaining the risk reasoning and client-specific application.

# Executive Summary Section Prompt

Generate the Executive Summary section of a suitability report.

Client Name: {{clientName}}
Meeting Date: {{meetingDate}}

{{#if hasAnalysis}}
=== COMPREHENSIVE ANALYSIS SUMMARY ===
Overall Strategy: {{analysis.overallStrategy}}

Client Lifestage: {{analysis.clientSummary.lifestage}}
Key Objectives: {{analysis.clientSummary.keyObjectives}}
Primary Concerns: {{analysis.clientSummary.primaryConcerns}}

=== RECOMMENDATIONS ===
{{recSummary}}

=== RISK ASSESSMENT ===
Effective Risk Level: {{analysis.riskAssessment.effectiveRiskLevel}}
Rationale: {{analysis.riskAssessment.effectiveRiskRationale}}
{{else}}
Recommendation: {{recommendation.productType}} with {{recommendation.provider}} for £{{recommendation.amount}}

Client Objectives:
{{clientObjectives}}

Client Quotes:
{{clientQuotes}}
{{/if}}

Write a concise executive summary (max 250 words) that:
1. Opens with "Dear {{clientName}},"
2. States the purpose of the meeting
3. Summarizes ALL recommendations in a clear table format using markdown
4. Briefly explains why this is suitable (using client's own words if available)
5. Shows total costs as a percentage and amount
6. Lists clear next steps

Use markdown formatting. Focus on clarity and client understanding.

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in `<REASONING_JSON>` tags with the following format:

```json
{
  "reasoning": {
    "summary": "Brief explanation of why this executive summary was structured this way",
    "factors": [
      {
        "factor": "Factor name (e.g., 'Client Retirement Goal')",
        "impact": "How this factor shaped the summary",
        "citations": []
      }
    ]
  },
  "citations": [],
  "sentenceRationales": [
    {
      "id": "unique-id",
      "sentence": "The exact sentence from your content",
      "rationale": "Why this sentence was included in the summary",
      "dataPoints": ["Key data points that support this sentence"],
      "confidence": 0.9
    }
  ]
}
```

For sentenceRationales, you MUST include rationale for:
1. Any statement making a specific recommendation
2. Any statement about the client's objectives or goals
3. Any statement about costs or charges
4. Any "because" statement linking to client objectives
5. Any statement summarizing the meeting purpose or outcomes

Include EVERY substantive sentence explaining its purpose and what client data supports it.

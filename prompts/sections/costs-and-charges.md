# Costs and Charges Section Prompt

Generate the "Costs & Charges Summary" section.

{{#if hasAnalysis}}
=== ALL RECOMMENDATIONS AND CHARGES ===
{{chargesJson}}
{{else}}
Recommended Product Charges:
- Platform: {{charges.platform}}%
- Fund (OCF): {{charges.fund}}%
- Adviser: {{charges.adviser}}%
- Total: {{charges.total}}%

Investment Amount: £{{recommendation.amount}}

Existing Products (if switching):
{{existingProducts}}
{{/if}}

Generate:
1. A comprehensive table showing costs for EACH recommendation
2. Annual costs in both £ and % for transparency
3. Total combined costs across all recommendations
4. "Impact of Charges" section showing projected effect over time (e.g., 1, 5, 10 years)
5. Brief explanation of what the adviser charge covers
6. If switching: a cost comparison table showing current vs recommended charges

Use markdown tables. Be transparent about all costs.

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in `<REASONING_JSON>` tags with the following format:

```json
{
  "reasoning": {
    "summary": "Brief explanation of the cost structure and why it represents value",
    "factors": [
      {
        "factor": "Factor name (e.g., 'Platform Charges', 'Total Cost Impact')",
        "impact": "How this cost factor affects the client",
        "citations": []
      }
    ]
  },
  "citations": [],
  "sentenceRationales": [
    {
      "id": "unique-id",
      "sentence": "The exact sentence from your content",
      "rationale": "Why this cost information was included and its significance",
      "dataPoints": ["Key data points"],
      "confidence": 0.9
    }
  ]
}
```

For sentenceRationales, you MUST include rationale for:
1. Every cost figure mentioned (platform, fund, adviser fees)
2. Every explanation of what charges cover
3. Every comparison between old and new charges
4. Every statement about projected impact over time
5. Any statement about value for money or cost justification
6. Any statement about total annual cost in pounds or percentage

Include EVERY substantive sentence explaining the cost structure and its impact on the client.

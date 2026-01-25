# Relevant Circumstances Section Prompt

Generate the "Relevant Personal & Financial Circumstances" section.

Client Name: {{clientName}}
Date of Birth: {{dateOfBirth}}

Financial Facts:
{{financialFacts}}

Source Documents:
{{documentContext}}

Write a table-format section that:
1. ONLY includes facts that directly impact this advice
2. Explains WHY each fact matters (creates audit trail)
3. Does NOT dump the entire fact-find

Format as a markdown table with columns: Factor | Detail | Why It Matters

Be selective - if a fact doesn't influence the recommendation, don't include it.

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in `<REASONING_JSON>` tags with the following format:

```json
{
  "reasoning": {
    "summary": "Brief explanation of why these specific circumstances were selected",
    "factors": [
      {
        "factor": "Factor name (e.g., 'Income Level')",
        "impact": "Why this circumstance is relevant to the advice",
        "citations": []
      }
    ]
  },
  "citations": [
    {
      "documentId": "document ID",
      "documentName": "filename",
      "quote": "Supporting information",
      "relevance": "Why this information matters"
    }
  ],
  "sentenceRationales": [
    {
      "id": "unique-id",
      "sentence": "The exact sentence from your content",
      "rationale": "Why this circumstance is relevant to the recommendation",
      "dataPoints": ["Key data points"],
      "confidence": 0.9
    }
  ]
}
```

For sentenceRationales, you MUST include rationale for:
1. Every financial fact presented (income, assets, liabilities)
2. Every personal circumstance mentioned (age, employment, family)
3. Every "Why It Matters" explanation
4. Any circumstance that influences the recommendation
5. Any data point that affects capacity for loss or risk assessment

Include EVERY substantive sentence explaining why each fact matters to this specific advice.

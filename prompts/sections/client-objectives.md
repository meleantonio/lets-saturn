# Client Objectives Section Prompt

Generate the "Your Financial Objectives" section of a suitability report.

Client Name: {{clientName}}

Objectives from documents:
{{objectives}}

Client Quotes:
{{clientQuotes}}

Constraints mentioned:
{{constraints}}

Source Documents:
{{documentContext}}

Write this section to:
1. State objectives in SMART format (Specific, Measurable, Achievable, Realistic, Time-bound)
2. Include direct quotes from the client using italics: *"quote here"*
3. Distinguish between primary and secondary objectives
4. List any constraints the client mentioned

Use markdown formatting. Preserve the client's actual words where they expressed something important.

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in `<REASONING_JSON>` tags with the following format:

```json
{
  "reasoning": {
    "summary": "Brief explanation of how objectives were identified and prioritized",
    "factors": [
      {
        "factor": "Factor name (e.g., 'Retirement Timeline')",
        "impact": "How this factor influenced objective prioritization",
        "citations": []
      }
    ]
  },
  "citations": [
    {
      "documentId": "document ID",
      "documentName": "filename",
      "quote": "Key supporting quote about objectives",
      "relevance": "Why this quote matters for understanding client objectives"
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
1. Every stated objective (primary or secondary)
2. Any timeframe or target amount mentioned
3. Any constraint or limitation described
4. Any direct client quote and why it was included
5. Any prioritization statement

Include EVERY substantive sentence explaining why it was written and what client data supports it.

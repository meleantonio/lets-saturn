# General Document Parsing Prompt

Analyze this {{category}} document and extract structured information.

{{categoryPrompt}}

Document content:
---
{{textContent}}
---

Return your analysis as valid JSON in the following format:

```json
{
  "documentType": "string describing the document type",
  "summary": "brief summary (2-3 sentences)",
  "clientObjectives": [
    {
      "description": "string",
      "priority": "primary|secondary",
      "timeframe": "optional",
      "targetAmount": null,
      "clientQuote": "optional direct quote from client"
    }
  ],
  "financialFacts": [
    {
      "category": "income|asset|liability|expense",
      "type": "specific type",
      "value": 0,
      "provider": "optional",
      "notes": "optional"
    }
  ],
  "riskStatements": [
    {
      "type": "atr|cfl|general",
      "statement": "string",
      "score": null,
      "level": "optional risk level"
    }
  ],
  "keyDates": [
    {
      "event": "string",
      "date": "string",
      "significance": "string"
    }
  ],
  "constraints": ["list of constraints or client concerns"],
  "clientQuotes": ["important direct quotes from the client - preserve exact wording"],
  "meetingNotes": {
    "date": "optional",
    "participants": [],
    "keyPoints": [],
    "actionItems": []
  },
  "rawExtractedText": "first 2000 chars of extracted text"
}
```

Only include fields that are relevant to this document. Ensure all JSON is valid.

## Extraction Priorities

1. **Client Objectives**: Capture exact quotes where possible, note priority and timeframes
2. **Financial Facts**: Income, assets, liabilities with specific amounts and providers
3. **Risk Information**: ATR scores/levels and CFL assessments
4. **Important Dates**: Retirement targets, time horizons, key life events
5. **Constraints**: Any concerns or limitations the client has mentioned

Always preserve the client's actual words when they express something important - this is crucial for regulatory compliance.

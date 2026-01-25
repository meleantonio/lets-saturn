# Image Extraction Prompt

Extract all text and information from this image. This is a {{category}} document for a financial advice client.

After extracting the text, provide a structured analysis in the following JSON format:

```json
{
  "documentType": "string describing the document type",
  "summary": "brief summary of the document content",
  "clientObjectives": [
    {
      "description": "string",
      "priority": "primary|secondary",
      "timeframe": "optional",
      "targetAmount": null,
      "clientQuote": "optional direct quote"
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
      "level": "optional"
    }
  ],
  "keyDates": [
    {
      "event": "string",
      "date": "string",
      "significance": "string"
    }
  ],
  "constraints": ["list of constraints or concerns"],
  "clientQuotes": ["important quotes from the client"],
  "rawExtractedText": "all text extracted from the image"
}
```

Focus on extracting:
1. All visible text content
2. Any numerical data (amounts, percentages, dates)
3. Client statements or quotes
4. Risk-related information
5. Financial figures and provider details

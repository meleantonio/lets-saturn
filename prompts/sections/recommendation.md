# Recommendation Section Prompt

Generate the "My Recommendation" section - the core of the suitability report.

Client: {{clientName}}

{{#if hasAnalysis}}
Client Objectives: {{analysis.clientSummary.keyObjectives}}
Client Concerns: {{analysis.clientSummary.primaryConcerns}}

=== ALL RECOMMENDATIONS ===
{{recommendationsJson}}

=== EXISTING ARRANGEMENTS ANALYSIS ===
{{existingArrangements}}

=== OVERALL STRATEGY ===
{{analysis.overallStrategy}}
{{else}}
Client Objectives:
{{clientObjectives}}

Client Quotes:
{{clientQuotes}}

Recommendation:
- Product Type: {{recommendation.productType}}
- Provider: {{recommendation.provider}}
- Amount: £{{recommendation.amount}}
- Investment Strategy: {{recommendation.investmentStrategy}}
- Risk Level: {{recommendation.riskLevel}}

Existing Products being replaced:
{{existingProducts}}

Source Documents (use these for citations):
{{documentContext}}
{{/if}}

Write this section with:
1. A clear summary table of ALL recommendations (there may be multiple)
2. For EACH recommendation:
   - "Why This Is Suitable For You" subsection with explicit "because" statements linking to client objectives
   - Quote the client's own words when explaining the match
   - "Why I Selected This Provider/Platform" subsection with client-specific reasons (not generic features)
   - Risk alignment explanation
3. If transferring existing products, explain what is being given up and gained
4. Explain how the recommendations work together as a strategy

Every statement must be traceable to a client fact or objective. No generic product marketing.

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in `<REASONING_JSON>` tags with the following format:

```json
{
  "reasoning": {
    "summary": "Brief 1-2 sentence summary of why this recommendation was made",
    "factors": [
      {
        "factor": "Factor name (e.g., 'Client Retirement Goal', 'Risk Profile Match')",
        "impact": "How this factor influenced the recommendation",
        "citations": [
          {
            "documentId": "document ID from source documents",
            "documentName": "filename",
            "quote": "Exact quote from the document supporting this",
            "relevance": "Why this quote supports this factor"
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
      "id": "unique-id-1",
      "sentence": "The exact sentence from your content",
      "rationale": "Clear explanation of why this sentence was included and the reasoning behind it",
      "dataPoints": ["Key data point 1", "Key data point 2"],
      "citations": [
        {
          "documentId": "document ID if applicable",
          "documentName": "filename",
          "quote": "Supporting quote",
          "relevance": "Why this supports the sentence"
        }
      ],
      "confidence": 0.9
    }
  ]
}
```

For sentenceRationales, you MUST include rationale for:
1. Every specific product or provider recommendation
2. Every "because" statement linking recommendation to client objectives
3. Every suitability statement explaining why the product is suitable
4. Every risk alignment statement
5. Every statement about provider selection
6. Every statement about features given up or gained in a transfer
7. Any statement citing client circumstances or quotes

Include EVERY substantive sentence from your content. Each sentence should have a clear rationale explaining why it was written and what client data or reasoning supports it. This helps users understand the AI's decision-making process.

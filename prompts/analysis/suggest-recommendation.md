# Suggest Recommendation Prompt

Analyze the following client data and suggest an appropriate recommendation for a suitability report.

CLIENT: {{clientName}}
Date of Birth: {{dateOfBirth}}

=== CLIENT OBJECTIVES ===
{{objectives}}

=== FINANCIAL FACTS ===
{{financialFacts}}

=== RISK PROFILE ===
{{riskStatements}}

=== CONSTRAINTS & CONCERNS ===
{{constraints}}

=== CLIENT QUOTES ===
{{clientQuotes}}

=== PARSED DOCUMENT DATA ===
{{documentData}}

Based on this data, suggest a recommendation. Consider:
1. What product type best suits their objectives? (SIPP, ISA, GIA, Pension Transfer, etc.)
2. Which provider/platform would be appropriate? (Consider cost, functionality, client needs)
3. What investment amount makes sense based on their assets and goals?
4. What investment strategy aligns with their objectives and timeline?
5. What risk level matches their ATR and CFL?
6. What charges are typical for this type of advice?

Return your analysis as valid JSON in EXACTLY this format:
```json
{
  "productType": "e.g., SIPP, ISA, Pension Consolidation",
  "productTypeReasoning": "Why this product type suits this client's specific objectives",
  "provider": "e.g., Transact, AJ Bell, Quilter",
  "providerReasoning": "Why this provider is suitable for this client",
  "amount": 100000,
  "amountReasoning": "How this amount was determined from client data",
  "investmentStrategy": "e.g., Vanguard LifeStrategy 60%, Dimensional World Equity",
  "investmentStrategyReasoning": "Why this strategy matches their goals and timeline",
  "riskLevel": "e.g., Cautious, Balanced, Adventurous",
  "riskLevelReasoning": "How ATR and CFL informed this risk level",
  "charges": {
    "platform": 0.25,
    "fund": 0.22,
    "adviser": 0.75
  },
  "chargesReasoning": "Justification for the charge structure",
  "overallConfidence": 0.8,
  "overallSummary": "2-3 sentence summary of the recommendation and why it's suitable",
  "warnings": ["List any concerns", "or data gaps that need attention"]
}
```

Be specific and cite actual client data in your reasoning. If data is missing, acknowledge it and make conservative assumptions.

import { sendMessage, sendMessageWithThinking, CLAUDE_OPUS } from './claude';
import { ReportContent, ReportSection, SourceCitation, RecommendationReasoning, SentenceRationale } from '@/types';
import { loadSystemPrompt } from './prompts';

// Load system prompts from markdown files
const REPORT_SYSTEM_PROMPT = loadSystemPrompt('report-generation');

// Helper to build REASONING_JSON instructions for prompts
const REASONING_JSON_INSTRUCTIONS = `

---

## Reasoning JSON Requirements

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in \`<REASONING_JSON>\` tags with the following format:

\`\`\`json
{
  "reasoning": {
    "summary": "Brief explanation of why this section was structured this way",
    "factors": [
      {
        "factor": "Factor name",
        "impact": "How this factor influenced the content",
        "citations": []
      }
    ]
  },
  "citations": [],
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
\`\`\`

For sentenceRationales, you MUST include rationale for:
1. Any statement making a specific recommendation
2. Any assessment of risk (ATR or CFL)
3. Any statement about costs or charges
4. Any statement about risks or disadvantages
5. Any "because" statement linking to client objectives
6. Any statement citing client circumstances

Include EVERY substantive sentence explaining its purpose and what client data supports it.`;

// Interface for client data passed to generator
export interface ClientData {
  name: string;
  dateOfBirth?: string;
  profile?: {
    objectives?: Array<{
      description: string;
      priority: 'primary' | 'secondary';
      timeframe?: string;
      targetAmount?: number;
      clientQuote?: string;
    }>;
    financialFacts?: Array<{
      category: string;
      type: string;
      value: number;
      provider?: string;
    }>;
    riskStatements?: Array<{
      type: 'atr' | 'cfl' | 'general';
      statement: string;
      score?: number;
      level?: string;
    }>;
    constraints?: string[];
    clientQuotes?: string[];
  };
}

export interface RecommendationData {
  productType: string;
  provider: string;
  amount: number;
  investmentStrategy?: string;
  riskLevel?: string;
  charges?: {
    platform?: number;
    fund?: number;
    adviser?: number;
    total?: number;
  };
  existingProducts?: Array<{
    provider: string;
    value: number;
    charges: number;
    featuresLost?: string[];
  }>;
}

// Document metadata for source citations
export interface DocumentReference {
  id: string;
  filename: string;
  category: string;
  parsedData?: {
    clientQuotes?: string[];
    clientObjectives?: Array<{
      description: string;
      priority: string;
      clientQuote?: string;
    }>;
    financialFacts?: Array<{
      category: string;
      type: string;
      value: number;
      notes?: string;
    }>;
    riskStatements?: Array<{
      type: string;
      statement: string;
      level?: string;
    }>;
    constraints?: string[];
    summary?: string;
  };
}

export interface GenerateReportOptions {
  client: ClientData;
  recommendation: RecommendationData;
  adviserName: string;
  firmName: string;
  fcaNumber: string;
  meetingDate: string;
  documents?: DocumentReference[]; // Client documents for source citations
}

// Interface for AI-suggested recommendation
export interface SuggestedRecommendation {
  productType: string;
  productTypeReasoning: string;
  provider: string;
  providerReasoning: string;
  amount: number;
  amountReasoning: string;
  investmentStrategy: string;
  investmentStrategyReasoning: string;
  riskLevel: string;
  riskLevelReasoning: string;
  charges: {
    platform: number;
    fund: number;
    adviser: number;
  };
  chargesReasoning: string;
  overallConfidence: number;
  overallSummary: string;
  warnings: string[];
  dataQuality: {
    hasObjectives: boolean;
    hasFinancialFacts: boolean;
    hasRiskProfile: boolean;
    parsedDocumentCount: number;
  };
}

// Load suggestion system prompt from markdown file
const SUGGESTION_SYSTEM_PROMPT = loadSystemPrompt('recommendation-suggestion');

/**
 * Analyze client data and suggest a recommendation
 */
export async function suggestRecommendation(
  client: ClientData,
  documents?: DocumentReference[]
): Promise<SuggestedRecommendation> {
  // Build comprehensive context from client profile and documents
  const objectives = client.profile?.objectives || [];
  const financialFacts = client.profile?.financialFacts || [];
  const riskStatements = client.profile?.riskStatements || [];
  const constraints = client.profile?.constraints || [];
  const clientQuotes = client.profile?.clientQuotes || [];

  // Also gather data from parsed documents
  const documentData = documents?.map(doc => ({
    filename: doc.filename,
    category: doc.category,
    objectives: doc.parsedData?.clientObjectives || [],
    facts: doc.parsedData?.financialFacts || [],
    riskStatements: doc.parsedData?.riskStatements || [],
    constraints: doc.parsedData?.constraints || [],
    quotes: doc.parsedData?.clientQuotes || [],
    summary: doc.parsedData?.summary || '',
  })) || [];

  // Check data quality
  const hasObjectives = objectives.length > 0 || documentData.some(d => d.objectives.length > 0);
  const hasFinancialFacts = financialFacts.length > 0 || documentData.some(d => d.facts.length > 0);
  const hasRiskProfile = riskStatements.length > 0 || documentData.some(d => d.riskStatements.length > 0);
  const parsedDocumentCount = documents?.filter(d => d.parsedData).length || 0;

  const prompt = `Analyze the following client data and suggest an appropriate recommendation for a suitability report.

CLIENT: ${client.name}
Date of Birth: ${client.dateOfBirth || 'Not provided'}

=== CLIENT OBJECTIVES ===
${JSON.stringify(objectives, null, 2)}

=== FINANCIAL FACTS ===
${JSON.stringify(financialFacts, null, 2)}

=== RISK PROFILE ===
${JSON.stringify(riskStatements, null, 2)}

=== CONSTRAINTS & CONCERNS ===
${JSON.stringify(constraints, null, 2)}

=== CLIENT QUOTES ===
${JSON.stringify(clientQuotes, null, 2)}

=== PARSED DOCUMENT DATA ===
${JSON.stringify(documentData, null, 2)}

Based on this data, suggest a recommendation. Consider:
1. What product type best suits their objectives? (SIPP, ISA, GIA, Pension Transfer, etc.)
2. Which provider/platform would be appropriate? (Consider cost, functionality, client needs)
3. What investment amount makes sense based on their assets and goals?
4. What investment strategy aligns with their objectives and timeline?
5. What risk level matches their ATR and CFL?
6. What charges are typical for this type of advice?

Return your analysis as valid JSON in EXACTLY this format:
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

Be specific and cite actual client data in your reasoning. If data is missing, acknowledge it and make conservative assumptions.`;

  try {
    const response = await sendMessage([{ role: 'user', content: prompt }], {
      system: SUGGESTION_SYSTEM_PROMPT,
      maxTokens: 2000,
    });

    // Parse the JSON response
    let jsonStr = response.content;
    
    // Check if response is wrapped in markdown code blocks
    const jsonMatch = response.content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const suggestion = JSON.parse(jsonStr.trim());

    return {
      ...suggestion,
      dataQuality: {
        hasObjectives,
        hasFinancialFacts,
        hasRiskProfile,
        parsedDocumentCount,
      },
    };
  } catch (error) {
    console.error('Failed to parse suggestion response:', error);
    
    // Return a default suggestion with low confidence
    return {
      productType: '',
      productTypeReasoning: 'Unable to analyze - please review client data',
      provider: '',
      providerReasoning: 'Unable to suggest - please select based on client needs',
      amount: 0,
      amountReasoning: 'Unable to determine - please enter based on client assets',
      investmentStrategy: '',
      investmentStrategyReasoning: 'Unable to suggest - please select based on client goals',
      riskLevel: '',
      riskLevelReasoning: 'Unable to determine - please assess client risk profile',
      charges: {
        platform: 0.25,
        fund: 0.22,
        adviser: 1.00,
      },
      chargesReasoning: 'Default charges - please adjust based on agreement',
      overallConfidence: 0,
      overallSummary: 'Could not generate AI suggestion. Please enter recommendation details manually.',
      warnings: ['AI analysis failed - manual input required'],
      dataQuality: {
        hasObjectives,
        hasFinancialFacts,
        hasRiskProfile,
        parsedDocumentCount,
      },
    };
  }
}

// Interface for comprehensive client analysis with multiple recommendations
export interface ComprehensiveAnalysis {
  clientSummary: {
    name: string;
    age?: number;
    lifestage: string;
    primaryConcerns: string[];
    keyObjectives: string[];
  };
  riskAssessment: {
    attitudeToRisk: string;
    attitudeToRiskScore?: number;
    capacityForLoss: string;
    capacityForLossRationale: string;
    effectiveRiskLevel: string; // The lower of ATR and CFL
    effectiveRiskRationale: string;
  };
  recommendations: Array<{
    id: string;
    priority: 'primary' | 'secondary' | 'tertiary';
    productType: string;
    provider: string;
    amount: number;
    investmentStrategy: string;
    riskLevel: string;
    charges: {
      platform: number;
      fund: number;
      adviser: number;
      total: number;
    };
    rationale: string;
    suitabilityStatement: string;
    risks: string[];
    alternatives: Array<{
      description: string;
      whyNotChosen: string;
    }>;
  }>;
  existingArrangementsAnalysis?: {
    productsToRetain: Array<{
      provider: string;
      productType: string;
      value: number;
      reason: string;
    }>;
    productsToTransfer: Array<{
      provider: string;
      productType: string;
      value: number;
      reason: string;
      featuresLost: string[];
      benefitsGained: string[];
    }>;
  };
  overallStrategy: string;
  keyRisks: string[];
  dataGaps: string[];
  confidence: number;
  thinkingProcess?: string; // The extended thinking from Claude
}

export interface DirectReportGenerationOptions {
  client: ClientData;
  documents?: DocumentReference[];
  adviserName: string;
  firmName: string;
  fcaNumber: string;
  meetingDate: string;
}

/**
 * Deep analysis using Claude Opus 4.5 with Extended Thinking
 * Analyzes all client data and determines appropriate recommendations
 */
export async function analyzeClientComprehensively(
  client: ClientData,
  documents?: DocumentReference[]
): Promise<ComprehensiveAnalysis> {
  // Build comprehensive context from all sources
  const objectives = client.profile?.objectives || [];
  const financialFacts = client.profile?.financialFacts || [];
  const riskStatements = client.profile?.riskStatements || [];
  const constraints = client.profile?.constraints || [];
  const clientQuotes = client.profile?.clientQuotes || [];

  const documentData = documents?.map(doc => ({
    filename: doc.filename,
    category: doc.category,
    objectives: doc.parsedData?.clientObjectives || [],
    facts: doc.parsedData?.financialFacts || [],
    riskStatements: doc.parsedData?.riskStatements || [],
    constraints: doc.parsedData?.constraints || [],
    quotes: doc.parsedData?.clientQuotes || [],
    summary: doc.parsedData?.summary || '',
  })) || [];

  const deepAnalysisPrompt = `You are an expert UK financial adviser conducting a comprehensive analysis for an FCA-compliant suitability report.

CRITICAL: This analysis will directly inform the suitability report. You must:
1. Consider ALL client data holistically
2. Identify ALL appropriate recommendations (may be multiple)
3. Apply FCA COBS 9.4 suitability requirements rigorously
4. Use the LOWER of ATR and CFL for risk assessment
5. Cite specific client data for every conclusion

=== CLIENT INFORMATION ===
Name: ${client.name}
Date of Birth: ${client.dateOfBirth || 'Not provided'}

=== CLIENT OBJECTIVES (from profile) ===
${JSON.stringify(objectives, null, 2)}

=== FINANCIAL FACTS ===
${JSON.stringify(financialFacts, null, 2)}

=== RISK PROFILE DATA ===
${JSON.stringify(riskStatements, null, 2)}

=== CONSTRAINTS & CONCERNS ===
${JSON.stringify(constraints, null, 2)}

=== DIRECT CLIENT QUOTES ===
${JSON.stringify(clientQuotes, null, 2)}

=== PARSED DOCUMENT DATA ===
${JSON.stringify(documentData, null, 2)}

Conduct a deep analysis and return your findings as valid JSON in EXACTLY this format:
{
  "clientSummary": {
    "name": "${client.name}",
    "age": null or number,
    "lifestage": "e.g., Pre-retirement, Early career, Post-retirement",
    "primaryConcerns": ["List the client's main concerns"],
    "keyObjectives": ["List their key financial objectives"]
  },
  "riskAssessment": {
    "attitudeToRisk": "e.g., Balanced, Cautious, Adventurous",
    "attitudeToRiskScore": null or 1-10,
    "capacityForLoss": "e.g., Medium, Low, High",
    "capacityForLossRationale": "Explain based on client circumstances",
    "effectiveRiskLevel": "The LOWER of ATR and CFL",
    "effectiveRiskRationale": "Why this is the appropriate risk level"
  },
  "recommendations": [
    {
      "id": "rec-1",
      "priority": "primary",
      "productType": "e.g., SIPP, ISA, Pension Consolidation",
      "provider": "e.g., Transact, AJ Bell",
      "amount": 100000,
      "investmentStrategy": "e.g., Vanguard LifeStrategy 60%",
      "riskLevel": "Balanced",
      "charges": {
        "platform": 0.25,
        "fund": 0.22,
        "adviser": 0.75,
        "total": 1.22
      },
      "rationale": "Detailed explanation of why this recommendation suits this client",
      "suitabilityStatement": "This is suitable because [specific client objective] and [specific circumstance]",
      "risks": ["Specific risks relevant to this recommendation"],
      "alternatives": [
        {
          "description": "Alternative product/provider considered",
          "whyNotChosen": "Specific reason why alternative was not selected"
        }
      ]
    }
  ],
  "existingArrangementsAnalysis": {
    "productsToRetain": [
      {
        "provider": "Provider name",
        "productType": "Product type",
        "value": 50000,
        "reason": "Why retaining this product"
      }
    ],
    "productsToTransfer": [
      {
        "provider": "Provider name",
        "productType": "Product type",
        "value": 100000,
        "reason": "Why transferring",
        "featuresLost": ["Features being given up"],
        "benefitsGained": ["Benefits of the new arrangement"]
      }
    ]
  },
  "overallStrategy": "2-3 sentence summary of the overall financial strategy",
  "keyRisks": ["List of key risks the client should be aware of"],
  "dataGaps": ["Any missing information that would improve the advice"],
  "confidence": 0.85
}

Include multiple recommendations if the client's situation requires it (e.g., pension AND ISA, or multiple pension consolidations).
Be thorough and specific. Every recommendation must have clear suitability justification.`;

  try {
    // Use extended thinking for deep analysis
    // Note: maxTokens must be greater than budgetTokens
    const response = await sendMessageWithThinking(
      [{ role: 'user', content: deepAnalysisPrompt }],
      {
        model: CLAUDE_OPUS,
        maxTokens: 32000, // Total output tokens (must be > budgetTokens)
        budgetTokens: 16000, // Tokens allocated for thinking/reasoning
      }
    );

    // Parse the JSON response
    let jsonStr = response.content;
    
    // Check if response is wrapped in markdown code blocks
    const jsonMatch = response.content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const analysis = JSON.parse(jsonStr.trim());

    return {
      ...analysis,
      thinkingProcess: response.thinking, // Include the thinking for transparency
    };
  } catch (error) {
    console.error('Failed to analyze client:', error);
    throw new Error('Failed to perform comprehensive client analysis. Please try again.');
  }
}

/**
 * Generate a complete report directly from client data using deep analysis
 * This skips the manual form step and uses Claude Opus 4.5 with extended thinking
 */
export async function generateReportDirectly(
  options: DirectReportGenerationOptions
): Promise<{ content: ReportContent; analysis: ComprehensiveAnalysis }> {
  const { client, documents, adviserName, firmName, fcaNumber, meetingDate } = options;

  // Step 1: Deep analysis to determine recommendations
  console.log('Starting deep analysis with Claude Opus 4.5...');
  const analysis = await analyzeClientComprehensively(client, documents);
  console.log(`Analysis complete. Found ${analysis.recommendations.length} recommendation(s).`);

  // Step 2: Use the primary recommendation for report generation
  // (The report format can show multiple recommendations)
  const primaryRec = analysis.recommendations.find(r => r.priority === 'primary') || analysis.recommendations[0];
  
  if (!primaryRec) {
    throw new Error('No recommendations could be determined from client data.');
  }

  // Convert analysis to RecommendationData format
  const recommendation: RecommendationData = {
    productType: primaryRec.productType,
    provider: primaryRec.provider,
    amount: primaryRec.amount,
    investmentStrategy: primaryRec.investmentStrategy,
    riskLevel: primaryRec.riskLevel,
    charges: primaryRec.charges,
    existingProducts: analysis.existingArrangementsAnalysis?.productsToTransfer?.map(p => ({
      provider: p.provider,
      value: p.value,
      charges: 0, // We don't have this from the analysis
      featuresLost: p.featuresLost,
    })),
  };

  // Step 3: Generate each section sequentially to avoid API rate limits
  // Using sequential calls instead of Promise.all to reduce load on Claude API
  console.log('Generating report sections sequentially...');
  
  const executiveSummary = await generateExecutiveSummaryWithAnalysis(client, analysis, meetingDate);
  console.log('  - Executive Summary complete');
  
  const clientObjectives = await generateClientObjectives(client, documents);
  console.log('  - Client Objectives complete');
  
  const relevantCircumstances = await generateRelevantCircumstances(client, documents);
  console.log('  - Relevant Circumstances complete');
  
  const riskProfile = await generateRiskProfileWithAnalysis(client, analysis, documents);
  console.log('  - Risk Profile complete');
  
  const recommendationSection = await generateRecommendationWithAnalysis(client, analysis, documents);
  console.log('  - Recommendation complete');
  
  const costsAndCharges = await generateCostsAndChargesWithAnalysis(analysis, documents);
  console.log('  - Costs and Charges complete');
  
  const risksAndDisadvantages = await generateRisksWithAnalysis(client, analysis, documents);
  console.log('  - Risks and Disadvantages complete');
  
  const nextSteps = await generateNextSteps(adviserName, firmName);
  console.log('  - Next Steps complete');

  const content: ReportContent = {
    executiveSummary,
    clientObjectives,
    relevantCircumstances,
    riskProfile,
    recommendation: recommendationSection,
    costsAndCharges,
    risksAndDisadvantages,
    nextSteps,
    importantInformation: generateImportantInformation(firmName, fcaNumber),
  };

  return { content, analysis };
}

/**
 * Generate Executive Summary using comprehensive analysis
 */
async function generateExecutiveSummaryWithAnalysis(
  client: ClientData,
  analysis: ComprehensiveAnalysis,
  meetingDate: string
): Promise<ReportSection> {
  const allRecs = analysis.recommendations;
  const recSummary = allRecs.map(r => 
    `- ${r.productType} with ${r.provider}: £${r.amount.toLocaleString()} (${r.priority})`
  ).join('\n');

  const prompt = `Generate the Executive Summary section of a suitability report.

Client Name: ${client.name}
Meeting Date: ${meetingDate}

=== COMPREHENSIVE ANALYSIS SUMMARY ===
Overall Strategy: ${analysis.overallStrategy}

Client Lifestage: ${analysis.clientSummary.lifestage}
Key Objectives: ${analysis.clientSummary.keyObjectives.join(', ')}
Primary Concerns: ${analysis.clientSummary.primaryConcerns.join(', ')}

=== RECOMMENDATIONS ===
${recSummary}

=== RISK ASSESSMENT ===
Effective Risk Level: ${analysis.riskAssessment.effectiveRiskLevel}
Rationale: ${analysis.riskAssessment.effectiveRiskRationale}

Write a concise executive summary (max 250 words) that:
1. Opens with "Dear ${client.name},"
2. States the purpose of the meeting
3. Summarizes ALL recommendations in a clear table format
4. Briefly explains the overall strategy
5. Shows total costs
6. Lists clear next steps

Use markdown formatting. Focus on clarity and client understanding.
${REASONING_JSON_INSTRUCTIONS}`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 2500,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'executive-summary',
    title: 'Executive Summary',
    content,
    aiGenerated: true,
    confidence: analysis.confidence,
    reasoning,
    citations,
    sentenceRationales,
  };
}

/**
 * Generate Risk Profile section using comprehensive analysis
 */
async function generateRiskProfileWithAnalysis(
  client: ClientData,
  analysis: ComprehensiveAnalysis,
  documents?: DocumentReference[]
): Promise<ReportSection> {
  const prompt = `Generate the "Your Approach to Investment Risk" section.

Client Name: ${client.name}

=== RISK ASSESSMENT FROM ANALYSIS ===
Attitude to Risk: ${analysis.riskAssessment.attitudeToRisk}
ATR Score: ${analysis.riskAssessment.attitudeToRiskScore || 'Not scored'}

Capacity for Loss: ${analysis.riskAssessment.capacityForLoss}
CFL Rationale: ${analysis.riskAssessment.capacityForLossRationale}

EFFECTIVE Risk Level: ${analysis.riskAssessment.effectiveRiskLevel}
Effective Risk Rationale: ${analysis.riskAssessment.effectiveRiskRationale}

Write this section to:
1. Clearly explain the difference between ATR and CFL
2. State both assessments separately
3. Explain that we use the LOWER of the two (which is ${analysis.riskAssessment.effectiveRiskLevel})
4. Include a CFL factors table
5. Explain what this means for investment expectations

Use markdown formatting. Be clear and educational.
${REASONING_JSON_INSTRUCTIONS}`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 3000,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'risk-profile',
    title: 'Your Approach to Investment Risk',
    content,
    aiGenerated: true,
    confidence: analysis.confidence,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Recommendation section using comprehensive analysis (supports multiple recs)
 */
async function generateRecommendationWithAnalysis(
  client: ClientData,
  analysis: ComprehensiveAnalysis,
  documents?: DocumentReference[]
): Promise<ReportSection> {
  const recsJson = JSON.stringify(analysis.recommendations, null, 2);
  const existingArrangements = analysis.existingArrangementsAnalysis 
    ? JSON.stringify(analysis.existingArrangementsAnalysis, null, 2) 
    : 'None';

  const prompt = `Generate the "My Recommendation" section - the core of the suitability report.

Client: ${client.name}
Client Objectives: ${analysis.clientSummary.keyObjectives.join(', ')}
Client Concerns: ${analysis.clientSummary.primaryConcerns.join(', ')}

=== ALL RECOMMENDATIONS ===
${recsJson}

=== EXISTING ARRANGEMENTS ANALYSIS ===
${existingArrangements}

=== OVERALL STRATEGY ===
${analysis.overallStrategy}

Write this section with:
1. A clear summary table of ALL recommendations (there may be multiple)
2. For EACH recommendation:
   - "Why This Is Suitable For You" with explicit "because" statements
   - "Why I Selected This Provider" with client-specific reasons
   - Risk alignment explanation
3. If transferring existing products, explain what is being given up and gained
4. Explain how the recommendations work together as a strategy

Every statement must link to specific client objectives or circumstances.
Use markdown formatting with clear headings for each recommendation.
${REASONING_JSON_INSTRUCTIONS}`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 6000,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'recommendation',
    title: 'My Recommendation',
    content,
    aiGenerated: true,
    confidence: analysis.confidence,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Costs and Charges section using comprehensive analysis
 */
async function generateCostsAndChargesWithAnalysis(
  analysis: ComprehensiveAnalysis,
  documents?: DocumentReference[]
): Promise<ReportSection> {
  const allCharges = analysis.recommendations.map(r => ({
    recommendation: `${r.productType} - ${r.provider}`,
    amount: r.amount,
    charges: r.charges,
  }));

  const prompt = `Generate the "Costs & Charges Summary" section.

=== ALL RECOMMENDATIONS AND CHARGES ===
${JSON.stringify(allCharges, null, 2)}

Generate:
1. A comprehensive table showing costs for EACH recommendation
2. Annual costs in both £ and %
3. Total combined costs across all recommendations
4. "Impact of Charges" section showing projected effect over time
5. Brief explanation of what the adviser charge covers

Use markdown tables. Be transparent about all costs.
${REASONING_JSON_INSTRUCTIONS}`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 2500,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'costs-and-charges',
    title: 'Costs & Charges Summary',
    content,
    aiGenerated: true,
    confidence: analysis.confidence,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Risks and Disadvantages section using comprehensive analysis
 */
async function generateRisksWithAnalysis(
  client: ClientData,
  analysis: ComprehensiveAnalysis,
  documents?: DocumentReference[]
): Promise<ReportSection> {
  const allRisks = analysis.recommendations.flatMap(r => r.risks);
  const keyRisks = analysis.keyRisks;
  const transferRisks = analysis.existingArrangementsAnalysis?.productsToTransfer || [];

  const prompt = `Generate the "Risks & Potential Disadvantages" section.

Client: ${client.name}
Effective Risk Level: ${analysis.riskAssessment.effectiveRiskLevel}

=== KEY RISKS IDENTIFIED ===
${JSON.stringify(keyRisks, null, 2)}

=== RECOMMENDATION-SPECIFIC RISKS ===
${JSON.stringify(allRisks, null, 2)}

=== PRODUCTS BEING TRANSFERRED (Features Lost) ===
${JSON.stringify(transferRisks, null, 2)}

Generate:
1. Key risks section with 3-5 most important risks
2. For each risk: plain English explanation + "How this applies to you"
3. If transferring products: "What You're Giving Up" section
4. Brief note on why we proceed despite these risks

CRITICAL: Only include risks SPECIFIC to this client and these recommendations.
No generic boilerplate warnings.

Use markdown formatting.
${REASONING_JSON_INSTRUCTIONS}`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 3000,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'risks-and-disadvantages',
    title: 'Risks & Potential Disadvantages',
    content,
    aiGenerated: true,
    confidence: analysis.confidence,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate a complete suitability report
 */
export async function generateReport(options: GenerateReportOptions): Promise<ReportContent> {
  const { client, recommendation, adviserName, firmName, fcaNumber, meetingDate, documents } = options;

  // Generate each section sequentially to avoid API rate limits
  const executiveSummary = await generateExecutiveSummary(client, recommendation, meetingDate);
  const clientObjectives = await generateClientObjectives(client, documents);
  const relevantCircumstances = await generateRelevantCircumstances(client, documents);
  const riskProfile = await generateRiskProfile(client, documents);
  const recommendationSection = await generateRecommendation(client, recommendation, documents);
  const costsAndCharges = await generateCostsAndCharges(recommendation, documents);
  const risksAndDisadvantages = await generateRisksAndDisadvantages(client, recommendation, documents);
  const nextSteps = await generateNextSteps(adviserName, firmName);

  return {
    executiveSummary,
    clientObjectives,
    relevantCircumstances,
    riskProfile,
    recommendation: recommendationSection,
    costsAndCharges,
    risksAndDisadvantages,
    nextSteps,
    importantInformation: generateImportantInformation(firmName, fcaNumber),
  };
}

/**
 * Generate Executive Summary section
 */
async function generateExecutiveSummary(
  client: ClientData,
  recommendation: RecommendationData,
  meetingDate: string
): Promise<ReportSection> {
  const prompt = `Generate the Executive Summary section of a suitability report.

Client Name: ${client.name}
Meeting Date: ${meetingDate}
Recommendation: ${recommendation.productType} with ${recommendation.provider} for £${recommendation.amount.toLocaleString()}

Client Objectives:
${JSON.stringify(client.profile?.objectives || [], null, 2)}

Client Quotes:
${JSON.stringify(client.profile?.clientQuotes || [], null, 2)}

Write a brief executive summary (max 200 words) that:
1. Opens with "Dear [Client Name],"
2. States the purpose of the meeting
3. Summarizes the key recommendation(s) in a table format using markdown
4. Briefly explains why this is suitable (using client's own words if available)
5. Shows total costs as a percentage and amount
6. Lists clear next steps

Use markdown formatting. Be concise and client-focused.

IMPORTANT: Also provide a structured JSON block at the end wrapped in <REASONING_JSON> tags:
{
  "sentenceRationales": [
    {
      "id": "unique-id",
      "sentence": "The exact sentence from your content",
      "rationale": "Why this was included in the summary",
      "dataPoints": ["Key data points"],
      "confidence": 0.9
    }
  ]
}

For sentenceRationales: Include EVERY substantive sentence explaining its purpose.`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 1500,
  });

  const { content, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'executive-summary',
    title: 'Executive Summary',
    content,
    aiGenerated: true,
    confidence: 0.9,
    sentenceRationales,
  };
}

/**
 * Generate Client Objectives section
 */
async function generateClientObjectives(client: ClientData, documents?: DocumentReference[]): Promise<ReportSection> {
  const documentContext = documents?.map(doc => ({
    id: doc.id,
    name: doc.filename,
    quotes: doc.parsedData?.clientQuotes || [],
    objectives: doc.parsedData?.clientObjectives || [],
  })) || [];

  const prompt = `Generate the "Your Financial Objectives" section of a suitability report.

Client Name: ${client.name}
Objectives from documents:
${JSON.stringify(client.profile?.objectives || [], null, 2)}

Client Quotes:
${JSON.stringify(client.profile?.clientQuotes || [], null, 2)}

Constraints mentioned:
${JSON.stringify(client.profile?.constraints || [], null, 2)}

Source Documents:
${JSON.stringify(documentContext, null, 2)}

Write this section to:
1. State objectives in SMART format (Specific, Measurable, Achievable, Realistic, Time-bound)
2. Include direct quotes from the client using italics: *"quote here"*
3. Distinguish between primary and secondary objectives
4. List any constraints the client mentioned

Use markdown formatting. Preserve the client's actual words where they expressed something important.

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in <REASONING_JSON> tags with the following format:
{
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

For sentenceRationales: Include EVERY substantive sentence explaining why it was written and what client data supports it.`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 2000,
  });

  const { content, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'client-objectives',
    title: 'Your Financial Objectives',
    content,
    aiGenerated: true,
    confidence: 0.85,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Relevant Circumstances section
 */
async function generateRelevantCircumstances(client: ClientData, documents?: DocumentReference[]): Promise<ReportSection> {
  const documentContext = documents?.map(doc => ({
    id: doc.id,
    name: doc.filename,
    facts: doc.parsedData?.financialFacts || [],
  })) || [];

  const prompt = `Generate the "Relevant Personal & Financial Circumstances" section.

Client Name: ${client.name}
Date of Birth: ${client.dateOfBirth || 'Not provided'}

Financial Facts:
${JSON.stringify(client.profile?.financialFacts || [], null, 2)}

Source Documents:
${JSON.stringify(documentContext, null, 2)}

Write a table-format section that:
1. ONLY includes facts that directly impact this advice
2. Explains WHY each fact matters (creates audit trail)
3. Does NOT dump the entire fact-find

Format as a markdown table with columns: Factor | Detail | Why It Matters

Be selective - if a fact doesn't influence the recommendation, don't include it.

IMPORTANT: Also provide a structured JSON block at the end wrapped in <REASONING_JSON> tags:
{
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

For sentenceRationales: Include EVERY substantive sentence explaining why each fact matters.`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 1800,
  });

  const { content, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'relevant-circumstances',
    title: 'Relevant Personal & Financial Circumstances',
    content,
    aiGenerated: true,
    confidence: 0.8,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Risk Profile section
 */
async function generateRiskProfile(client: ClientData, documents?: DocumentReference[]): Promise<ReportSection> {
  const documentContext = documents?.map(doc => ({
    id: doc.id,
    name: doc.filename,
    riskStatements: doc.parsedData?.riskStatements || [],
    quotes: doc.parsedData?.clientQuotes || [],
  })) || [];

  const prompt = `Generate the "Your Approach to Investment Risk" section.

Client Name: ${client.name}

Risk Statements from documents:
${JSON.stringify(client.profile?.riskStatements || [], null, 2)}

Source Documents:
${JSON.stringify(documentContext, null, 2)}

Write this section to:
1. Clearly state the Attitude to Risk (ATR) level
2. Separately assess Capacity for Loss (CFL) with a table of factors
3. Include any client quotes about risk tolerance
4. RECONCILE ATR and CFL - if they differ, explain that the LOWER one applies
5. Explain in plain English what this means for investment expectations

Use markdown formatting. ATR and CFL must be treated separately per FCA requirements.

IMPORTANT: Also provide a structured JSON block at the end wrapped in <REASONING_JSON> tags:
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

For sentenceRationales: Include EVERY substantive sentence explaining why it was written.`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 2500,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'risk-profile',
    title: 'Your Approach to Investment Risk',
    content,
    aiGenerated: true,
    confidence: 0.85,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Recommendation section with reasoning and citations
 */
async function generateRecommendation(
  client: ClientData,
  recommendation: RecommendationData,
  documents?: DocumentReference[]
): Promise<ReportSection> {
  // Build document context for citations
  const documentContext = documents?.map(doc => ({
    id: doc.id,
    name: doc.filename,
    category: doc.category,
    quotes: doc.parsedData?.clientQuotes || [],
    objectives: doc.parsedData?.clientObjectives || [],
    facts: doc.parsedData?.financialFacts || [],
    riskStatements: doc.parsedData?.riskStatements || [],
    constraints: doc.parsedData?.constraints || [],
  })) || [];

  const prompt = `Generate the "My Recommendation" section - the core of the suitability report.

Client: ${client.name}
Client Objectives:
${JSON.stringify(client.profile?.objectives || [], null, 2)}

Client Quotes:
${JSON.stringify(client.profile?.clientQuotes || [], null, 2)}

Recommendation:
- Product Type: ${recommendation.productType}
- Provider: ${recommendation.provider}
- Amount: £${recommendation.amount.toLocaleString()}
- Investment Strategy: ${recommendation.investmentStrategy || 'TBD'}
- Risk Level: ${recommendation.riskLevel || 'TBD'}

Existing Products being replaced:
${JSON.stringify(recommendation.existingProducts || [], null, 2)}

Source Documents (use these for citations):
${JSON.stringify(documentContext, null, 2)}

Write this section with:
1. A clear table of what is being recommended
2. "Why This Is Suitable For You" subsection with explicit "because" statements linking to client objectives
3. Quote the client's own words when explaining the match
4. "Why I Selected This Provider/Platform" subsection with client-specific reasons (not generic features)
5. Risk alignment explanation

Every statement must be traceable to a client fact or objective. No generic product marketing.

IMPORTANT: Also provide a structured JSON block at the end of your response wrapped in <REASONING_JSON> tags with the following format:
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

For sentenceRationales: Include EVERY substantive sentence from your content. Each sentence should have a clear rationale explaining why it was written and what client data or reasoning supports it. This helps users understand the AI's decision-making process.`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 4000,
  });

  // Parse the response to extract reasoning JSON
  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'recommendation',
    title: 'My Recommendation',
    content,
    aiGenerated: true,
    confidence: 0.9,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Parse Claude's response to extract content and reasoning JSON
 */
function parseReasoningResponse(response: string): {
  content: string;
  reasoning?: RecommendationReasoning;
  citations?: SourceCitation[];
  sentenceRationales?: SentenceRationale[];
} {
  // Try to extract reasoning JSON from the response
  const reasoningMatch = response.match(/<REASONING_JSON>([\s\S]*?)<\/REASONING_JSON>/);
  
  let content = response;
  let reasoning: RecommendationReasoning | undefined;
  let citations: SourceCitation[] | undefined;
  let sentenceRationales: SentenceRationale[] | undefined;

  if (reasoningMatch) {
    // Remove the JSON block from content
    content = response.replace(/<REASONING_JSON>[\s\S]*?<\/REASONING_JSON>/, '').trim();
    
    try {
      const parsed = JSON.parse(reasoningMatch[1].trim());
      reasoning = parsed.reasoning;
      citations = parsed.citations;
      sentenceRationales = parsed.sentenceRationales;
    } catch (error) {
      console.error('Failed to parse reasoning JSON:', error);
    }
  }

  return { content, reasoning, citations, sentenceRationales };
}

/**
 * Generate Costs and Charges section
 */
async function generateCostsAndCharges(recommendation: RecommendationData, documents?: DocumentReference[]): Promise<ReportSection> {
  const charges = recommendation.charges || {};
  const existingProducts = recommendation.existingProducts || [];

  const prompt = `Generate the "Costs & Charges Summary" section.

Recommended Product Charges:
- Platform: ${charges.platform || 0}%
- Fund (OCF): ${charges.fund || 0}%
- Adviser: ${charges.adviser || 0}%
- Total: ${charges.total || 0}%

Investment Amount: £${recommendation.amount.toLocaleString()}

Existing Products (if switching):
${JSON.stringify(existingProducts, null, 2)}

Generate:
1. A clear table of annual ongoing costs (both £ and %)
2. If switching: a cost comparison table showing current vs recommended charges
3. "Impact of Charges" section showing projected effect over time
4. Brief explanation of what the adviser charge covers

Use markdown tables. Be transparent about all costs.
${REASONING_JSON_INSTRUCTIONS}`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 2000,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'costs-and-charges',
    title: 'Costs & Charges Summary',
    content,
    aiGenerated: true,
    confidence: 0.95,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Risks and Disadvantages section
 */
async function generateRisksAndDisadvantages(
  client: ClientData,
  recommendation: RecommendationData,
  documents?: DocumentReference[]
): Promise<ReportSection> {
  const documentContext = documents?.map(doc => ({
    id: doc.id,
    name: doc.filename,
    constraints: doc.parsedData?.constraints || [],
    facts: doc.parsedData?.financialFacts || [],
  })) || [];

  const prompt = `Generate the "Risks & Potential Disadvantages" section.

Client: ${client.name}
Investment: ${recommendation.productType} for £${recommendation.amount.toLocaleString()}
Risk Level: ${recommendation.riskLevel || 'Balanced'}

Existing Products (if switching):
${JSON.stringify(recommendation.existingProducts || [], null, 2)}

Client Circumstances:
${JSON.stringify(client.profile?.financialFacts?.slice(0, 5) || [], null, 2)}

Source Documents:
${JSON.stringify(documentContext, null, 2)}

Generate:
1. 2-4 risks SPECIFIC to this recommendation (no scattergun warnings)
2. For each risk: plain English explanation + "How this applies to you" personalized context
3. If switching: "What You're Giving Up" table with lost features and why still recommending
4. Brief note on risks NOT highlighted and why they don't apply

CRITICAL: Only include risks relevant to THIS client and THIS recommendation. Generic boilerplate risk warnings are a compliance failure.

IMPORTANT: Also provide a structured JSON block at the end wrapped in <REASONING_JSON> tags:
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

For sentenceRationales: Include EVERY substantive sentence explaining the risk reasoning.`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 2500,
  });

  const { content, reasoning, citations, sentenceRationales } = parseReasoningResponse(response.content);

  return {
    id: 'risks-and-disadvantages',
    title: 'Risks & Potential Disadvantages',
    content,
    aiGenerated: true,
    confidence: 0.85,
    reasoning,
    citations,
    sentenceRationales,
    sourceDocuments: documents?.map(d => d.id),
  };
}

/**
 * Generate Next Steps section
 */
async function generateNextSteps(adviserName: string, firmName: string): Promise<ReportSection> {
  const content = `## What Happens Next

### For You to Do

1. **Review this report** — Please read carefully. If I've misunderstood anything, or your circumstances have changed, let me know before signing.

2. **Sign the enclosed documents** — Application forms, transfer authorities, and any required declarations.

3. **Return documents** — Use the enclosed prepaid envelope or scan and email.

### What I Will Do

1. Submit applications within 5 working days of receiving signed documents
2. Chase transfers at regular intervals and update you on progress
3. Confirm when all transfers complete and funds are invested
4. Schedule your first annual review

### Questions?

If you have any questions about this report or my recommendations, please contact me:

**${adviserName}**
${firmName}
`;

  return {
    id: 'next-steps',
    title: 'What Happens Next',
    content,
    aiGenerated: false,
    confidence: 1,
  };
}

/**
 * Generate Important Information section (regulatory boilerplate)
 */
function generateImportantInformation(firmName: string, fcaNumber: string): ReportSection {
  const content = `## Important Information

### About This Advice

This advice is based on the information you provided during our discussions and in your completed fact-find. If any of this information is incorrect or has changed, please let me know as it may affect my recommendations.

### Regulatory Status

${firmName} is authorised and regulated by the Financial Conduct Authority. Our FCA registration number is ${fcaNumber}. You can verify this at https://register.fca.org.uk/

### Complaints

If you're unhappy with any aspect of the advice or service you've received, please contact our Compliance Director. If we cannot resolve your complaint within 8 weeks, you may refer it to the Financial Ombudsman Service (www.financial-ombudsman.org.uk).

### Compensation

${firmName} is covered by the Financial Services Compensation Scheme. If we cease trading and cannot meet our liabilities, you may be entitled to compensation up to £85,000.

### Document Retention

Please keep this report in a safe place. We will retain a copy on your file for at least 10 years in accordance with FCA requirements.
`;

  return {
    id: 'important-information',
    title: 'Important Information',
    content,
    aiGenerated: false,
    confidence: 1,
  };
}

/**
 * Regenerate a single section of the report
 */
export async function regenerateSection(
  sectionId: string,
  options: GenerateReportOptions,
  additionalContext?: string
): Promise<ReportSection> {
  const { client, recommendation, adviserName, firmName, fcaNumber, meetingDate, documents } = options;

  switch (sectionId) {
    case 'executive-summary':
      return generateExecutiveSummary(client, recommendation, meetingDate);
    case 'client-objectives':
      return generateClientObjectives(client, documents);
    case 'relevant-circumstances':
      return generateRelevantCircumstances(client, documents);
    case 'risk-profile':
      return generateRiskProfile(client, documents);
    case 'recommendation':
      return generateRecommendation(client, recommendation, documents);
    case 'costs-and-charges':
      return generateCostsAndCharges(recommendation, documents);
    case 'risks-and-disadvantages':
      return generateRisksAndDisadvantages(client, recommendation, documents);
    case 'next-steps':
      return generateNextSteps(adviserName, firmName);
    case 'important-information':
      return generateImportantInformation(firmName, fcaNumber);
    default:
      throw new Error(`Unknown section: ${sectionId}`);
  }
}

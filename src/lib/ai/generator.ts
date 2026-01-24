import { sendMessage } from './claude';
import { ReportContent, ReportSection, SourceCitation, RecommendationReasoning, SentenceRationale } from '@/types';

// System prompt for report generation
const REPORT_SYSTEM_PROMPT = `You are an expert UK financial adviser writing FCA-compliant suitability reports. Your reports must:

1. Be CLIENT-SPECIFIC - every recommendation must have explicit "because" reasoning linked to this specific client's objectives
2. Use the CLIENT'S OWN WORDS where they expressed priorities or concerns
3. Be CONCISE - follow the principle that "if there is one reason for a recommendation, one reason is enough"
4. Distinguish between Attitude to Risk (ATR) and Capacity for Loss (CFL) - always use the lower of the two
5. Include ONLY risks relevant to this specific recommendation - no scattergun warnings
6. Follow COBS 9.4.7 requirements: explain why the recommendation is suitable, specify client demands/needs, and explain disadvantages

Write in clear, professional English that a client can understand. Avoid jargon where possible.
The report should be defensible to the FCA and Financial Ombudsman Service.`;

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

/**
 * Generate a complete suitability report
 */
export async function generateReport(options: GenerateReportOptions): Promise<ReportContent> {
  const { client, recommendation, adviserName, firmName, fcaNumber, meetingDate, documents } = options;

  // Generate each section in parallel for speed
  const [
    executiveSummary,
    clientObjectives,
    relevantCircumstances,
    riskProfile,
    recommendationSection,
    costsAndCharges,
    risksAndDisadvantages,
    nextSteps,
  ] = await Promise.all([
    generateExecutiveSummary(client, recommendation, meetingDate),
    generateClientObjectives(client, documents),
    generateRelevantCircumstances(client, documents),
    generateRiskProfile(client, documents),
    generateRecommendation(client, recommendation, documents),
    generateCostsAndCharges(recommendation, documents),
    generateRisksAndDisadvantages(client, recommendation, documents),
    generateNextSteps(adviserName, firmName),
  ]);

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

Use markdown tables. Be transparent about all costs.`;

  const response = await sendMessage([{ role: 'user', content: prompt }], {
    system: REPORT_SYSTEM_PROMPT,
    maxTokens: 800,
  });

  return {
    id: 'costs-and-charges',
    title: 'Costs & Charges Summary',
    content: response.content,
    aiGenerated: true,
    confidence: 0.95,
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

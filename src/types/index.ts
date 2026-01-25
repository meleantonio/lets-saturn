// Client status types
export const CLIENT_STATUSES = {
  data_gathering: { label: 'Data Gathering', color: 'bg-yellow-100 text-yellow-800' },
  research: { label: 'Research', color: 'bg-blue-100 text-blue-800' },
  report_draft: { label: 'Report Draft', color: 'bg-purple-100 text-purple-800' },
  review: { label: 'Review', color: 'bg-orange-100 text-orange-800' },
  final: { label: 'Final', color: 'bg-green-100 text-green-800' },
} as const;

export type ClientStatus = keyof typeof CLIENT_STATUSES;

// Document category types
export const DOCUMENT_CATEGORIES = {
  fact_find: { label: 'Fact Find / KYC', description: 'Personal details, financial situation, objectives' },
  meeting_notes: { label: 'Meeting Notes', description: 'Notes and transcripts from client meetings' },
  statement: { label: 'Statement', description: 'Pension, ISA, investment, or bank statements' },
  financial_model: { label: 'Financial Model', description: 'Cash flow projections, retirement calculations' },
  risk_assessment: { label: 'Risk Assessment', description: 'ATR questionnaire, capacity for loss analysis' },
  research: { label: 'Research', description: 'Fund comparisons, platform analysis' },
  other: { label: 'Other', description: 'Other supporting documents' },
} as const;

export type DocumentCategory = keyof typeof DOCUMENT_CATEGORIES;

// Report status types
export const REPORT_STATUSES = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  review: { label: 'In Review', color: 'bg-yellow-100 text-yellow-800' },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-800' },
  final: { label: 'Final', color: 'bg-green-100 text-green-800' },
} as const;

export type ReportStatus = keyof typeof REPORT_STATUSES;

// Parsed client profile structure
export interface ParsedClientProfile {
  personalDetails?: {
    name?: string;
    dateOfBirth?: string;
    age?: number;
    maritalStatus?: string;
    dependents?: string[];
    employment?: string;
    occupation?: string;
  };
  financialSituation?: {
    income?: number;
    expenditure?: number;
    assets?: Array<{ type: string; value: number; provider?: string }>;
    liabilities?: Array<{ type: string; value: number; provider?: string }>;
    netWorth?: number;
  };
  objectives?: Array<{
    description: string;
    priority: 'primary' | 'secondary';
    timeframe?: string;
    targetAmount?: number;
    clientQuote?: string;
  }>;
  riskProfile?: {
    attitudeToRisk?: string;
    atrScore?: number;
    capacityForLoss?: string;
    cflReason?: string;
    reconciliation?: string;
  };
  existingHoldings?: Array<{
    type: string;
    provider: string;
    value: number;
    charges?: number;
    features?: string[];
  }>;
  constraints?: string[];
  meetingNotes?: Array<{
    date: string;
    summary: string;
    keyQuotes?: string[];
  }>;
}

// Source citation for recommendations
export interface SourceCitation {
  documentId: string;
  documentName: string;
  quote: string;
  relevance: string; // Why this quote supports the recommendation
}

// Reasoning behind a recommendation
export interface RecommendationReasoning {
  summary: string; // Brief explanation of the reasoning
  factors: Array<{
    factor: string; // What was considered
    impact: string; // How it influenced the recommendation
    citations: SourceCitation[];
  }>;
}

// Sentence-level rationale for transparency
export interface SentenceRationale {
  id: string; // Unique identifier for the sentence
  sentence: string; // The actual sentence text
  rationale: string; // Explanation of why this sentence was included
  dataPoints?: string[]; // Key data points that informed this sentence
  citations?: SourceCitation[]; // Source documents supporting this sentence
  confidence?: number; // 0-1 confidence score
}

// Content with sentence-level rationale
export interface ContentWithRationale {
  rawContent: string; // The original markdown content
  sentences: SentenceRationale[]; // Array of sentences with their rationale
}

// Report section structure
export interface ReportSection {
  id: string;
  title: string;
  content: string;
  sourceDocuments?: string[]; // Document IDs that informed this section
  aiGenerated: boolean;
  confidence?: number; // 0-1 confidence score from AI
  lastEditedBy?: string;
  lastEditedAt?: string;
  reasoning?: RecommendationReasoning; // Detailed reasoning behind this section
  citations?: SourceCitation[]; // Direct quotes supporting this section
  sentenceRationales?: SentenceRationale[]; // Per-sentence explanations for transparency
}

export interface ReportContent {
  executiveSummary: ReportSection;
  clientObjectives: ReportSection;
  relevantCircumstances: ReportSection;
  riskProfile: ReportSection;
  recommendation: ReportSection;
  costsAndCharges: ReportSection;
  risksAndDisadvantages: ReportSection;
  nextSteps: ReportSection;
  importantInformation?: ReportSection;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Compliance checking types
export const COMPLIANCE_SEVERITY = {
  critical: { label: 'Critical', color: 'bg-red-100 text-red-800 border-red-300', icon: 'AlertTriangle' },
  warning: { label: 'Warning', color: 'bg-yellow-100 text-yellow-800 border-yellow-300', icon: 'AlertCircle' },
  info: { label: 'Info', color: 'bg-blue-100 text-blue-800 border-blue-300', icon: 'Info' },
  pass: { label: 'Pass', color: 'bg-green-100 text-green-800 border-green-300', icon: 'CheckCircle' },
} as const;

export type ComplianceSeverity = keyof typeof COMPLIANCE_SEVERITY;

// FCA compliance categories based on FSA IAPSD assessment template
export const COMPLIANCE_CATEGORIES = {
  client_needs: { 
    label: 'Client Needs Analysis', 
    description: 'Assessment of how well the adviser has assessed client needs (Section 1)',
    fcaReference: 'COBS 9.2.2R'
  },
  risk_matching: { 
    label: 'Risk Profile Matching', 
    description: 'Investments matching ATR and personal/financial circumstances (Section 2)',
    fcaReference: 'COBS 9.2.2R(1)(b)'
  },
  switching_justification: { 
    label: 'Switching Justification', 
    description: 'Assessment of whether switching existing investments is justified (Section 3)',
    fcaReference: 'COBS 9.3'
  },
  cost_benefit: { 
    label: 'Cost & Value Analysis', 
    description: 'Additional costs justified by clear benefits to client (Section 4)',
    fcaReference: 'Consumer Duty - Price and Value'
  },
  disclosure: { 
    label: 'Disclosure Quality', 
    description: 'Clear, fair and not misleading communication (Section 6)',
    fcaReference: 'COBS 4.2'
  },
  suitability_rationale: { 
    label: 'Suitability Rationale', 
    description: 'Clear explanation of why recommendation is suitable',
    fcaReference: 'COBS 9.4.7R'
  },
  disadvantages: { 
    label: 'Disadvantages Disclosed', 
    description: 'Potential disadvantages explained clearly',
    fcaReference: 'COBS 9.4.7R(3)'
  },
} as const;

export type ComplianceCategory = keyof typeof COMPLIANCE_CATEGORIES;

// Individual compliance issue found in a report
export interface ComplianceIssue {
  id: string;
  category: ComplianceCategory;
  severity: ComplianceSeverity;
  title: string;
  description: string;
  sectionId: string; // Which section of the report this relates to
  sentenceId?: string; // Optional: specific sentence this issue relates to
  quote?: string; // The specific text that has the issue
  fcaGuidance: string; // What the FCA guidance says
  recommendation: string; // How to fix the issue
  fcaReference?: string; // Specific COBS/FCA reference
}

// Compliance check result for a single section
export interface SectionComplianceResult {
  sectionId: string;
  sectionTitle: string;
  overallStatus: ComplianceSeverity;
  issues: ComplianceIssue[];
  strengths: string[]; // What the section does well
  score: number; // 0-100 compliance score
}

// Complete compliance check result for a report
export interface ComplianceResult {
  reportId: string;
  checkedAt: string;
  overallStatus: ComplianceSeverity;
  overallScore: number; // 0-100
  summary: string;
  sections: SectionComplianceResult[];
  totalIssues: {
    critical: number;
    warning: number;
    info: number;
  };
  recommendations: string[]; // Top recommendations for improvement
  fcaAssessmentSummary: {
    suitability: 'suitable' | 'unsuitable' | 'unclear';
    disclosure: 'acceptable' | 'unacceptable' | 'uncertain';
    reasoning: string;
  };
}

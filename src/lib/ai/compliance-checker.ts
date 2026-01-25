import { sendMessage } from './claude';
import { 
  ReportContent, 
  ReportSection, 
  ComplianceResult, 
  SectionComplianceResult, 
  ComplianceIssue, 
  ComplianceSeverity,
  ComplianceCategory,
  COMPLIANCE_CATEGORIES 
} from '@/types';

/**
 * FCA Compliance Checking Agent
 * 
 * This agent verifies suitability reports against FCA guidelines based on the
 * FSA Investment Advice and Platforms Suitability and Disclosure Assessment Template.
 * 
 * Key FCA requirements checked:
 * 1. Client needs properly assessed and documented (COBS 9.2.2R)
 * 2. Investments match client's ATR and personal/financial circumstances
 * 3. Switching justified with clear benefits outweighing costs
 * 4. Platform costs justified for individual client
 * 5. Disclosure clear, fair and not misleading
 * 6. Suitability rationale explicitly stated (COBS 9.4.7R)
 * 7. Potential disadvantages explained
 */

// System prompt incorporating FCA guidelines from the assessment template
const COMPLIANCE_SYSTEM_PROMPT = `You are an expert FCA compliance officer reviewing suitability reports for UK financial advice.

Your role is to assess reports against the FCA's COBS 9 requirements and the principles from the FSA's Investment Advice and Platforms Suitability Assessment Template.

## Key FCA Requirements to Check

### COBS 9.4.7R - Suitability Report Requirements
A suitability report must:
1. Explain why the firm concluded the recommendation is suitable, having regard to client information
2. Specify the client's demands and needs on the basis of information obtained
3. Explain any possible disadvantages of the transaction for the client

### Assessment Categories (from FSA Template)

**Section 1: Client Needs Analysis**
- Are client's needs and objectives clearly recorded?
- Are objectives genuine and not just generic statements?
- For switching: are additional needs for platform-based investments explained?

**Section 2: Risk Matching**
- Is client's ATR recorded consistently between fact-find and report?
- Do investments match ATR AND personal/financial circumstances?
- Has capacity for loss been assessed separately from ATR?
- Is the lower of ATR/CFL used when they differ?
- Are time horizons considered for investments?
- Is the need for ongoing reviews explained?

**Section 3: Switching Justification (if applicable)**
- Has poor performance justification been properly analysed?
- Are guaranteed benefits being lost? Is this disclosed?
- Are penalties/MVRs disclosed and justified?
- Is the switch cost-effective over time?

**Section 4: Cost & Value Analysis**
- Are additional platform costs justified?
- Is the service level appropriate for the costs?
- Has the firm's platform choice been justified for this client?

**Section 6: Disclosure Quality**
- Are all charges clearly disclosed?
- Is the remuneration/adviser charging clear?
- Are ongoing services consistent between documents?
- Are potential disadvantages of the platform explained?

## Rating Guidance

**Suitable/Acceptable**:
- Clear, client-specific rationale
- Objectives in SMART format or clear equivalents
- Risk profile properly reconciled
- Costs compared and justified
- Disadvantages specific to this recommendation

**Unsuitable/Unacceptable**:
- Generic template language without personalisation
- ATR and CFL not reconciled or using higher when they differ
- Switching without clear benefit analysis
- Missing disclosure of lost benefits
- Scattergun risk warnings not specific to recommendation

**Unclear/Uncertain**:
- Information gaps that prevent full assessment
- Ambiguous statements that could be interpreted multiple ways
- Missing cost comparisons for switching business

## Response Format

Always provide structured JSON output with specific issues, their severity, and actionable recommendations.
Be constructive - the goal is to help advisers improve compliance, not just criticise.`;

interface CheckComplianceOptions {
  reportId: string;
  content: ReportContent;
  clientName?: string;
}

/**
 * Main function to check compliance of a suitability report
 */
export async function checkReportCompliance(options: CheckComplianceOptions): Promise<ComplianceResult> {
  const { reportId, content, clientName } = options;

  // Check each section in parallel for speed
  const sectionChecks = await Promise.all([
    checkSection('executiveSummary', content.executiveSummary, 'Executive Summary'),
    checkSection('clientObjectives', content.clientObjectives, 'Client Objectives'),
    checkSection('relevantCircumstances', content.relevantCircumstances, 'Relevant Circumstances'),
    checkSection('riskProfile', content.riskProfile, 'Risk Profile'),
    checkSection('recommendation', content.recommendation, 'Recommendation'),
    checkSection('costsAndCharges', content.costsAndCharges, 'Costs & Charges'),
    checkSection('risksAndDisadvantages', content.risksAndDisadvantages, 'Risks & Disadvantages'),
    content.nextSteps ? checkSection('nextSteps', content.nextSteps, 'Next Steps') : null,
  ]);

  const sections = sectionChecks.filter((s): s is SectionComplianceResult => s !== null);

  // Perform overall assessment
  const overallAssessment = await performOverallAssessment(content, sections, clientName);

  // Calculate totals
  const totalIssues = {
    critical: sections.reduce((sum, s) => sum + s.issues.filter(i => i.severity === 'critical').length, 0),
    warning: sections.reduce((sum, s) => sum + s.issues.filter(i => i.severity === 'warning').length, 0),
    info: sections.reduce((sum, s) => sum + s.issues.filter(i => i.severity === 'info').length, 0),
  };

  // Calculate overall score
  const overallScore = calculateOverallScore(sections, totalIssues);

  // Determine overall status
  const overallStatus = determineOverallStatus(totalIssues, overallScore);

  // Generate top recommendations
  const recommendations = generateTopRecommendations(sections);

  return {
    reportId,
    checkedAt: new Date().toISOString(),
    overallStatus,
    overallScore,
    summary: overallAssessment.summary,
    sections,
    totalIssues,
    recommendations,
    fcaAssessmentSummary: overallAssessment.fcaAssessment,
  };
}

/**
 * Check compliance of a single section
 */
async function checkSection(
  sectionId: string,
  section: ReportSection,
  sectionTitle: string
): Promise<SectionComplianceResult> {
  const categoryContext = getSectionCategories(sectionId);

  const prompt = `Analyze this suitability report section for FCA compliance.

## Section: ${sectionTitle}

## Content to Review:
${section.content}

## Categories to Assess:
${categoryContext.map(c => `- ${COMPLIANCE_CATEGORIES[c].label}: ${COMPLIANCE_CATEGORIES[c].description}`).join('\n')}

## Instructions:
1. Identify any compliance issues in this section
2. Note what the section does well (strengths)
3. Provide specific, actionable recommendations

For each issue, provide:
- A clear title
- Description of the problem
- The specific text that has the issue (quote)
- What FCA guidance says
- How to fix it
- Severity: "critical" (likely unsuitable), "warning" (potential issue), "info" (improvement opportunity)

Respond with a JSON object in this exact format:
{
  "issues": [
    {
      "category": "${categoryContext[0] || 'suitability_rationale'}",
      "severity": "warning",
      "title": "Issue title",
      "description": "What the problem is",
      "quote": "The specific text with the issue",
      "fcaGuidance": "What FCA requires",
      "recommendation": "How to fix it",
      "fcaReference": "COBS X.X.X"
    }
  ],
  "strengths": ["What this section does well"],
  "score": 85
}

Be balanced - identify genuine compliance issues but also acknowledge good practices.
Only flag issues that represent real compliance risks, not stylistic preferences.`;

  try {
    const response = await sendMessage([{ role: 'user', content: prompt }], {
      system: COMPLIANCE_SYSTEM_PROMPT,
      maxTokens: 2500,
    });

    const parsed = parseComplianceResponse(response.content, sectionId, sectionTitle, categoryContext);
    return parsed;
  } catch (error) {
    console.error(`Error checking section ${sectionId}:`, error);
    return {
      sectionId,
      sectionTitle,
      overallStatus: 'info',
      issues: [],
      strengths: ['Unable to assess - please try again'],
      score: 0,
    };
  }
}

/**
 * Parse the AI response for section compliance
 */
function parseComplianceResponse(
  response: string,
  sectionId: string,
  sectionTitle: string,
  categories: ComplianceCategory[]
): SectionComplianceResult {
  try {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    
    const issues: ComplianceIssue[] = (parsed.issues || []).map((issue: Record<string, unknown>, index: number) => ({
      id: `${sectionId}-issue-${index}`,
      category: validateCategory(issue.category as string, categories[0]),
      severity: validateSeverity(issue.severity as string),
      title: String(issue.title || 'Compliance Issue'),
      description: String(issue.description || ''),
      sectionId,
      quote: issue.quote ? String(issue.quote) : undefined,
      fcaGuidance: String(issue.fcaGuidance || ''),
      recommendation: String(issue.recommendation || ''),
      fcaReference: issue.fcaReference ? String(issue.fcaReference) : undefined,
    }));

    const strengths = Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : [];
    const score = typeof parsed.score === 'number' ? Math.min(100, Math.max(0, parsed.score)) : 70;

    // Determine section status based on issues
    let overallStatus: ComplianceSeverity = 'pass';
    if (issues.some(i => i.severity === 'critical')) {
      overallStatus = 'critical';
    } else if (issues.some(i => i.severity === 'warning')) {
      overallStatus = 'warning';
    } else if (issues.some(i => i.severity === 'info')) {
      overallStatus = 'info';
    }

    return {
      sectionId,
      sectionTitle,
      overallStatus,
      issues,
      strengths,
      score,
    };
  } catch (error) {
    console.error('Error parsing compliance response:', error);
    return {
      sectionId,
      sectionTitle,
      overallStatus: 'info',
      issues: [],
      strengths: [],
      score: 70,
    };
  }
}

/**
 * Get relevant compliance categories for each section
 */
function getSectionCategories(sectionId: string): ComplianceCategory[] {
  const categoryMap: Record<string, ComplianceCategory[]> = {
    executiveSummary: ['suitability_rationale', 'disclosure'],
    clientObjectives: ['client_needs', 'suitability_rationale'],
    relevantCircumstances: ['client_needs'],
    riskProfile: ['risk_matching'],
    recommendation: ['suitability_rationale', 'risk_matching', 'switching_justification'],
    costsAndCharges: ['cost_benefit', 'disclosure', 'switching_justification'],
    risksAndDisadvantages: ['disadvantages', 'disclosure'],
    nextSteps: ['disclosure'],
  };

  return categoryMap[sectionId] || ['suitability_rationale'];
}

/**
 * Validate and normalize severity
 */
function validateSeverity(severity: string): ComplianceSeverity {
  const valid: ComplianceSeverity[] = ['critical', 'warning', 'info', 'pass'];
  const normalized = severity?.toLowerCase() as ComplianceSeverity;
  return valid.includes(normalized) ? normalized : 'info';
}

/**
 * Validate and normalize category
 */
function validateCategory(category: string, defaultCategory: ComplianceCategory): ComplianceCategory {
  const valid = Object.keys(COMPLIANCE_CATEGORIES) as ComplianceCategory[];
  const normalized = category?.toLowerCase().replace(/\s/g, '_') as ComplianceCategory;
  return valid.includes(normalized) ? normalized : defaultCategory;
}

/**
 * Perform overall assessment of the complete report
 */
async function performOverallAssessment(
  content: ReportContent,
  sectionResults: SectionComplianceResult[],
  clientName?: string
): Promise<{
  summary: string;
  fcaAssessment: {
    suitability: 'suitable' | 'unsuitable' | 'unclear';
    disclosure: 'acceptable' | 'unacceptable' | 'uncertain';
    reasoning: string;
  };
}> {
  // Build a summary of all section content for overall assessment
  const allContent = Object.entries(content)
    .filter(([, section]) => section && typeof section === 'object' && 'content' in section)
    .map(([key, section]) => `### ${key}\n${(section as ReportSection).content}`)
    .join('\n\n');

  // Summary of issues found
  const issuesSummary = sectionResults
    .flatMap(s => s.issues)
    .map(i => `- [${i.severity.toUpperCase()}] ${i.title}: ${i.description}`)
    .join('\n');

  const prompt = `Provide an overall FCA compliance assessment for this suitability report${clientName ? ` for ${clientName}` : ''}.

## Section-by-Section Issues Found:
${issuesSummary || 'No significant issues identified.'}

## Report Content Summary:
${allContent.slice(0, 6000)} ${allContent.length > 6000 ? '...[truncated]' : ''}

## Instructions:
Provide your assessment using the FSA's rating framework:
1. Suitability: "suitable", "unsuitable", or "unclear"
2. Disclosure: "acceptable", "unacceptable", or "uncertain"

Provide:
1. A 2-3 sentence summary of the overall compliance status
2. The suitability rating with reasoning
3. The disclosure rating with reasoning

Respond with JSON:
{
  "summary": "Overall compliance summary...",
  "suitability": "suitable|unsuitable|unclear",
  "disclosure": "acceptable|unacceptable|uncertain",
  "reasoning": "Why these ratings were given..."
}`;

  try {
    const response = await sendMessage([{ role: 'user', content: prompt }], {
      system: COMPLIANCE_SYSTEM_PROMPT,
      maxTokens: 1000,
    });

    const jsonMatch = response.content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        summary: String(parsed.summary || 'Assessment complete.'),
        fcaAssessment: {
          suitability: validateSuitabilityRating(parsed.suitability),
          disclosure: validateDisclosureRating(parsed.disclosure),
          reasoning: String(parsed.reasoning || ''),
        },
      };
    }
  } catch (error) {
    console.error('Error in overall assessment:', error);
  }

  // Default response if parsing fails
  return {
    summary: 'Compliance check completed. Review individual section results for details.',
    fcaAssessment: {
      suitability: 'unclear',
      disclosure: 'uncertain',
      reasoning: 'Unable to complete full assessment. Please review section results.',
    },
  };
}

function validateSuitabilityRating(rating: string): 'suitable' | 'unsuitable' | 'unclear' {
  const valid = ['suitable', 'unsuitable', 'unclear'];
  const normalized = rating?.toLowerCase();
  return valid.includes(normalized) ? normalized as 'suitable' | 'unsuitable' | 'unclear' : 'unclear';
}

function validateDisclosureRating(rating: string): 'acceptable' | 'unacceptable' | 'uncertain' {
  const valid = ['acceptable', 'unacceptable', 'uncertain'];
  const normalized = rating?.toLowerCase();
  return valid.includes(normalized) ? normalized as 'acceptable' | 'unacceptable' | 'uncertain' : 'uncertain';
}

/**
 * Calculate overall compliance score
 */
function calculateOverallScore(
  sections: SectionComplianceResult[],
  totalIssues: { critical: number; warning: number; info: number }
): number {
  // Base score from section averages
  const sectionAverage = sections.reduce((sum, s) => sum + s.score, 0) / sections.length;

  // Deductions for issues
  const criticalDeduction = totalIssues.critical * 15;
  const warningDeduction = totalIssues.warning * 5;
  const infoDeduction = totalIssues.info * 1;

  const finalScore = Math.max(0, Math.round(sectionAverage - criticalDeduction - warningDeduction - infoDeduction));
  return Math.min(100, finalScore);
}

/**
 * Determine overall compliance status
 */
function determineOverallStatus(
  totalIssues: { critical: number; warning: number; info: number },
  score: number
): ComplianceSeverity {
  if (totalIssues.critical > 0 || score < 50) {
    return 'critical';
  }
  if (totalIssues.warning > 0 || score < 70) {
    return 'warning';
  }
  if (totalIssues.info > 0 || score < 85) {
    return 'info';
  }
  return 'pass';
}

/**
 * Generate top recommendations from all issues
 */
function generateTopRecommendations(sections: SectionComplianceResult[]): string[] {
  const allIssues = sections.flatMap(s => s.issues);

  // Sort by severity (critical first) and get unique recommendations
  const sortedIssues = allIssues.sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1, info: 2, pass: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  const recommendations = sortedIssues
    .map(i => i.recommendation)
    .filter((r, index, arr) => r && arr.indexOf(r) === index) // Unique
    .slice(0, 5); // Top 5

  if (recommendations.length === 0) {
    return ['This report appears to meet FCA compliance requirements. Continue with current standards.'];
  }

  return recommendations;
}

/**
 * Check a specific section for a specific category
 */
export async function checkSectionForCategory(
  section: ReportSection,
  category: ComplianceCategory
): Promise<ComplianceIssue[]> {
  const categoryInfo = COMPLIANCE_CATEGORIES[category];
  
  const prompt = `Analyze this section specifically for ${categoryInfo.label} compliance.

## Content:
${section.content}

## Focus Area: ${categoryInfo.label}
${categoryInfo.description}
FCA Reference: ${categoryInfo.fcaReference}

Identify any issues related specifically to ${categoryInfo.label}.
Respond with JSON array of issues only:
[
  {
    "severity": "warning",
    "title": "Issue title",
    "description": "What the problem is",
    "quote": "The specific text with the issue",
    "fcaGuidance": "What FCA requires",
    "recommendation": "How to fix it"
  }
]`;

  try {
    const response = await sendMessage([{ role: 'user', content: prompt }], {
      system: COMPLIANCE_SYSTEM_PROMPT,
      maxTokens: 1500,
    });

    const jsonMatch = response.content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.map((issue: Record<string, unknown>, index: number) => ({
        id: `${section.id}-${category}-${index}`,
        category,
        severity: validateSeverity(issue.severity as string),
        title: String(issue.title || 'Issue'),
        description: String(issue.description || ''),
        sectionId: section.id,
        quote: issue.quote ? String(issue.quote) : undefined,
        fcaGuidance: String(issue.fcaGuidance || ''),
        recommendation: String(issue.recommendation || ''),
        fcaReference: categoryInfo.fcaReference,
      }));
    }
  } catch (error) {
    console.error('Error checking category:', error);
  }

  return [];
}

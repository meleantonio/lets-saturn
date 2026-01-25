import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { regenerateSection, regenerateSectionWithCascade, GenerateReportOptions, ClientData, RecommendationData, DocumentReference, ComprehensiveAnalysis } from '@/lib/ai/generator';
import { ReportContent, ReviewComment, ReportSection } from '@/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/reports/[id]/regenerate - Regenerate a specific section of the report
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;
    const body = await request.json();
    const { sectionId, additionalContext, reviewComments, incorporateReviewComments } = body;

    // Either sectionId or incorporateReviewComments with reviewComments is required
    if (!sectionId && !incorporateReviewComments) {
      return NextResponse.json(
        { success: false, error: 'Section ID or review comments are required' },
        { status: 400 }
      );
    }

    if (incorporateReviewComments && (!reviewComments || reviewComments.length === 0)) {
      return NextResponse.json(
        { success: false, error: 'Review comments are required when incorporating feedback' },
        { status: 400 }
      );
    }

    // Check for API key
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'ANTHROPIC_API_KEY is not configured' },
        { status: 500 }
      );
    }

    // Get the report with client data and documents
    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        client: {
          include: {
            documents: true,
          },
        },
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, error: 'Report not found' },
        { status: 404 }
      );
    }

    // Parse current content
    const latestVersion = report.versions[0];
    if (!latestVersion) {
      return NextResponse.json(
        { success: false, error: 'No report version found' },
        { status: 404 }
      );
    }

    const currentContent: ReportContent & { _analysis?: ComprehensiveAnalysis } = JSON.parse(latestVersion.content);

    // Parse client profile
    let clientProfile = {};
    try {
      if (report.client.profile) {
        clientProfile = JSON.parse(report.client.profile);
      }
    } catch {
      // Profile parsing failed, use empty object
    }

    // Build client data for the generator
    const clientData: ClientData = {
      name: report.client.name,
      dateOfBirth: report.client.dateOfBirth || undefined,
      profile: clientProfile as ClientData['profile'],
    };

    // Extract recommendation data from the stored analysis (generated when report was created)
    // This ensures we use the original AI-analyzed recommendation, not hardcoded defaults
    const storedAnalysis = currentContent._analysis;
    const primaryRec = storedAnalysis?.recommendations?.find(r => r.priority === 'primary');
    const allRecs = storedAnalysis?.recommendations || [];
    
    const recommendationData: RecommendationData = {
      productType: primaryRec?.productType || 'Unknown',
      provider: primaryRec?.provider || 'Unknown',
      amount: primaryRec?.amount || 0,
      investmentStrategy: primaryRec?.investmentStrategy || 'Unknown',
      riskLevel: primaryRec?.riskLevel || storedAnalysis?.riskAssessment?.effectiveRiskLevel || 'Unknown',
      charges: primaryRec?.charges || {
        platform: 0,
        fund: 0,
        adviser: 0,
        total: 0,
      },
      // Include all recommendations for multi-recommendation reports
      allRecommendations: allRecs,
    };

    // Prepare document references for source citations
    const documents: DocumentReference[] = report.client.documents
      .filter(doc => doc.isParsed && doc.parsedData)
      .map(doc => ({
        id: doc.id,
        filename: doc.filename,
        category: doc.category,
        parsedData: doc.parsedData ? JSON.parse(doc.parsedData) : undefined,
      }));

    // Build options for regeneration
    const options: GenerateReportOptions = {
      client: clientData,
      recommendation: recommendationData,
      adviserName: 'David Thompson',
      firmName: 'Financial Planning Ltd',
      fcaNumber: '123456',
      meetingDate: new Date().toISOString().split('T')[0],
      documents,
    };

    // Section key mapping
    const sectionKeyMap: Record<string, keyof ReportContent> = {
      'executive-summary': 'executiveSummary',
      'client-objectives': 'clientObjectives',
      'relevant-circumstances': 'relevantCircumstances',
      'risk-profile': 'riskProfile',
      'recommendation': 'recommendation',
      'costs-and-charges': 'costsAndCharges',
      'risks-and-disadvantages': 'risksAndDisadvantages',
      'next-steps': 'nextSteps',
      'important-information': 'importantInformation',
    };

    // Reverse mapping from camelCase to kebab-case
    const reverseKeyMap: Record<string, string> = {
      'executiveSummary': 'executive-summary',
      'clientObjectives': 'client-objectives',
      'relevantCircumstances': 'relevant-circumstances',
      'riskProfile': 'risk-profile',
      'recommendation': 'recommendation',
      'costsAndCharges': 'costs-and-charges',
      'risksAndDisadvantages': 'risks-and-disadvantages',
      'nextSteps': 'next-steps',
      'importantInformation': 'important-information',
    };

    let updatedContent: ReportContent = { ...currentContent };
    let changeDescription = '';

    // Handle incorporating review comments
    if (incorporateReviewComments && reviewComments) {
      const typedComments = reviewComments as ReviewComment[];
      
      // Group comments by section
      const commentsBySection: Record<string, ReviewComment[]> = {};
      for (const comment of typedComments) {
        if (!commentsBySection[comment.sectionId]) {
          commentsBySection[comment.sectionId] = [];
        }
        commentsBySection[comment.sectionId].push(comment);
      }

      // Track all sections regenerated (including cascades)
      const allRegeneratedSections: string[] = [];
      const sectionsWithComments = Object.keys(commentsBySection);
      
      // Regenerate each section that has comments WITH cascade to dependent sections
      for (const camelSectionId of sectionsWithComments) {
        const sectionComments = commentsBySection[camelSectionId];
        const kebabSectionId = reverseKeyMap[camelSectionId] || camelSectionId;
        
        // Build context from review comments
        const reviewContext = `
IMPORTANT: The following review comments have been provided for this section. Please incorporate this feedback when regenerating:

${sectionComments.map((c, i) => `
Comment ${i + 1}:
- Sentence: "${c.sentence}"
- Feedback: "${c.comment}"
`).join('\n')}

Please address each comment by:
1. Modifying the relevant sentences according to the feedback
2. Maintaining the overall structure and flow of the section
3. Preserving any factual information that shouldn't change
4. Ensuring the revised content still meets regulatory requirements
`;
        
        // Get the current section content to pass to the regenerator
        const sectionKey = sectionKeyMap[kebabSectionId];
        const existingSection = sectionKey ? (currentContent[sectionKey] as ReportSection | undefined) : undefined;
        const existingContent = existingSection?.content || '';
        
        // Use cascade regeneration to update this section AND all dependent sections
        const { updatedSections, sectionsRegenerated } = await regenerateSectionWithCascade(
          kebabSectionId,
          options,
          reviewContext,
          existingContent,
          updatedContent  // Use the running updated content so cascades see previous updates
        );
        
        // Merge all updated sections
        updatedContent = { ...updatedContent, ...updatedSections } as ReportContent;
        
        // Track which sections were regenerated (avoid duplicates)
        for (const secId of sectionsRegenerated) {
          if (!allRegeneratedSections.includes(secId)) {
            allRegeneratedSections.push(secId);
          }
        }
      }

      // Build a descriptive change message
      const cascadedCount = allRegeneratedSections.length - sectionsWithComments.length;
      if (cascadedCount > 0) {
        changeDescription = `Incorporated ${typedComments.length} review comment(s) in ${sectionsWithComments.length} section(s), regenerated ${cascadedCount} additional section(s) for consistency. Total sections updated: ${allRegeneratedSections.join(', ')}`;
      } else {
        changeDescription = `Incorporated ${typedComments.length} review comment(s) across ${sectionsWithComments.length} section(s)`;
      }
    } else {
      // Single section regeneration (original flow)
      const sectionKey = sectionKeyMap[sectionId];
      if (!sectionKey) {
        return NextResponse.json(
          { success: false, error: `Unknown section: ${sectionId}` },
          { status: 400 }
        );
      }
      
      // Get existing content if available for context
      const existingSection = currentContent[sectionKey] as ReportSection | undefined;
      const existingContent = existingSection?.content;
      
      const regeneratedSection = await regenerateSection(sectionId, options, additionalContext, existingContent);

      updatedContent = {
        ...currentContent,
        [sectionKey]: regeneratedSection,
      };

      changeDescription = `Regenerated section: ${regeneratedSection.title}`;
    }

    // Create a new version
    const newVersion = report.currentVersion + 1;

    await prisma.$transaction([
      prisma.reportVersion.create({
        data: {
          reportId: id,
          version: newVersion,
          content: JSON.stringify(updatedContent),
          changes: changeDescription,
          createdBy: 'AI Generator',
        },
      }),
      prisma.report.update({
        where: { id },
        data: {
          currentVersion: newVersion,
        },
      }),
    ]);

    // Fetch and return the updated report
    const updatedReport = await prisma.report.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    const latestContent = updatedReport?.versions[0]?.content
      ? JSON.parse(updatedReport.versions[0].content)
      : null;

    return NextResponse.json({
      success: true,
      data: {
        ...updatedReport,
        content: latestContent,
        message: changeDescription,
      },
    });
  } catch (error) {
    console.error('Error regenerating section:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to regenerate section' 
      },
      { status: 500 }
    );
  }
}

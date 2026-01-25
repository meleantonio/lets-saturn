'use client';

import { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp,
  Shield,
  BookOpen,
  Lightbulb,
  TrendingUp,
  FileText,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  ComplianceResult, 
  ComplianceIssue, 
  SectionComplianceResult,
  COMPLIANCE_SEVERITY,
  COMPLIANCE_CATEGORIES,
  ComplianceSeverity
} from '@/types';

interface ComplianceSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  complianceResult: ComplianceResult | null;
  loading?: boolean;
  selectedSectionId?: string | null;
  onSectionSelect?: (sectionId: string) => void;
}

// Icon mapping for severity levels
const SeverityIcon = ({ severity, className }: { severity: ComplianceSeverity; className?: string }) => {
  const iconClass = className || 'h-4 w-4';
  switch (severity) {
    case 'critical':
      return <AlertTriangle className={`${iconClass} text-red-500`} />;
    case 'warning':
      return <AlertCircle className={`${iconClass} text-yellow-500`} />;
    case 'info':
      return <Info className={`${iconClass} text-blue-500`} />;
    case 'pass':
      return <CheckCircle className={`${iconClass} text-green-500`} />;
    default:
      return <Info className={`${iconClass} text-gray-500`} />;
  }
};

export function ComplianceSidebar({
  isOpen,
  onClose,
  complianceResult,
  loading = false,
  selectedSectionId,
  onSectionSelect,
}: ComplianceSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'overview' | 'issues' | 'sections'>('overview');

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  if (!isOpen) return null;

  // Get section-specific issues if a section is selected
  const selectedSectionResult = selectedSectionId && complianceResult
    ? complianceResult.sections.find(s => s.sectionId === selectedSectionId)
    : null;

  return (
    <div className="fixed right-0 top-0 h-full w-[480px] bg-background border-l shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-blue-600" />
          <div>
            <h2 className="font-semibold text-lg">FCA Compliance Check</h2>
            <p className="text-sm text-muted-foreground">
              {selectedSectionResult ? selectedSectionResult.sectionTitle : 'Report Analysis'}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-muted-foreground">Analyzing report for FCA compliance...</p>
            <p className="text-sm text-muted-foreground">This may take a moment</p>
          </div>
        </div>
      )}

      {/* No Results State */}
      {!loading && !complianceResult && (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center space-y-4">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground" />
            <div>
              <h3 className="font-medium">No Compliance Check Run</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Click the &ldquo;Check Compliance&rdquo; button to analyze this report against FCA guidelines.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Results Content */}
      {!loading && complianceResult && (
        <>
          {/* Tab Navigation */}
          <div className="flex border-b px-4">
            <button
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'overview' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'issues' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setActiveTab('issues')}
            >
              Issues ({complianceResult.totalIssues.critical + complianceResult.totalIssues.warning + complianceResult.totalIssues.info})
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'sections' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setActiveTab('sections')}
            >
              Sections
            </button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <OverviewTab 
                  result={complianceResult} 
                  selectedSection={selectedSectionResult}
                />
              )}

              {/* Issues Tab */}
              {activeTab === 'issues' && (
                <IssuesTab 
                  result={complianceResult}
                  selectedSection={selectedSectionResult}
                  expandedSections={expandedSections}
                  toggleSection={toggleSection}
                  onSectionSelect={onSectionSelect}
                />
              )}

              {/* Sections Tab */}
              {activeTab === 'sections' && (
                <SectionsTab 
                  sections={complianceResult.sections}
                  selectedSectionId={selectedSectionId}
                  onSectionSelect={onSectionSelect}
                />
              )}
            </div>
          </ScrollArea>

          {/* Footer */}
          <div className="p-4 border-t bg-muted/30">
            <p className="text-xs text-muted-foreground text-center">
              Compliance analysis based on FCA COBS 9 and FSA IAPSD Assessment Template.
              <br />
              This is an AI-assisted review — human oversight is required.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ 
  result, 
  selectedSection 
}: { 
  result: ComplianceResult; 
  selectedSection?: SectionComplianceResult | null;
}) {
  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <div className="text-center">
        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full border-4 ${
          result.overallScore >= 80 ? 'border-green-500 text-green-600' :
          result.overallScore >= 60 ? 'border-yellow-500 text-yellow-600' :
          'border-red-500 text-red-600'
        }`}>
          <span className="text-2xl font-bold">{result.overallScore}</span>
        </div>
        <p className="text-sm text-muted-foreground mt-2">Compliance Score</p>
      </div>

      {/* FCA Assessment Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            FCA Assessment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Suitability:</span>
            <Badge className={
              result.fcaAssessmentSummary.suitability === 'suitable' 
                ? 'bg-green-100 text-green-800' 
                : result.fcaAssessmentSummary.suitability === 'unsuitable'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-yellow-100 text-yellow-800'
            }>
              {result.fcaAssessmentSummary.suitability.charAt(0).toUpperCase() + 
               result.fcaAssessmentSummary.suitability.slice(1)}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Disclosure:</span>
            <Badge className={
              result.fcaAssessmentSummary.disclosure === 'acceptable' 
                ? 'bg-green-100 text-green-800' 
                : result.fcaAssessmentSummary.disclosure === 'unacceptable'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-yellow-100 text-yellow-800'
            }>
              {result.fcaAssessmentSummary.disclosure.charAt(0).toUpperCase() + 
               result.fcaAssessmentSummary.disclosure.slice(1)}
            </Badge>
          </div>
          {result.fcaAssessmentSummary.reasoning && (
            <p className="text-xs text-muted-foreground mt-2">
              {result.fcaAssessmentSummary.reasoning}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Issue Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Issue Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span className="text-lg font-bold">{result.totalIssues.critical}</span>
              </div>
              <p className="text-xs text-muted-foreground">Critical</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <AlertCircle className="h-4 w-4 text-yellow-500" />
                <span className="text-lg font-bold">{result.totalIssues.warning}</span>
              </div>
              <p className="text-xs text-muted-foreground">Warning</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <Info className="h-4 w-4 text-blue-500" />
                <span className="text-lg font-bold">{result.totalIssues.info}</span>
              </div>
              <p className="text-xs text-muted-foreground">Info</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{result.summary}</p>
        </CardContent>
      </Card>

      {/* Top Recommendations */}
      {result.recommendations.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Top Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <Badge variant="outline" className="mt-0.5 shrink-0 text-xs">
                    {index + 1}
                  </Badge>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Selected Section Details */}
      {selectedSection && (
        <>
          <Separator />
          <div>
            <h3 className="font-medium text-sm mb-3 flex items-center gap-2">
              <SeverityIcon severity={selectedSection.overallStatus} />
              {selectedSection.sectionTitle}
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span>Section Score:</span>
                <Badge variant="outline">{selectedSection.score}/100</Badge>
              </div>
              {selectedSection.strengths.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-green-600 mb-1">Strengths:</p>
                  <ul className="text-xs space-y-1">
                    {selectedSection.strengths.map((strength, i) => (
                      <li key={i} className="flex items-start gap-1">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 shrink-0" />
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Issues Tab Component
function IssuesTab({ 
  result,
  selectedSection,
  expandedSections,
  toggleSection,
  onSectionSelect
}: { 
  result: ComplianceResult;
  selectedSection?: SectionComplianceResult | null;
  expandedSections: Set<string>;
  toggleSection: (id: string) => void;
  onSectionSelect?: (sectionId: string) => void;
}) {
  // Get all issues, prioritizing selected section
  const allIssues = selectedSection 
    ? selectedSection.issues 
    : result.sections.flatMap(s => s.issues);

  // Sort by severity
  const sortedIssues = [...allIssues].sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1, info: 2, pass: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  if (sortedIssues.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
        <h3 className="font-medium">No Issues Found</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {selectedSection 
            ? 'This section passes all compliance checks.'
            : 'This report passes all compliance checks.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {selectedSection && (
        <div className="text-sm text-muted-foreground mb-4">
          Showing {sortedIssues.length} issue(s) for {selectedSection.sectionTitle}
        </div>
      )}
      
      {sortedIssues.map((issue) => (
        <IssueCard 
          key={issue.id} 
          issue={issue} 
          expanded={expandedSections.has(issue.id)}
          onToggle={() => toggleSection(issue.id)}
          onSectionClick={onSectionSelect}
        />
      ))}
    </div>
  );
}

// Individual Issue Card
function IssueCard({ 
  issue, 
  expanded, 
  onToggle,
  onSectionClick
}: { 
  issue: ComplianceIssue; 
  expanded: boolean; 
  onToggle: () => void;
  onSectionClick?: (sectionId: string) => void;
}) {
  const severityInfo = COMPLIANCE_SEVERITY[issue.severity];
  const categoryInfo = COMPLIANCE_CATEGORIES[issue.category];

  return (
    <Card className={`overflow-hidden border-l-4 ${
      issue.severity === 'critical' ? 'border-l-red-500' :
      issue.severity === 'warning' ? 'border-l-yellow-500' :
      'border-l-blue-500'
    }`}>
      <button 
        onClick={onToggle}
        className="w-full text-left"
      >
        <CardHeader className="py-3 px-4 flex flex-row items-start justify-between space-y-0 hover:bg-muted/50 transition-colors">
          <div className="flex items-start gap-2">
            <SeverityIcon severity={issue.severity} className="h-5 w-5 mt-0.5" />
            <div>
              <CardTitle className="text-sm font-medium">
                {issue.title}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {categoryInfo?.label || issue.category}
                </Badge>
                <Badge className={`text-xs ${severityInfo.color}`}>
                  {severityInfo.label}
                </Badge>
              </div>
            </div>
          </div>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </CardHeader>
      </button>
      
      {expanded && (
        <CardContent className="pt-0 pb-4 px-4 space-y-3">
          {/* Description */}
          <p className="text-sm">{issue.description}</p>
          
          {/* Quote */}
          {issue.quote && (
            <div className="bg-muted/50 rounded p-2 text-sm italic border-l-2 border-muted-foreground/30">
              &ldquo;{issue.quote}&rdquo;
            </div>
          )}
          
          {/* FCA Guidance */}
          <div className="bg-blue-50 dark:bg-blue-950/30 rounded p-2">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1 flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              FCA Guidance
            </p>
            <p className="text-xs">{issue.fcaGuidance}</p>
            {issue.fcaReference && (
              <p className="text-xs text-muted-foreground mt-1">
                Reference: {issue.fcaReference}
              </p>
            )}
          </div>
          
          {/* Recommendation */}
          <div className="bg-green-50 dark:bg-green-950/30 rounded p-2">
            <p className="text-xs font-medium text-green-700 dark:text-green-400 mb-1 flex items-center gap-1">
              <Lightbulb className="h-3 w-3" />
              Recommendation
            </p>
            <p className="text-xs">{issue.recommendation}</p>
          </div>

          {/* Link to section */}
          {onSectionClick && (
            <Button 
              variant="link" 
              size="sm" 
              className="p-0 h-auto text-xs"
              onClick={() => onSectionClick(issue.sectionId)}
            >
              View in {issue.sectionId.replace(/([A-Z])/g, ' $1').trim()}
              <ExternalLink className="h-3 w-3 ml-1" />
            </Button>
          )}
        </CardContent>
      )}
    </Card>
  );
}

// Sections Tab Component
function SectionsTab({ 
  sections, 
  selectedSectionId,
  onSectionSelect 
}: { 
  sections: SectionComplianceResult[];
  selectedSectionId?: string | null;
  onSectionSelect?: (sectionId: string) => void;
}) {
  return (
    <div className="space-y-2">
      {sections.map((section) => (
        <button
          key={section.sectionId}
          onClick={() => onSectionSelect?.(section.sectionId)}
          className={`w-full text-left p-3 rounded-lg border transition-colors ${
            selectedSectionId === section.sectionId 
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' 
              : 'hover:bg-muted/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SeverityIcon severity={section.overallStatus} />
              <span className="font-medium text-sm">{section.sectionTitle}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {section.score}/100
              </Badge>
              {section.issues.length > 0 && (
                <Badge className={COMPLIANCE_SEVERITY[section.overallStatus].color}>
                  {section.issues.length} issue{section.issues.length !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          </div>
          {section.issues.length > 0 && (
            <div className="mt-2 text-xs text-muted-foreground">
              {section.issues.filter(i => i.severity === 'critical').length > 0 && (
                <span className="text-red-600 mr-2">
                  {section.issues.filter(i => i.severity === 'critical').length} critical
                </span>
              )}
              {section.issues.filter(i => i.severity === 'warning').length > 0 && (
                <span className="text-yellow-600 mr-2">
                  {section.issues.filter(i => i.severity === 'warning').length} warning
                </span>
              )}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}

export default ComplianceSidebar;

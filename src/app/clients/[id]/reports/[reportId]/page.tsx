'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { REPORT_STATUSES, ReportStatus, ReportContent, ReportSection, SentenceRationale, ComplianceResult } from '@/types';
import {
  ArrowLeft,
  Save,
  History,
  Edit,
  Check,
  X,
  ChevronDown,
  Loader2,
  FileText,
  Sparkles,
  Info,
  Shield,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { RecommendationSidebar } from '@/components/reports/RecommendationSidebar';
import { SentenceWithRationale } from '@/components/reports/SentenceWithRationale';
import { ComplianceSidebar } from '@/components/reports/ComplianceSidebar';

interface Report {
  id: string;
  title: string;
  status: string;
  currentVersion: number;
  client: {
    id: string;
    name: string;
  };
  versions: Array<{
    id: string;
    version: number;
    content: string;
    changes: string | null;
    createdBy: string | null;
    createdAt: string;
  }>;
  content: ReportContent;
}

export default function ReportPage({
  params,
}: {
  params: Promise<{ id: string; reportId: string }>;
}) {
  const { id: clientId, reportId } = use(params);
  const router = useRouter();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showVersions, setShowVersions] = useState(false);
  const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null);
  const [sidebarSection, setSidebarSection] = useState<ReportSection | null>(null);
  const [selectedSentence, setSelectedSentence] = useState<SentenceRationale | null>(null);
  
  // Compliance checking state
  const [complianceResult, setComplianceResult] = useState<ComplianceResult | null>(null);
  const [complianceLoading, setComplianceLoading] = useState(false);
  const [showComplianceSidebar, setShowComplianceSidebar] = useState(false);
  const [selectedComplianceSection, setSelectedComplianceSection] = useState<string | null>(null);

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  const fetchReport = async () => {
    try {
      const response = await fetch(`/api/reports/${reportId}`);
      const result = await response.json();
      if (result.success) {
        setReport(result.data);
      }
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: ReportStatus) => {
    if (!report) return;

    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await response.json();
      if (result.success) {
        setReport({ ...report, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const startEditing = (sectionId: string) => {
    if (!report?.content) return;
    const section = report.content[sectionId as keyof ReportContent] as ReportSection;
    if (section) {
      setEditContent(section.content);
      setEditingSection(sectionId);
    }
  };

  const cancelEditing = () => {
    setEditingSection(null);
    setEditContent('');
  };

  const saveSection = async () => {
    if (!report || !editingSection) return;

    setSaving(true);

    try {
      const updatedContent = { ...report.content };
      const section = updatedContent[editingSection as keyof ReportContent] as ReportSection;
      section.content = editContent;
      section.aiGenerated = false;
      section.lastEditedAt = new Date().toISOString();

      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: updatedContent,
          changes: `Edited ${section.title} section`,
        }),
      });

      const result = await response.json();
      if (result.success) {
        await fetchReport();
        setEditingSection(null);
        setEditContent('');
      }
    } catch (error) {
      console.error('Error saving section:', error);
    } finally {
      setSaving(false);
    }
  };

  const regenerateSection = async (sectionId: string) => {
    if (!report) return;

    // Map the display section ID to the API section ID format
    const sectionIdMap: Record<string, string> = {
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

    const apiSectionId = sectionIdMap[sectionId] || sectionId;
    setRegeneratingSection(sectionId);

    try {
      const response = await fetch(`/api/reports/${reportId}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionId: apiSectionId,
        }),
      });

      const result = await response.json();
      if (result.success) {
        await fetchReport();
      } else {
        alert(result.error || 'Failed to regenerate section');
      }
    } catch (error) {
      console.error('Error regenerating section:', error);
      alert('Failed to regenerate section');
    } finally {
      setRegeneratingSection(null);
    }
  };

  const hasReasoningOrCitations = (section: ReportSection) => {
    return (
      section.reasoning ||
      (section.citations && section.citations.length > 0) ||
      (section.sentenceRationales && section.sentenceRationales.length > 0)
    );
  };

  const handleSentenceClick = (rationale: SentenceRationale, section: ReportSection) => {
    setSelectedSentence(rationale);
    setSidebarSection(section);
  };

  // Run compliance check
  const runComplianceCheck = async () => {
    setComplianceLoading(true);
    setShowComplianceSidebar(true);
    setSidebarSection(null); // Close reasoning sidebar if open
    
    try {
      const response = await fetch(`/api/reports/${reportId}/compliance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      const result = await response.json();
      if (result.success) {
        setComplianceResult(result.data);
      } else {
        alert(result.error || 'Failed to run compliance check');
      }
    } catch (error) {
      console.error('Error running compliance check:', error);
      alert('Failed to run compliance check');
    } finally {
      setComplianceLoading(false);
    }
  };

  // Handle section selection from compliance sidebar
  const handleComplianceSectionSelect = (sectionId: string) => {
    setSelectedComplianceSection(sectionId);
    // Scroll to the section in the report
    const element = document.getElementById(`section-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Get compliance status icon for a section
  const getSectionComplianceStatus = (sectionId: string) => {
    if (!complianceResult) return null;
    const sectionResult = complianceResult.sections.find(s => s.sectionId === sectionId);
    if (!sectionResult) return null;
    
    const criticalCount = sectionResult.issues.filter(i => i.severity === 'critical').length;
    const warningCount = sectionResult.issues.filter(i => i.severity === 'warning').length;
    
    if (criticalCount > 0) {
      return { icon: AlertTriangle, color: 'text-red-500', count: criticalCount };
    }
    if (warningCount > 0) {
      return { icon: AlertCircle, color: 'text-yellow-500', count: warningCount };
    }
    if (sectionResult.issues.length > 0) {
      return { icon: Info, color: 'text-blue-500', count: sectionResult.issues.length };
    }
    return { icon: CheckCircle, color: 'text-green-500', count: 0 };
  };

  const renderSection = (sectionId: string, section: ReportSection) => {
    const isEditing = editingSection === sectionId;
    const isRegenerating = regeneratingSection === sectionId;
    const hasDetails = hasReasoningOrCitations(section);
    const complianceStatus = getSectionComplianceStatus(sectionId);

    return (
      <Card 
        key={sectionId} 
        id={`section-${sectionId}`}
        className={`mb-4 transition-all ${
          selectedComplianceSection === sectionId 
            ? 'ring-2 ring-blue-500 ring-offset-2' 
            : ''
        }`}
      >
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              {section.title}
              {section.aiGenerated && (
                <Badge variant="outline" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI Generated
                </Badge>
              )}
              {hasDetails && (
                <Badge 
                  variant="secondary" 
                  className="text-xs cursor-pointer hover:bg-secondary/80 transition-colors"
                  onClick={() => {
                    setShowComplianceSidebar(false);
                    setSidebarSection(section);
                  }}
                >
                  <Info className="h-3 w-3 mr-1" />
                  View Reasoning
                </Badge>
              )}
              {/* Compliance status indicator */}
              {complianceStatus && (
                <Badge 
                  variant="outline" 
                  className={`text-xs cursor-pointer hover:bg-secondary/80 transition-colors ${complianceStatus.color}`}
                  onClick={() => {
                    setSidebarSection(null);
                    setShowComplianceSidebar(true);
                    setSelectedComplianceSection(sectionId);
                  }}
                  title={`${complianceStatus.count} compliance issue(s)`}
                >
                  <complianceStatus.icon className="h-3 w-3 mr-1" />
                  {complianceStatus.count > 0 ? complianceStatus.count : 'Pass'}
                </Badge>
              )}
            </CardTitle>
            {!isEditing && (
              <div className="flex items-center gap-1">
                {hasDetails && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarSection(section)}
                    title="View reasoning and sources"
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  >
                    <Info className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => regenerateSection(sectionId)}
                  disabled={isRegenerating}
                  title="Regenerate with AI"
                >
                  {isRegenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => startEditing(sectionId)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-3">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={15}
                className="font-mono text-sm"
              />
              <div className="flex gap-2">
                <Button onClick={saveSection} disabled={saving} size="sm">
                  {saving ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4 mr-2" />
                  )}
                  Save
                </Button>
                <Button variant="outline" onClick={cancelEditing} size="sm">
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <SentenceWithRationale
              content={section.content}
              sentenceRationales={section.sentenceRationales}
              onSentenceClick={(rationale) => handleSentenceClick(rationale, section)}
            />
          )}
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="container mx-auto py-8 text-center">
        <p>Report not found</p>
      </div>
    );
  }

  const status = REPORT_STATUSES[report.status as ReportStatus] || REPORT_STATUSES.draft;

  const sections: Array<[string, ReportSection]> = report.content
    ? [
        ['executiveSummary', report.content.executiveSummary],
        ['clientObjectives', report.content.clientObjectives],
        ['relevantCircumstances', report.content.relevantCircumstances],
        ['riskProfile', report.content.riskProfile],
        ['recommendation', report.content.recommendation],
        ['costsAndCharges', report.content.costsAndCharges],
        ['risksAndDisadvantages', report.content.risksAndDisadvantages],
        ['nextSteps', report.content.nextSteps],
        ...(report.content.importantInformation
          ? [['importantInformation', report.content.importantInformation] as [string, ReportSection]]
          : []),
      ].filter(([, section]) => section) as Array<[string, ReportSection]>
    : [];

  const sidebarOpen = sidebarSection || showComplianceSidebar;

  return (
    <div className={`container mx-auto py-8 px-4 transition-all duration-300 ${sidebarOpen ? 'pr-[500px]' : ''}`}>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href={`/clients/${clientId}`}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6" />
            <h1 className="text-xl font-bold">{report.title}</h1>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Badge className={`${status.color} cursor-pointer`}>
                  {status.label}
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Badge>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.entries(REPORT_STATUSES).map(([key, value]) => (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => handleStatusChange(key as ReportStatus)}
                  >
                    {value.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <p className="text-sm text-muted-foreground">
            For {report.client.name} • Version {report.currentVersion}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant={complianceResult ? 'outline' : 'default'}
            onClick={runComplianceCheck}
            disabled={complianceLoading}
            className={complianceResult ? '' : 'bg-blue-600 hover:bg-blue-700'}
          >
            {complianceLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Shield className="h-4 w-4 mr-2" />
            )}
            {complianceResult ? 'Re-check Compliance' : 'Check Compliance'}
          </Button>
          {complianceResult && !showComplianceSidebar && (
            <Button 
              variant="outline" 
              onClick={() => {
                setSidebarSection(null);
                setShowComplianceSidebar(true);
              }}
            >
              <Shield className="h-4 w-4 mr-2" />
              View Results
              {complianceResult.totalIssues.critical > 0 && (
                <Badge className="ml-2 bg-red-100 text-red-800">
                  {complianceResult.totalIssues.critical}
                </Badge>
              )}
            </Button>
          )}
          <Button variant="outline" onClick={() => setShowVersions(true)}>
            <History className="h-4 w-4 mr-2" />
            History ({report.versions.length})
          </Button>
        </div>
      </div>

      {/* Report Content */}
      <Tabs defaultValue="edit" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="edit">Edit</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="edit">
          {sections.map(([id, section]) => renderSection(id, section))}
        </TabsContent>

        <TabsContent value="preview">
          <Card>
            <CardContent className="py-8 px-12">
              <div className="max-w-3xl mx-auto">
                <h1 className="text-2xl font-bold text-center mb-2">SUITABILITY REPORT</h1>
                <p className="text-center text-muted-foreground mb-8">
                  Client: {report.client.name}
                </p>

                {sections.map(([id, section]) => (
                  <div key={id} className="mb-8">
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <ReactMarkdown>{section.content}</ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Version History Dialog */}
      <Dialog open={showVersions} onOpenChange={setShowVersions}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Version History</DialogTitle>
            <DialogDescription>
              View and restore previous versions of this report
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-96 overflow-y-auto">
            {report.versions.map((version) => (
              <div
                key={version.id}
                className="flex items-center justify-between py-3 border-b last:border-0"
              >
                <div>
                  <div className="font-medium">Version {version.version}</div>
                  <div className="text-sm text-muted-foreground">
                    {version.changes || 'No description'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {version.createdBy} • {new Date(version.createdAt).toLocaleString()}
                  </div>
                </div>
                {version.version === report.currentVersion && (
                  <Badge>Current</Badge>
                )}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVersions(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Recommendation Reasoning Sidebar */}
      {sidebarSection && (
        <RecommendationSidebar
          isOpen={!!sidebarSection}
          onClose={() => {
            setSidebarSection(null);
            setSelectedSentence(null);
          }}
          sectionTitle={sidebarSection.title}
          reasoning={sidebarSection.reasoning}
          citations={sidebarSection.citations}
          selectedSentence={selectedSentence}
          clientId={clientId}
        />
      )}

      {/* Compliance Sidebar */}
      <ComplianceSidebar
        isOpen={showComplianceSidebar}
        onClose={() => {
          setShowComplianceSidebar(false);
          setSelectedComplianceSection(null);
        }}
        complianceResult={complianceResult}
        loading={complianceLoading}
        selectedSectionId={selectedComplianceSection}
        onSectionSelect={handleComplianceSectionSelect}
      />
    </div>
  );
}

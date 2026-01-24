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
import { REPORT_STATUSES, ReportStatus, ReportContent, ReportSection, SentenceRationale } from '@/types';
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
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { RecommendationSidebar } from '@/components/reports/RecommendationSidebar';
import { SentenceWithRationale } from '@/components/reports/SentenceWithRationale';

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

  const renderSection = (sectionId: string, section: ReportSection) => {
    const isEditing = editingSection === sectionId;
    const isRegenerating = regeneratingSection === sectionId;
    const hasDetails = hasReasoningOrCitations(section);

    return (
      <Card key={sectionId} className="mb-4">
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
                  onClick={() => setSidebarSection(section)}
                >
                  <Info className="h-3 w-3 mr-1" />
                  View Reasoning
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

  return (
    <div className="container mx-auto py-8 px-4">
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
        <Button variant="outline" onClick={() => setShowVersions(true)}>
          <History className="h-4 w-4 mr-2" />
          History ({report.versions.length})
        </Button>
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
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => {
              setSidebarSection(null);
              setSelectedSentence(null);
            }}
          />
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
        </>
      )}
    </div>
  );
}

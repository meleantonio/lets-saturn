'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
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
import { REPORT_STATUSES, ReportStatus, ReportContent, ReportSection, SentenceRationale, ReviewComment } from '@/types';
import {
  ArrowLeft,
  History,
  Edit,
  Check,
  X,
  ChevronDown,
  Loader2,
  FileText,
  Sparkles,
  Info,
  Eye,
  MessageSquareText,
  MessageSquare,
  Wand2,
  Trash2,
  GitCompare,
  Download,
  Mail,
  Send,
  CheckCircle2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { RecommendationSidebar } from '@/components/reports/RecommendationSidebar';
import { SentenceWithRationale, ViewMode } from '@/components/reports/SentenceWithRationale';
import { ReviewCommentPopover } from '@/components/reports/ReviewCommentPopover';
import { VersionDiffView } from '@/components/reports/VersionDiffView';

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
  
  // New state for view mode and review functionality
  const [viewMode, setViewMode] = useState<ViewMode>('view');
  const [reviewComments, setReviewComments] = useState<ReviewComment[]>([]);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [pendingCommentSentence, setPendingCommentSentence] = useState<{ text: string; id: string; sectionId: string } | null>(null);
  const [incorporatingComments, setIncorporatingComments] = useState(false);
  const [showDiffView, setShowDiffView] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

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

  // Handle adding review comments
  const handleAddComment = (sentenceText: string, sentenceId: string, sectionId: string) => {
    setPendingCommentSentence({ text: sentenceText, id: sentenceId, sectionId });
    setCommentDialogOpen(true);
  };

  const handleSubmitComment = (comment: string) => {
    if (!pendingCommentSentence) return;

    const newComment: ReviewComment = {
      id: `comment-${Date.now()}`,
      sentenceId: pendingCommentSentence.id,
      sectionId: pendingCommentSentence.sectionId,
      sentence: pendingCommentSentence.text,
      comment,
      createdAt: new Date().toISOString(),
      resolved: false,
    };

    setReviewComments((prev) => [...prev, newComment]);
    setPendingCommentSentence(null);
  };

  const handleRemoveComment = (commentId: string) => {
    setReviewComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const handleIncorporateComments = async () => {
    if (reviewComments.length === 0) return;

    setIncorporatingComments(true);

    try {
      const response = await fetch(`/api/reports/${reportId}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewComments: reviewComments,
          incorporateReviewComments: true,
        }),
      });

      const result = await response.json();
      if (result.success) {
        await fetchReport();
        setReviewComments([]);
        setViewMode('view');
      } else {
        alert(result.error || 'Failed to incorporate review comments');
      }
    } catch (error) {
      console.error('Error incorporating comments:', error);
      alert('Failed to incorporate review comments');
    } finally {
      setIncorporatingComments(false);
    }
  };

  // Get comments for a specific section
  const getCommentsForSection = (sectionId: string) => {
    return reviewComments.filter((c) => c.sectionId === sectionId);
  };

  // Handle PDF download
  const handleDownloadPdf = async () => {
    if (!report) return;
    
    setDownloadingPdf(true);
    try {
      const response = await fetch(`/api/reports/${reportId}/pdf`);
      
      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Get filename from Content-Disposition header or create one
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `${report.client.name}_Suitability_Report.pdf`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match) {
          filename = match[1];
        }
      }
      
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF');
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Handle email to client
  const handleEmailClient = () => {
    if (!report) return;
    
    const subject = encodeURIComponent(`Your Suitability Report - ${report.title}`);
    const body = encodeURIComponent(
      `Dear ${report.client.name},\n\n` +
      `Please find attached your suitability report regarding: ${report.title}\n\n` +
      `This report outlines our recommendations based on our discussions and your financial circumstances. ` +
      `Please review the document carefully, particularly the risks and important information sections.\n\n` +
      `If you have any questions or would like to discuss any aspect of this report, please don't hesitate to contact us.\n\n` +
      `Kind regards,\n` +
      `Your Financial Adviser`
    );
    
    // Note: mailto: links cannot attach files directly
    // The user will need to manually attach the downloaded PDF
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const renderSection = (sectionId: string, section: ReportSection) => {
    const isEditing = editingSection === sectionId;
    const isRegenerating = regeneratingSection === sectionId;
    const hasDetails = hasReasoningOrCitations(section);
    const sectionComments = getCommentsForSection(sectionId);

    // In edit mode, show markdown editor for the section
    if (viewMode === 'edit' && !isEditing) {
      return (
        <Card key={sectionId} className="mb-4">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                {section.title}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => startEditing(sectionId)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{section.content}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      );
    }

    // Show editing interface
    if (isEditing) {
      return (
        <Card key={sectionId} className="mb-4 border-blue-300 dark:border-blue-700">
          <CardHeader className="pb-2 bg-blue-50 dark:bg-blue-950/20">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Editing: {section.title}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-3">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={15}
                className="font-mono text-sm"
                placeholder="Enter markdown content..."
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
          </CardContent>
        </Card>
      );
    }

    // View mode or Review mode - show rendered content
    return (
      <Card key={sectionId} className="mb-4">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              {section.title}
              {section.aiGenerated && viewMode === 'view' && (
                <Badge variant="outline" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI Generated
                </Badge>
              )}
              {hasDetails && viewMode === 'view' && (
                <Badge 
                  variant="secondary" 
                  className="text-xs cursor-pointer hover:bg-secondary/80 transition-colors"
                  onClick={() => setSidebarSection(section)}
                >
                  <Info className="h-3 w-3 mr-1" />
                  View Reasoning
                </Badge>
              )}
              {sectionComments.length > 0 && (
                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  <MessageSquare className="h-3 w-3 mr-1" />
                  {sectionComments.length} comment{sectionComments.length > 1 ? 's' : ''}
                </Badge>
              )}
            </CardTitle>
            {viewMode === 'view' && (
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
          <SentenceWithRationale
            content={section.content}
            sentenceRationales={section.sentenceRationales}
            onSentenceClick={(rationale) => handleSentenceClick(rationale, section)}
            mode={viewMode}
            reviewComments={sectionComments}
            onAddComment={(text, id) => handleAddComment(text, id, sectionId)}
            sectionId={sectionId}
          />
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
    <div className={`container mx-auto py-8 px-4 transition-all duration-300 ${sidebarSection ? 'pr-[470px]' : ''}`}>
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

      {/* Mode Toggle Bar */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'view' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setViewMode('view');
              setEditingSection(null);
            }}
          >
            <Eye className="h-4 w-4 mr-2" />
            View
          </Button>
          <Button
            variant={viewMode === 'review' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setViewMode('review');
              setEditingSection(null);
            }}
            className={viewMode === 'review' ? 'bg-blue-600 hover:bg-blue-700' : ''}
          >
            <MessageSquareText className="h-4 w-4 mr-2" />
            Review
            {reviewComments.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-white/20 text-white">
                {reviewComments.length}
              </Badge>
            )}
          </Button>
          <Button
            variant={viewMode === 'edit' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('edit')}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <div className="h-6 w-px bg-border mx-2" />
          <Button
            variant={showDiffView ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowDiffView(!showDiffView)}
            className={showDiffView ? 'bg-purple-600 hover:bg-purple-700' : ''}
          >
            <GitCompare className="h-4 w-4 mr-2" />
            Compare Versions
          </Button>
        </div>

        {/* Incorporate Comments Button - shown when there are review comments */}
        {reviewComments.length > 0 && (
          <Button
            onClick={handleIncorporateComments}
            disabled={incorporatingComments}
            className="bg-green-600 hover:bg-green-700"
          >
            {incorporatingComments ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4 mr-2" />
            )}
            Incorporate Review Comments ({reviewComments.length})
          </Button>
        )}
      </div>

      {/* Review Mode Instructions */}
      {viewMode === 'review' && (
        <Card className="mb-6 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <MessageSquareText className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 dark:text-blue-100">Review Mode</h3>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Click on any sentence to add a review comment. Your comments will be used to improve the report when you click &quot;Incorporate Review Comments&quot;.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Review Comments Panel - shown when there are comments */}
      {reviewComments.length > 0 && viewMode === 'review' && (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Review Comments ({reviewComments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {reviewComments.map((comment) => (
                <div 
                  key={comment.id} 
                  className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg group"
                >
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground italic mb-1">
                      &ldquo;{comment.sentence.slice(0, 60)}...&rdquo;
                    </p>
                    <p className="text-sm">{comment.comment}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                    onClick={() => handleRemoveComment(comment.id)}
                  >
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Send to Client Banner - shown when status is 'final' */}
      {report.status === 'final' && !showDiffView && (
        <Card className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-green-200 dark:border-green-800">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-900 dark:text-green-100">Report Finalized</h3>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    This report is ready to be sent to the client with all legal requirements included.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="bg-white dark:bg-gray-900 border-green-300 hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-950"
                >
                  {downloadingPdf ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Download PDF
                </Button>
                <Button
                  onClick={handleEmailClient}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Email to Client
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Report Content */}
      {showDiffView ? (
        <VersionDiffView
          versions={report.versions}
          currentVersion={report.currentVersion}
        />
      ) : (
        sections.map(([id, section]) => renderSection(id, section))
      )}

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

      {/* Review Comment Dialog */}
      <ReviewCommentPopover
        isOpen={commentDialogOpen}
        onClose={() => {
          setCommentDialogOpen(false);
          setPendingCommentSentence(null);
        }}
        onSubmit={handleSubmitComment}
        sentenceText={pendingCommentSentence?.text || ''}
      />
    </div>
  );
}

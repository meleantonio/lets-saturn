'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CLIENT_STATUSES, ClientStatus, DOCUMENT_CATEGORIES, DocumentCategory } from '@/types';
import {
  ArrowLeft,
  Upload,
  FileText,
  MoreVertical,
  Trash2,
  Edit,
  Plus,
  File,
  Calendar,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Sparkles,
  Loader2,
  Brain,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface Document {
  id: string;
  filename: string;
  fileType: string;
  category: string;
  fileSize: number;
  isParsed: boolean;
  createdAt: string;
}

interface Report {
  id: string;
  title: string;
  status: string;
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
}

interface Client {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  dateOfBirth: string | null;
  status: string;
  notes: string | null;
  documents: Document[];
  reports: Report[];
  createdAt: string;
  updatedAt: string;
}

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [parsingDocId, setParsingDocId] = useState<string | null>(null);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);
  const [parsingAll, setParsingAll] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [generationProgress, setGenerationProgress] = useState<string>('');

  useEffect(() => {
    fetchClient();
  }, [id]);

  const fetchClient = async () => {
    try {
      const response = await fetch(`/api/clients/${id}`);
      const result = await response.json();
      if (result.success) {
        setClient(result.data);
      }
    } catch (error) {
      console.error('Error fetching client:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
      const result = await response.json();
      if (result.success) {
        router.push('/clients');
      }
    } catch (error) {
      console.error('Error deleting client:', error);
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (newStatus: ClientStatus) => {
    try {
      const response = await fetch(`/api/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await response.json();
      if (result.success) {
        setClient(result.data);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleViewDocument = (docId: string) => {
    // Open document in new tab
    window.open(`/api/documents/${docId}/download`, '_blank');
  };

  const handleParseDocument = async (docId: string) => {
    setParsingDocId(docId);
    try {
      const response = await fetch(`/api/documents/${docId}/parse`, {
        method: 'POST',
      });
      const result = await response.json();
      if (result.success) {
        // Refresh client data to show updated parse status
        await fetchClient();
      } else {
        console.error('Parse failed:', result.error);
        alert(result.error || 'Failed to parse document');
      }
    } catch (error) {
      console.error('Error parsing document:', error);
      alert('Failed to parse document');
    } finally {
      setParsingDocId(null);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }
    setDeletingDocId(docId);
    try {
      const response = await fetch(`/api/documents/${docId}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (result.success) {
        // Refresh client data
        await fetchClient();
      } else {
        console.error('Delete failed:', result.error);
        alert(result.error || 'Failed to delete document');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document');
    } finally {
      setDeletingDocId(null);
    }
  };

  const handleParseAll = async () => {
    if (!client) return;
    
    const unparsedCount = client.documents.filter(d => !d.isParsed).length;
    if (unparsedCount === 0) {
      alert('All documents are already parsed');
      return;
    }

    setParsingAll(true);
    try {
      const response = await fetch(`/api/clients/${id}/parse-all`, {
        method: 'POST',
      });
      const result = await response.json();
      if (result.success) {
        await fetchClient();
        alert(result.data.message);
      } else {
        console.error('Parse all failed:', result.error);
        alert(result.error || 'Failed to parse documents');
      }
    } catch (error) {
      console.error('Error parsing all documents:', error);
      alert('Failed to parse documents');
    } finally {
      setParsingAll(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!client) return;

    // Check if we have parsed documents
    const parsedDocs = client.documents.filter(d => d.isParsed);
    if (parsedDocs.length === 0) {
      setGenerationError('Please parse at least one document before generating a report.');
      return;
    }

    setGeneratingReport(true);
    setGenerationError(null);
    setGenerationProgress('Analyzing client data with Claude Opus 4.5...');

    try {
      const response = await fetch(`/api/clients/${id}/generate-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adviserName: 'David Thompson',
          firmName: 'Financial Planning Ltd',
          fcaNumber: '123456',
          meetingDate: new Date().toISOString().split('T')[0],
        }),
      });

      const result = await response.json();

      if (result.success) {
        setGenerationProgress('Report generated! Redirecting...');
        // Navigate to the new report
        router.push(`/clients/${id}/reports/${result.data.report.id}`);
      } else {
        setGenerationError(result.error || 'Failed to generate report');
        if (result.requiresData) {
          setGenerationError('Please upload and parse documents before generating a report.');
        }
      }
    } catch (error) {
      console.error('Error generating report:', error);
      setGenerationError(error instanceof Error ? error.message : 'Failed to generate report');
    } finally {
      setGeneratingReport(false);
      setGenerationProgress('');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading client...</div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Client not found</h2>
          <Link href="/clients">
            <Button variant="outline">Back to Clients</Button>
          </Link>
        </div>
      </div>
    );
  }

  const status = CLIENT_STATUSES[client.status as ClientStatus] || CLIENT_STATUSES.data_gathering;

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/clients" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{client.name}</h1>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Badge className={`${status.color} cursor-pointer`}>{status.label}</Badge>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.entries(CLIENT_STATUSES).map(([key, value]) => (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => handleStatusChange(key as ClientStatus)}
                  >
                    {value.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/clients/${id}/edit`}>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                <Trash2 className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Client</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete {client.name}? This will also delete all
                  associated documents and reports. This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Deleting...' : 'Delete'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Client Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2 text-sm">
              {client.email && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{client.email}</span>
                </div>
              )}
              {client.phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{client.phone}</span>
                </div>
              )}
              {client.address && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{client.address}</span>
                </div>
              )}
              {client.dateOfBirth && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>DOB: {new Date(client.dateOfBirth).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{client.documents.length}</div>
              <div className="text-sm text-muted-foreground">Documents</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{client.reports.length}</div>
              <div className="text-sm text-muted-foreground">Reports</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notes */}
      {client.notes && (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{client.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Tabs for Documents and Reports */}
      <Tabs defaultValue="documents" className="w-full">
        <TabsList>
          <TabsTrigger value="documents">Documents ({client.documents.length})</TabsTrigger>
          <TabsTrigger value="reports">Reports ({client.reports.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="mt-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Client Documents</h3>
            <div className="flex gap-2">
              {client.documents.some(d => !d.isParsed) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleParseAll}
                  disabled={parsingAll}
                >
                  {parsingAll ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  {parsingAll ? 'Parsing...' : 'Parse All'}
                </Button>
              )}
              <Link href={`/clients/${id}/documents/upload`}>
                <Button size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Documents
                </Button>
              </Link>
            </div>
          </div>

          {client.documents.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <File className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No documents uploaded yet</p>
                <Link href={`/clients/${id}/documents/upload`}>
                  <Button variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload First Document
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {client.documents.map((doc) => {
                const category = DOCUMENT_CATEGORIES[doc.category as DocumentCategory];
                return (
                  <Card key={doc.id}>
                    <CardContent className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <File className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{doc.filename}</div>
                          <div className="text-sm text-muted-foreground">
                            {category?.label || doc.category} • {formatFileSize(doc.fileSize)} •{' '}
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {doc.isParsed ? (
                          <Badge variant="outline" className="text-green-600">
                            Parsed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-yellow-600">
                            Pending
                          </Badge>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => handleViewDocument(doc.id)}>
                              <ExternalLink className="h-4 w-4 mr-2" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleParseDocument(doc.id)}
                              disabled={parsingDocId === doc.id}
                            >
                              {parsingDocId === doc.id ? (
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              ) : (
                                <Sparkles className="h-4 w-4 mr-2" />
                              )}
                              {parsingDocId === doc.id ? 'Parsing...' : 'Parse with AI'}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDeleteDocument(doc.id)}
                              disabled={deletingDocId === doc.id}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              {deletingDocId === doc.id ? 'Deleting...' : 'Delete'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="mt-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Suitability Reports</h3>
            <Button 
              size="sm" 
              onClick={handleGenerateReport}
              disabled={generatingReport}
            >
              {generatingReport ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Generate Report
                </>
              )}
            </Button>
          </div>

          {/* Generation Progress */}
          {generatingReport && (
            <Card className="mb-4 border-primary/50 bg-primary/5">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <div>
                    <p className="font-medium">Generating Report with AI Deep Analysis</p>
                    <p className="text-sm text-muted-foreground">{generationProgress}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Generation Error */}
          {generationError && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{generationError}</AlertDescription>
            </Alert>
          )}

          {client.reports.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">No reports generated yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  {client.documents.filter(d => d.isParsed).length === 0 
                    ? 'Upload and parse documents first, then generate a report.'
                    : 'Click below to analyze client data and generate a suitability report using AI.'}
                </p>
                <Button 
                  variant="outline"
                  onClick={handleGenerateReport}
                  disabled={generatingReport || client.documents.filter(d => d.isParsed).length === 0}
                >
                  {generatingReport ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Generate Report with AI Analysis
                    </>
                  )}
                </Button>
                {client.documents.filter(d => d.isParsed).length === 0 && client.documents.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-2">
                    You have {client.documents.length} document(s) but none are parsed yet.{' '}
                    <button 
                      className="text-primary hover:underline"
                      onClick={handleParseAll}
                      disabled={parsingAll}
                    >
                      Parse all documents
                    </button>
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {client.reports.map((report) => (
                <Link key={report.id} href={`/clients/${id}/reports/${report.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{report.title}</div>
                          <div className="text-sm text-muted-foreground">
                            Version {report.currentVersion} •{' '}
                            {new Date(report.updatedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline">{report.status}</Badge>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

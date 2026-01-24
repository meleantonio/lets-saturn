'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DOCUMENT_CATEGORIES, DocumentCategory } from '@/types';
import { Upload, File, X, ChevronDown, CheckCircle, AlertCircle } from 'lucide-react';

interface DocumentUploadProps {
  clientId: string;
  onSuccess?: () => void;
}

interface UploadFile {
  file: File;
  category: DocumentCategory;
  description: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

export function DocumentUpload({ clientId, onSuccess }: DocumentUploadProps) {
  const router = useRouter();
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      addFiles(selectedFiles);
    }
  };

  const addFiles = (newFiles: File[]) => {
    const uploadFiles: UploadFile[] = newFiles.map((file) => ({
      file,
      category: guessCategory(file.name),
      description: '',
      status: 'pending' as const,
    }));
    setFiles((prev) => [...prev, ...uploadFiles]);
  };

  const guessCategory = (filename: string): DocumentCategory => {
    const lower = filename.toLowerCase();
    if (lower.includes('fact') || lower.includes('kyc')) return 'fact_find';
    if (lower.includes('meeting') || lower.includes('notes') || lower.includes('transcript')) return 'meeting_notes';
    if (lower.includes('statement') || lower.includes('pension') || lower.includes('isa')) return 'statement';
    if (lower.includes('cash') || lower.includes('flow') || lower.includes('model')) return 'financial_model';
    if (lower.includes('risk') || lower.includes('atr')) return 'risk_assessment';
    if (lower.includes('research') || lower.includes('fund') || lower.includes('comparison')) return 'research';
    return 'other';
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const updateFile = (index: number, updates: Partial<UploadFile>) => {
    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, ...updates } : f))
    );
  };

  const uploadFiles = async () => {
    if (files.length === 0) return;
    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      const uploadFile = files[i];
      if (uploadFile.status !== 'pending') continue;

      updateFile(i, { status: 'uploading' });

      try {
        const formData = new FormData();
        formData.append('file', uploadFile.file);
        formData.append('clientId', clientId);
        formData.append('category', uploadFile.category);
        formData.append('description', uploadFile.description);

        const response = await fetch('/api/documents', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();

        if (result.success) {
          updateFile(i, { status: 'success' });
        } else {
          updateFile(i, { status: 'error', error: result.error });
        }
      } catch (error) {
        updateFile(i, { 
          status: 'error', 
          error: error instanceof Error ? error.message : 'Upload failed' 
        });
      }
    }

    setUploading(false);

    // Check if all uploads succeeded
    const allSuccess = files.every((f) => f.status === 'success' || f.status === 'pending');
    if (allSuccess && onSuccess) {
      onSuccess();
    }
  };

  const allUploaded = files.length > 0 && files.every((f) => f.status === 'success');
  const hasErrors = files.some((f) => f.status === 'error');

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50'
        }`}
      >
        <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-lg font-medium mb-2">Drop files here or click to browse</p>
        <p className="text-sm text-muted-foreground mb-4">
          PDF, Word, Excel, Text, Markdown, or Images (max 50MB each)
        </p>
        <input
          type="file"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          id="file-upload"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.md,.jpg,.jpeg,.png"
        />
        <label htmlFor="file-upload">
          <Button variant="outline" className="cursor-pointer" asChild>
            <span>Select Files</span>
          </Button>
        </label>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-medium">Files to Upload ({files.length})</h3>
          {files.map((uploadFile, index) => (
            <Card key={index}>
              <CardContent className="py-3">
                <div className="flex items-start gap-3">
                  <File className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium truncate">{uploadFile.file.name}</span>
                      <span className="text-sm text-muted-foreground flex-shrink-0">
                        {formatFileSize(uploadFile.file.size)}
                      </span>
                      {uploadFile.status === 'success' && (
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      )}
                      {uploadFile.status === 'error' && (
                        <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                      )}
                    </div>
                    
                    {uploadFile.status === 'pending' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">Category</Label>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="w-full justify-between mt-1"
                              >
                                {DOCUMENT_CATEGORIES[uploadFile.category].label}
                                <ChevronDown className="h-4 w-4 ml-2" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              {Object.entries(DOCUMENT_CATEGORIES).map(([key, value]) => (
                                <DropdownMenuItem
                                  key={key}
                                  onClick={() => updateFile(index, { category: key as DocumentCategory })}
                                >
                                  <div>
                                    <div>{value.label}</div>
                                    <div className="text-xs text-muted-foreground">
                                      {value.description}
                                    </div>
                                  </div>
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Description (optional)</Label>
                          <Textarea
                            value={uploadFile.description}
                            onChange={(e) => updateFile(index, { description: e.target.value })}
                            placeholder="Brief description..."
                            className="mt-1 h-9 min-h-0 resize-none"
                          />
                        </div>
                      </div>
                    )}

                    {uploadFile.status === 'uploading' && (
                      <div className="text-sm text-muted-foreground">Uploading...</div>
                    )}

                    {uploadFile.error && (
                      <div className="text-sm text-red-600">{uploadFile.error}</div>
                    )}
                  </div>

                  {uploadFile.status === 'pending' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="flex-shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Actions */}
      {files.length > 0 && (
        <div className="flex gap-3">
          {!allUploaded && (
            <Button onClick={uploadFiles} disabled={uploading || allUploaded}>
              {uploading ? 'Uploading...' : `Upload ${files.filter(f => f.status === 'pending').length} Files`}
            </Button>
          )}
          {allUploaded && (
            <Button onClick={() => router.back()}>
              Done
            </Button>
          )}
          {hasErrors && (
            <Button 
              variant="outline" 
              onClick={() => setFiles(files.filter(f => f.status !== 'success'))}
            >
              Retry Failed
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => router.back()}
          >
            {allUploaded ? 'Back to Client' : 'Cancel'}
          </Button>
        </div>
      )}
    </div>
  );
}

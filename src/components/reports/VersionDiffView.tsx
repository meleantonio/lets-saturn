'use client';

import { useState, useMemo } from 'react';
import { diffWords, Change } from 'diff';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitCompare, ArrowLeftRight } from 'lucide-react';
import { ReportContent, ReportSection } from '@/types';

interface Version {
  id: string;
  version: number;
  content: string;
  changes: string | null;
  createdBy: string | null;
  createdAt: string;
}

interface VersionDiffViewProps {
  versions: Version[];
  currentVersion: number;
}

// Component to render diff with highlighted changes
function DiffContent({ oldText, newText }: { oldText: string; newText: string }) {
  const changes = useMemo(() => diffWords(oldText, newText), [oldText, newText]);

  return (
    <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
      {changes.map((change: Change, index: number) => {
        if (change.added) {
          return (
            <span
              key={index}
              className="bg-green-200 dark:bg-green-800/60 text-green-900 dark:text-green-100 rounded-sm"
            >
              {change.value}
            </span>
          );
        }
        if (change.removed) {
          return (
            <span
              key={index}
              className="bg-red-200 dark:bg-red-800/60 text-red-900 dark:text-red-100 line-through rounded-sm"
            >
              {change.value}
            </span>
          );
        }
        return <span key={index} className="text-foreground">{change.value}</span>;
      })}
    </div>
  );
}

// Statistics component showing additions and deletions
function DiffStats({ oldText, newText }: { oldText: string; newText: string }) {
  const stats = useMemo(() => {
    const changes = diffWords(oldText, newText);
    let added = 0;
    let removed = 0;
    
    changes.forEach((change: Change) => {
      if (change.added) {
        added += change.value.split(/\s+/).filter(Boolean).length;
      }
      if (change.removed) {
        removed += change.value.split(/\s+/).filter(Boolean).length;
      }
    });
    
    return { added, removed };
  }, [oldText, newText]);

  if (stats.added === 0 && stats.removed === 0) {
    return <Badge variant="outline" className="text-xs">No changes</Badge>;
  }

  return (
    <div className="flex gap-2">
      {stats.added > 0 && (
        <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700">
          +{stats.added} words
        </Badge>
      )}
      {stats.removed > 0 && (
        <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700">
          -{stats.removed} words
        </Badge>
      )}
    </div>
  );
}

// Render markdown content
function MarkdownContent({ content }: { content: string }) {
  if (!content) {
    return <span className="text-muted-foreground italic">No content</span>;
  }
  
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-base prose-headings:font-semibold prose-p:my-2 prose-ul:my-2 prose-li:my-0.5">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          // Override table styles for better fit
          table: ({ children }) => (
            <div className="overflow-x-auto my-2">
              <table className="text-xs border-collapse w-full">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-border bg-muted px-2 py-1 text-left font-medium">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border border-border px-2 py-1">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

// Section comparison card
function SectionDiff({
  sectionKey,
  oldSection,
  newSection,
}: {
  sectionKey: string;
  oldSection: ReportSection | undefined;
  newSection: ReportSection | undefined;
}) {
  const oldContent = oldSection?.content || '';
  const newContent = newSection?.content || '';
  const title = newSection?.title || oldSection?.title || sectionKey;
  const hasChanges = oldContent !== newContent;

  // Skip if both are empty
  if (!oldContent && !newContent) return null;

  return (
    <Card className="mb-4 overflow-hidden">
      <CardHeader className="pb-2 bg-muted/30">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <DiffStats oldText={oldContent} newText={newContent} />
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {hasChanges ? (
          <div className="grid grid-cols-2 divide-x">
            {/* Old version (left) */}
            <div className="p-4 bg-red-50/50 dark:bg-red-950/20 min-h-[100px]">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-red-200 dark:border-red-800">
                <Badge variant="outline" className="text-xs bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 border-red-300 dark:border-red-700">
                  Old
                </Badge>
              </div>
              <div className="overflow-auto max-h-[500px]">
                <MarkdownContent content={oldContent} />
              </div>
            </div>

            {/* New version (right) */}
            <div className="p-4 bg-green-50/50 dark:bg-green-950/20 min-h-[100px]">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-green-200 dark:border-green-800">
                <Badge variant="outline" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300 border-green-300 dark:border-green-700">
                  New
                </Badge>
              </div>
              <div className="overflow-auto max-h-[500px]">
                <MarkdownContent content={newContent} />
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4">
            <Badge variant="outline" className="text-xs mb-3">No changes in this section</Badge>
            <div className="overflow-auto max-h-[300px]">
              <MarkdownContent content={newContent} />
            </div>
          </div>
        )}

        {/* Inline diff view - only show if there are changes */}
        {hasChanges && (
          <div className="border-t p-4 bg-muted/20">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="outline" className="text-xs">Inline Diff</Badge>
              <span className="text-xs text-muted-foreground">Word-level changes highlighted</span>
            </div>
            <div className="overflow-auto max-h-[300px] rounded border bg-background p-3">
              <DiffContent oldText={oldContent} newText={newContent} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function VersionDiffView({ versions, currentVersion }: VersionDiffViewProps) {
  // Sort versions by version number descending (newest first)
  const sortedVersions = useMemo(() => 
    [...versions].sort((a, b) => b.version - a.version), 
    [versions]
  );
  
  // Default: compare previous version (left) with current version (right)
  const [leftVersionNum, setLeftVersionNum] = useState<number>(() => {
    if (sortedVersions.length > 1) {
      // Find the second newest version (the one before current)
      return sortedVersions[1].version;
    }
    return sortedVersions[0]?.version || 1;
  });
  const [rightVersionNum, setRightVersionNum] = useState<number>(currentVersion);

  // Parse the content from versions
  const leftVersion = useMemo(() => 
    versions.find((v) => v.version === leftVersionNum),
    [versions, leftVersionNum]
  );
  const rightVersion = useMemo(() => 
    versions.find((v) => v.version === rightVersionNum),
    [versions, rightVersionNum]
  );

  const leftContent: ReportContent | null = useMemo(() => {
    if (!leftVersion) return null;
    try {
      return JSON.parse(leftVersion.content);
    } catch {
      return null;
    }
  }, [leftVersion]);

  const rightContent: ReportContent | null = useMemo(() => {
    if (!rightVersion) return null;
    try {
      return JSON.parse(rightVersion.content);
    } catch {
      return null;
    }
  }, [rightVersion]);

  // Section keys in order
  const sectionKeys: (keyof ReportContent)[] = [
    'executiveSummary',
    'clientObjectives',
    'relevantCircumstances',
    'riskProfile',
    'recommendation',
    'costsAndCharges',
    'risksAndDisadvantages',
    'nextSteps',
    'importantInformation',
  ];

  // Calculate overall stats
  const overallStats = useMemo(() => {
    if (!leftContent || !rightContent) return { added: 0, removed: 0, sectionsChanged: 0 };

    let totalAdded = 0;
    let totalRemoved = 0;
    let sectionsChanged = 0;

    sectionKeys.forEach((key) => {
      const oldSection = leftContent[key] as ReportSection | undefined;
      const newSection = rightContent[key] as ReportSection | undefined;
      const oldText = oldSection?.content || '';
      const newText = newSection?.content || '';

      if (oldText !== newText) {
        sectionsChanged++;
        const changes = diffWords(oldText, newText);
        changes.forEach((change: Change) => {
          if (change.added) totalAdded += change.value.split(/\s+/).filter(Boolean).length;
          if (change.removed) totalRemoved += change.value.split(/\s+/).filter(Boolean).length;
        });
      }
    });

    return { added: totalAdded, removed: totalRemoved, sectionsChanged };
  }, [leftContent, rightContent, sectionKeys]);

  // Check if this report only has one version
  if (versions.length < 2) {
    return (
      <Card className="mb-6 border-amber-200 dark:border-amber-800">
        <CardContent className="py-8 text-center">
          <GitCompare className="h-12 w-12 mx-auto text-amber-500 mb-4" />
          <h3 className="font-medium text-lg mb-2">Only One Version Available</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            This report only has <strong>version {currentVersion}</strong>. 
            To create a new version for comparison, edit a section or incorporate review comments.
          </p>
          <div className="mt-4 p-3 bg-muted/50 rounded-lg inline-block">
            <p className="text-sm text-muted-foreground">
              <strong>Tip:</strong> Use the Review mode to add comments, then click 
              &quot;Incorporate Review Comments&quot; to generate a new version.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Check if comparing the same version
  if (leftVersionNum === rightVersionNum) {
    return (
      <Card className="mb-6 border-blue-200 dark:border-blue-800">
        <CardContent className="py-8 text-center">
          <GitCompare className="h-12 w-12 mx-auto text-blue-500 mb-4" />
          <h3 className="font-medium text-lg mb-2">Same Version Selected</h3>
          <p className="text-muted-foreground">
            You&apos;re comparing version {leftVersionNum} with itself. Select different versions to see changes.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Version Selector */}
      <Card className="border-purple-200 dark:border-purple-800">
        <CardHeader className="pb-2 bg-purple-50/50 dark:bg-purple-950/20">
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-purple-600" />
            <CardTitle className="text-base">Version Comparison</CardTitle>
            <Badge variant="outline" className="text-xs ml-auto">
              {versions.length} version{versions.length > 1 ? 's' : ''} available
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="py-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground font-medium">BEFORE</span>
                <Select
                  value={leftVersionNum.toString()}
                  onValueChange={(v) => setLeftVersionNum(parseInt(v))}
                >
                  <SelectTrigger className="w-48 border-red-200 dark:border-red-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedVersions.map((v) => (
                      <SelectItem key={v.id} value={v.version.toString()}>
                        <div className="flex flex-col">
                          <span>
                            Version {v.version}
                            {v.version === currentVersion && ' (current)'}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <ArrowLeftRight className="h-5 w-5 text-muted-foreground mt-5" />

              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground font-medium">AFTER</span>
                <Select
                  value={rightVersionNum.toString()}
                  onValueChange={(v) => setRightVersionNum(parseInt(v))}
                >
                  <SelectTrigger className="w-48 border-green-200 dark:border-green-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedVersions.map((v) => (
                      <SelectItem key={v.id} value={v.version.toString()}>
                        <div className="flex flex-col">
                          <span>
                            Version {v.version}
                            {v.version === currentVersion && ' (current)'}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Overall stats */}
            <div className="ml-auto flex items-center gap-2">
              {overallStats.sectionsChanged > 0 ? (
                <>
                  <Badge variant="outline" className="text-xs">
                    {overallStats.sectionsChanged} section{overallStats.sectionsChanged > 1 ? 's' : ''} changed
                  </Badge>
                  <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-100">
                    +{overallStats.added} words
                  </Badge>
                  <Badge className="text-xs bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 hover:bg-red-100">
                    -{overallStats.removed} words
                  </Badge>
                </>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  Identical content
                </Badge>
              )}
            </div>
          </div>

          {/* Version details */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-red-50/50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-xs bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-red-200">
                  Version {leftVersionNum}
                </Badge>
                {leftVersionNum === 1 && (
                  <span className="text-xs text-muted-foreground">Original</span>
                )}
              </div>
              {leftVersion && (
                <div className="text-sm">
                  <p className="text-muted-foreground truncate">
                    {leftVersion.changes || 'Initial report generation'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {leftVersion.createdBy && `By ${leftVersion.createdBy} • `}
                    {new Date(leftVersion.createdAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
            <div className="p-3 bg-green-50/50 dark:bg-green-950/20 rounded-lg border border-green-100 dark:border-green-900">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-green-200">
                  Version {rightVersionNum}
                </Badge>
                {rightVersionNum === currentVersion && (
                  <span className="text-xs text-muted-foreground">Current</span>
                )}
              </div>
              {rightVersion && (
                <div className="text-sm">
                  <p className="text-muted-foreground truncate">
                    {rightVersion.changes || 'Initial report generation'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {rightVersion.createdBy && `By ${rightVersion.createdBy} • `}
                    {new Date(rightVersion.createdAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section-by-section comparison */}
      {leftContent && rightContent && (
        <div>
          {sectionKeys.map((key) => {
            const oldSection = leftContent[key] as ReportSection | undefined;
            const newSection = rightContent[key] as ReportSection | undefined;
            
            // Only show sections that exist in either version
            if (!oldSection && !newSection) return null;
            
            return (
              <SectionDiff
                key={key}
                sectionKey={key}
                oldSection={oldSection}
                newSection={newSection}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

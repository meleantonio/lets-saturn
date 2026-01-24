'use client';

import { X, FileText, Quote, ExternalLink, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { RecommendationReasoning, SourceCitation } from '@/types';
import { useState } from 'react';

interface RecommendationSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sectionTitle: string;
  reasoning?: RecommendationReasoning;
  citations?: SourceCitation[];
  clientId: string;
}

export function RecommendationSidebar({
  isOpen,
  onClose,
  sectionTitle,
  reasoning,
  citations,
  clientId,
}: RecommendationSidebarProps) {
  const [expandedFactors, setExpandedFactors] = useState<Set<number>>(new Set([0]));

  const toggleFactor = (index: number) => {
    const newExpanded = new Set(expandedFactors);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedFactors(newExpanded);
  };

  const handleDocumentClick = (documentId: string) => {
    // Open the document in a new tab
    window.open(`/api/documents/${documentId}/download`, '_blank');
  };

  if (!isOpen) return null;

  const hasContent = reasoning || (citations && citations.length > 0);

  return (
    <div className="fixed right-0 top-0 h-full w-[450px] bg-background border-l shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          <div>
            <h2 className="font-semibold text-lg">Recommendation Details</h2>
            <p className="text-sm text-muted-foreground">{sectionTitle}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1 p-4">
        {!hasContent ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No detailed reasoning available for this section.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try regenerating this section to get AI-powered reasoning and source citations.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Reasoning Summary */}
            {reasoning?.summary && (
              <div>
                <h3 className="font-medium text-sm uppercase text-muted-foreground mb-2">
                  Summary
                </h3>
                <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900">
                  <CardContent className="pt-4">
                    <p className="text-sm">{reasoning.summary}</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Reasoning Factors */}
            {reasoning?.factors && reasoning.factors.length > 0 && (
              <div>
                <h3 className="font-medium text-sm uppercase text-muted-foreground mb-3">
                  Key Factors
                </h3>
                <div className="space-y-3">
                  {reasoning.factors.map((factor, index) => (
                    <Card key={index} className="overflow-hidden">
                      <button
                        onClick={() => toggleFactor(index)}
                        className="w-full text-left"
                      >
                        <CardHeader className="py-3 px-4 flex flex-row items-center justify-between space-y-0 hover:bg-muted/50 transition-colors">
                          <CardTitle className="text-sm font-medium flex items-center gap-2">
                            <Badge variant="outline" className="font-normal">
                              {index + 1}
                            </Badge>
                            {factor.factor}
                          </CardTitle>
                          {expandedFactors.has(index) ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </CardHeader>
                      </button>
                      {expandedFactors.has(index) && (
                        <CardContent className="pt-0 pb-4 px-4">
                          <p className="text-sm text-muted-foreground mb-3">
                            {factor.impact}
                          </p>
                          
                          {/* Factor Citations */}
                          {factor.citations && factor.citations.length > 0 && (
                            <div className="space-y-2 mt-3">
                              <p className="text-xs font-medium text-muted-foreground">
                                Supporting Evidence:
                              </p>
                              {factor.citations.map((citation, citIndex) => (
                                <CitationCard
                                  key={citIndex}
                                  citation={citation}
                                  onDocumentClick={handleDocumentClick}
                                />
                              ))}
                            </div>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Separator */}
            {reasoning?.factors && reasoning.factors.length > 0 && citations && citations.length > 0 && (
              <Separator />
            )}

            {/* Direct Citations */}
            {citations && citations.length > 0 && (
              <div>
                <h3 className="font-medium text-sm uppercase text-muted-foreground mb-3">
                  Source Citations
                </h3>
                <div className="space-y-3">
                  {citations.map((citation, index) => (
                    <CitationCard
                      key={index}
                      citation={citation}
                      onDocumentClick={handleDocumentClick}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t bg-muted/30">
        <p className="text-xs text-muted-foreground text-center">
          This reasoning was generated by AI based on client documents. Always verify against source materials.
        </p>
      </div>
    </div>
  );
}

interface CitationCardProps {
  citation: SourceCitation;
  onDocumentClick: (documentId: string) => void;
}

function CitationCard({ citation, onDocumentClick }: CitationCardProps) {
  return (
    <div className="bg-muted/50 rounded-lg p-3 space-y-2">
      <div className="flex items-start gap-2">
        <Quote className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
        <p className="text-sm italic">&ldquo;{citation.quote}&rdquo;</p>
      </div>
      
      <div className="flex items-center justify-between">
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-xs text-blue-600 hover:text-blue-800"
          onClick={() => onDocumentClick(citation.documentId)}
        >
          <FileText className="h-3 w-3 mr-1" />
          {citation.documentName}
          <ExternalLink className="h-3 w-3 ml-1" />
        </Button>
      </div>
      
      {citation.relevance && (
        <p className="text-xs text-muted-foreground bg-background rounded px-2 py-1">
          <span className="font-medium">Why this matters:</span> {citation.relevance}
        </p>
      )}
    </div>
  );
}

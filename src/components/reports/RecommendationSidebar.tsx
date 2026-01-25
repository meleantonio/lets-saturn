'use client';

import { X, FileText, Quote, ExternalLink, Lightbulb, ChevronDown, ChevronUp, MessageSquare, Database, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { RecommendationReasoning, SourceCitation, SentenceRationale } from '@/types';
import { useState, useEffect } from 'react';

interface RecommendationSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sectionTitle: string;
  reasoning?: RecommendationReasoning;
  citations?: SourceCitation[];
  selectedSentence?: SentenceRationale | null;
  clientId: string;
}

export function RecommendationSidebar({
  isOpen,
  onClose,
  sectionTitle,
  reasoning,
  citations,
  selectedSentence,
  clientId,
}: RecommendationSidebarProps) {
  const [expandedFactors, setExpandedFactors] = useState<Set<number>>(new Set([0]));
  
  // Reset scroll position when a new sentence is selected
  useEffect(() => {
    if (selectedSentence) {
      // Scroll to top of content when sentence changes
    }
  }, [selectedSentence]);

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

  const hasContent = reasoning || (citations && citations.length > 0) || selectedSentence;

  return (
    <div className="fixed right-0 top-0 h-full w-[450px] bg-background border-l shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          {selectedSentence ? (
            <MessageSquare className="h-5 w-5 text-amber-500" />
          ) : (
            <Lightbulb className="h-5 w-5 text-amber-500" />
          )}
          <div>
            <h2 className="font-semibold text-lg">
              {selectedSentence ? 'Sentence Reasoning' : 'Recommendation Details'}
            </h2>
            <p className="text-sm text-muted-foreground">{sectionTitle}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1 overflow-hidden">
        <div className="p-4">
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
            {/* Selected Sentence Rationale */}
            {selectedSentence && (
              <div className="space-y-4">
                {/* The Sentence */}
                <div>
                  <h3 className="font-medium text-sm uppercase text-muted-foreground mb-2">
                    Selected Sentence
                  </h3>
                  <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
                    <CardContent className="pt-4">
                      <p className="text-sm font-medium italic">&ldquo;{selectedSentence.sentence}&rdquo;</p>
                    </CardContent>
                  </Card>
                </div>

                {/* AI Reasoning */}
                <div>
                  <h3 className="font-medium text-sm uppercase text-muted-foreground mb-2 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    AI Reasoning
                  </h3>
                  <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900">
                    <CardContent className="pt-4">
                      <p className="text-sm">{selectedSentence.rationale}</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Data Points */}
                {selectedSentence.dataPoints && selectedSentence.dataPoints.length > 0 && (
                  <div>
                    <h3 className="font-medium text-sm uppercase text-muted-foreground mb-2 flex items-center gap-2">
                      <Database className="h-4 w-4 text-green-500" />
                      Key Data Points
                    </h3>
                    <Card>
                      <CardContent className="pt-4">
                        <ul className="space-y-2">
                          {selectedSentence.dataPoints.map((point, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <Badge variant="outline" className="mt-0.5 shrink-0">{index + 1}</Badge>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Confidence Score */}
                {selectedSentence.confidence !== undefined && (
                  <div>
                    <h3 className="font-medium text-sm uppercase text-muted-foreground mb-2">
                      Confidence Level
                    </h3>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            selectedSentence.confidence >= 0.8 
                              ? 'bg-green-500' 
                              : selectedSentence.confidence >= 0.6 
                                ? 'bg-yellow-500' 
                                : 'bg-red-500'
                          }`}
                          style={{ width: `${selectedSentence.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{Math.round(selectedSentence.confidence * 100)}%</span>
                    </div>
                  </div>
                )}

                {/* Sentence Citations */}
                {selectedSentence.citations && selectedSentence.citations.length > 0 && (
                  <div>
                    <h3 className="font-medium text-sm uppercase text-muted-foreground mb-3">
                      Supporting Sources
                    </h3>
                    <div className="space-y-3">
                      {selectedSentence.citations.map((citation, index) => (
                        <CitationCard
                          key={index}
                          citation={citation}
                          onDocumentClick={handleDocumentClick}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <Separator />
              </div>
            )}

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
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t bg-muted/30">
        <p className="text-xs text-muted-foreground text-center">
          {selectedSentence 
            ? 'Hover over any highlighted sentence in the report to see the AI\'s reasoning behind it.'
            : 'This reasoning was generated by AI based on client documents. Always verify against source materials.'
          }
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

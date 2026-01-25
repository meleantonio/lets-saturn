'use client';

import { useState, useCallback, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SentenceRationale } from '@/types';
import type { ReviewComment } from '@/types';
import { MessageSquare, MessageSquarePlus } from 'lucide-react';

export type ViewMode = 'view' | 'review' | 'edit';

interface SentenceWithRationaleProps {
  content: string;
  sentenceRationales?: SentenceRationale[];
  onSentenceClick?: (rationale: SentenceRationale) => void;
  mode?: ViewMode;
  reviewComments?: ReviewComment[];
  onAddComment?: (sentenceText: string, sentenceId: string) => void;
  sectionId?: string;
}

/**
 * Component that renders markdown content with hoverable sentences
 * When a sentence has associated rationale, it becomes highlightable and clickable
 * In review mode, users can click any sentence to add comments
 */
export function SentenceWithRationale({
  content,
  sentenceRationales,
  onSentenceClick,
  mode = 'view',
  reviewComments = [],
  onAddComment,
  sectionId,
}: SentenceWithRationaleProps) {
  const [hoveredSentenceId, setHoveredSentenceId] = useState<string | null>(null);

  // Create a map of sentence text to comments for quick lookup
  const commentsMap = useMemo(() => {
    const map = new Map<string, ReviewComment[]>();
    reviewComments.forEach((comment) => {
      const normalizedSentence = normalizeSentence(comment.sentence);
      const existing = map.get(normalizedSentence) || [];
      map.set(normalizedSentence, [...existing, comment]);
    });
    return map;
  }, [reviewComments]);

  // Ensure sentenceRationales is actually an array (defensive check)
  const validRationales = useMemo(() => {
    if (!sentenceRationales) return [];
    if (!Array.isArray(sentenceRationales)) {
      console.warn('sentenceRationales is not an array:', typeof sentenceRationales);
      return [];
    }
    return sentenceRationales;
  }, [sentenceRationales]);

  // Create a map of sentence text to rationale for quick lookup
  const rationaleMap = useMemo(() => {
    const map = new Map<string, SentenceRationale>();
    validRationales.forEach((rationale) => {
      // Normalize the sentence for matching (trim whitespace, normalize quotes)
      const normalizedSentence = normalizeSentence(rationale.sentence);
      map.set(normalizedSentence, rationale);
    });
    return map;
  }, [validRationales]);

  // Check if we have any rationales
  const hasRationales = validRationales.length > 0;

  // Custom renderer for paragraph text
  const renderParagraphWithRationales = useCallback(
    (text: string): React.ReactNode => {
      // In review mode, all sentences are interactive
      // In view mode, only sentences with rationales are interactive
      const isReviewMode = mode === 'review';
      
      if (!hasRationales && !isReviewMode) {
        return text;
      }

      // Split text into sentences
      const sentences = splitIntoSentences(text);
      
      return sentences.map((sentence, index) => {
        const normalizedSentence = normalizeSentence(sentence);
        const rationale = rationaleMap.get(normalizedSentence);

        // Also try partial matching for sentences that might have slight differences
        const partialMatch = !rationale ? findPartialMatch(normalizedSentence, rationaleMap) : rationale;
        
        // Check if this sentence has comments
        const sentenceComments = commentsMap.get(normalizedSentence) || 
          findPartialMatchComments(normalizedSentence, commentsMap);
        const hasComments = sentenceComments && sentenceComments.length > 0;

        // Generate a unique ID for this sentence
        const sentenceId = partialMatch?.id || `${sectionId}-${index}`;
        const isHovered = hoveredSentenceId === sentenceId;

        // In review mode, all sentences are clickable to add comments
        if (isReviewMode) {
          return (
            <span
              key={`${index}-${sentenceId}`}
              className={`
                cursor-pointer transition-all duration-200 rounded relative inline
                ${hasComments 
                  ? 'bg-blue-100 dark:bg-blue-900/40 border-b-2 border-blue-400' 
                  : isHovered 
                    ? 'bg-blue-100 dark:bg-blue-900/30' 
                    : 'hover:bg-blue-50 dark:hover:bg-blue-900/20'
                }
              `}
              onMouseEnter={() => setHoveredSentenceId(sentenceId)}
              onMouseLeave={() => setHoveredSentenceId(null)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onAddComment?.(sentence.trim(), sentenceId);
              }}
              title={hasComments ? `${sentenceComments.length} comment(s) - Click to add more` : 'Click to add a review comment'}
            >
              {sentence}
              {hasComments && (
                <span className="inline-flex items-center ml-1 text-blue-600 dark:text-blue-400">
                  <MessageSquare className="h-3 w-3" />
                  <span className="text-xs ml-0.5">{sentenceComments.length}</span>
                </span>
              )}
              {isHovered && !hasComments && (
                <span className="inline-flex items-center ml-1 text-blue-400 dark:text-blue-500 opacity-60">
                  <MessageSquarePlus className="h-3 w-3" />
                </span>
              )}
            </span>
          );
        }

        // In view mode, only sentences with rationales are interactive
        if (partialMatch) {
          return (
            <span
              key={`${index}-${partialMatch.id}`}
              className={`
                cursor-pointer transition-all duration-200 rounded
                ${hasComments 
                  ? 'bg-blue-100 dark:bg-blue-900/40 border-b-2 border-blue-400' 
                  : isHovered 
                    ? 'bg-amber-200 dark:bg-amber-900/50 underline decoration-amber-500' 
                    : 'hover:bg-amber-100 dark:hover:bg-amber-900/30'
                }
              `}
              onMouseEnter={() => setHoveredSentenceId(partialMatch.id)}
              onMouseLeave={() => setHoveredSentenceId(null)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSentenceClick?.(partialMatch);
              }}
              title="Click to see AI reasoning"
            >
              {sentence}
              {hasComments && (
                <span className="inline-flex items-center ml-1 text-blue-600 dark:text-blue-400">
                  <MessageSquare className="h-3 w-3" />
                  <span className="text-xs ml-0.5">{sentenceComments.length}</span>
                </span>
              )}
            </span>
          );
        }

        // Plain sentence without rationale in view mode, but may have comments
        return (
          <span key={index} className={hasComments ? 'bg-blue-100 dark:bg-blue-900/40 border-b-2 border-blue-400 rounded' : ''}>
            {sentence}
            {hasComments && (
              <span className="inline-flex items-center ml-1 text-blue-600 dark:text-blue-400">
                <MessageSquare className="h-3 w-3" />
                <span className="text-xs ml-0.5">{sentenceComments.length}</span>
              </span>
            )}
          </span>
        );
      });
    },
    [hasRationales, rationaleMap, hoveredSentenceId, onSentenceClick, mode, commentsMap, onAddComment, sectionId]
  );

  // Custom components for ReactMarkdown
  const components = useMemo(
    () => ({
      p: ({ children }: { children?: React.ReactNode }) => {
        // Process each text child
        const processedChildren = processChildren(children, renderParagraphWithRationales);
        return <p>{processedChildren}</p>;
      },
      li: ({ children }: { children?: React.ReactNode }) => {
        const processedChildren = processChildren(children, renderParagraphWithRationales);
        return <li>{processedChildren}</li>;
      },
      // Table components with proper styling
      table: ({ children }: { children?: React.ReactNode }) => {
        return (
          <div className="overflow-x-auto my-4">
            <table className="min-w-full border-collapse border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              {children}
            </table>
          </div>
        );
      },
      thead: ({ children }: { children?: React.ReactNode }) => {
        return (
          <thead className="bg-gray-50 dark:bg-gray-800">
            {children}
          </thead>
        );
      },
      tbody: ({ children }: { children?: React.ReactNode }) => {
        return (
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {children}
          </tbody>
        );
      },
      tr: ({ children }: { children?: React.ReactNode }) => {
        return (
          <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            {children}
          </tr>
        );
      },
      td: ({ children }: { children?: React.ReactNode }) => {
        const processedChildren = processChildren(children, renderParagraphWithRationales);
        return (
          <td className="px-4 py-3 text-sm border-r border-gray-200 dark:border-gray-700 last:border-r-0">
            {processedChildren}
          </td>
        );
      },
      th: ({ children }: { children?: React.ReactNode }) => {
        const processedChildren = processChildren(children, renderParagraphWithRationales);
        return (
          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider border-r border-gray-200 dark:border-gray-700 last:border-r-0">
            {processedChildren}
          </th>
        );
      },
    }),
    [renderParagraphWithRationales]
  );

  return (
    <div className="prose prose-sm max-w-none dark:prose-invert sentence-rationale-container">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{content}</ReactMarkdown>
      <style jsx global>{`
        .sentence-rationale-container span[title] {
          position: relative;
        }
        .sentence-rationale-container span[title]::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 2px;
          background: transparent;
          transition: background 0.2s;
        }
        .sentence-rationale-container span[title]:hover::after {
          background: rgb(245 158 11 / 0.5);
        }
        /* Table styling overrides for prose */
        .sentence-rationale-container table {
          margin: 0;
          width: 100%;
        }
        .sentence-rationale-container thead tr {
          border-bottom: 2px solid rgb(209 213 219);
        }
        .dark .sentence-rationale-container thead tr {
          border-bottom-color: rgb(55 65 81);
        }
        .sentence-rationale-container tbody tr:nth-child(even) {
          background-color: rgb(249 250 251);
        }
        .dark .sentence-rationale-container tbody tr:nth-child(even) {
          background-color: rgb(31 41 55 / 0.5);
        }
      `}</style>
    </div>
  );
}

/**
 * Normalize a sentence for comparison
 */
function normalizeSentence(sentence: string): string {
  return sentence
    .trim()
    .toLowerCase()
    .replace(/[""'']/g, '"') // Normalize quotes
    .replace(/\s+/g, ' '); // Normalize whitespace
}

/**
 * Split text into sentences using common sentence-ending punctuation
 */
function splitIntoSentences(text: string): string[] {
  // Use regex to split by sentence-ending punctuation while keeping the delimiter
  const sentencePattern = /([^.!?]*[.!?]+\s*)/g;
  const matches = text.match(sentencePattern);
  
  if (!matches) {
    return [text];
  }

  // Handle any remaining text that doesn't end with punctuation
  const joined = matches.join('');
  if (joined.length < text.length) {
    matches.push(text.slice(joined.length));
  }

  return matches.filter((s) => s.trim().length > 0);
}

/**
 * Find a partial match for a sentence in the rationale map
 * This helps when sentences have minor differences (punctuation, formatting)
 */
function findPartialMatch(
  normalizedSentence: string,
  rationaleMap: Map<string, SentenceRationale>
): SentenceRationale | undefined {
  // Try to find a match where the sentence contains the rationale sentence or vice versa
  for (const [key, value] of rationaleMap) {
    // Check for substantial overlap (more than 80% of words match)
    const sentenceWords = normalizedSentence.split(/\s+/);
    const keyWords = key.split(/\s+/);
    
    if (sentenceWords.length < 3 || keyWords.length < 3) {
      continue; // Skip very short sentences
    }

    const overlap = sentenceWords.filter((word) => keyWords.includes(word)).length;
    const overlapRatio = overlap / Math.max(sentenceWords.length, keyWords.length);

    if (overlapRatio > 0.8) {
      return value;
    }
  }

  return undefined;
}

/**
 * Find partial match for comments
 */
function findPartialMatchComments(
  normalizedSentence: string,
  commentsMap: Map<string, ReviewComment[]>
): ReviewComment[] | undefined {
  for (const [key, value] of commentsMap) {
    const sentenceWords = normalizedSentence.split(/\s+/);
    const keyWords = key.split(/\s+/);
    
    if (sentenceWords.length < 3 || keyWords.length < 3) {
      continue;
    }

    const overlap = sentenceWords.filter((word) => keyWords.includes(word)).length;
    const overlapRatio = overlap / Math.max(sentenceWords.length, keyWords.length);

    if (overlapRatio > 0.8) {
      return value;
    }
  }

  return undefined;
}

/**
 * Process children to apply sentence rationale rendering to text nodes
 */
function processChildren(
  children: React.ReactNode,
  renderFn: (text: string) => React.ReactNode
): React.ReactNode {
  if (!children) return children;

  if (typeof children === 'string') {
    return renderFn(children);
  }

  if (Array.isArray(children)) {
    return children.map((child, index) => {
      if (typeof child === 'string') {
        return <span key={index}>{renderFn(child)}</span>;
      }
      return child;
    });
  }

  return children;
}

export default SentenceWithRationale;

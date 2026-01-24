'use client';

import { useState, useCallback, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { SentenceRationale } from '@/types';

interface SentenceWithRationaleProps {
  content: string;
  sentenceRationales?: SentenceRationale[];
  onSentenceClick?: (rationale: SentenceRationale) => void;
}

/**
 * Component that renders markdown content with hoverable sentences
 * When a sentence has associated rationale, it becomes highlightable and clickable
 */
export function SentenceWithRationale({
  content,
  sentenceRationales,
  onSentenceClick,
}: SentenceWithRationaleProps) {
  const [hoveredSentenceId, setHoveredSentenceId] = useState<string | null>(null);

  // Create a map of sentence text to rationale for quick lookup
  const rationaleMap = useMemo(() => {
    const map = new Map<string, SentenceRationale>();
    if (sentenceRationales) {
      sentenceRationales.forEach((rationale) => {
        // Normalize the sentence for matching (trim whitespace, normalize quotes)
        const normalizedSentence = normalizeSentence(rationale.sentence);
        map.set(normalizedSentence, rationale);
      });
    }
    return map;
  }, [sentenceRationales]);

  // Check if we have any rationales
  const hasRationales = sentenceRationales && sentenceRationales.length > 0;

  // Custom renderer for paragraph text
  const renderParagraphWithRationales = useCallback(
    (text: string): React.ReactNode => {
      if (!hasRationales) {
        return text;
      }

      // Split text into sentences
      const sentences = splitIntoSentences(text);
      
      return sentences.map((sentence, index) => {
        const normalizedSentence = normalizeSentence(sentence);
        const rationale = rationaleMap.get(normalizedSentence);

        // Also try partial matching for sentences that might have slight differences
        const partialMatch = !rationale ? findPartialMatch(normalizedSentence, rationaleMap) : rationale;

        if (partialMatch) {
          const isHovered = hoveredSentenceId === partialMatch.id;
          return (
            <span
              key={`${index}-${partialMatch.id}`}
              className={`
                cursor-pointer transition-all duration-200 rounded
                ${isHovered 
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
            </span>
          );
        }

        return <span key={index}>{sentence}</span>;
      });
    },
    [hasRationales, rationaleMap, hoveredSentenceId, onSentenceClick]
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
      td: ({ children }: { children?: React.ReactNode }) => {
        const processedChildren = processChildren(children, renderParagraphWithRationales);
        return <td>{processedChildren}</td>;
      },
      th: ({ children }: { children?: React.ReactNode }) => {
        const processedChildren = processChildren(children, renderParagraphWithRationales);
        return <th>{processedChildren}</th>;
      },
    }),
    [renderParagraphWithRationales]
  );

  return (
    <div className="prose prose-sm max-w-none dark:prose-invert sentence-rationale-container">
      <ReactMarkdown components={components}>{content}</ReactMarkdown>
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

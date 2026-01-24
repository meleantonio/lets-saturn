import { sendMessage, sendMessageWithImage } from './claude';
import { readFile } from 'fs/promises';
import { join } from 'path';

// Structured data extraction schema
export interface ParsedDocumentData {
  documentType: string;
  summary: string;
  clientObjectives?: Array<{
    description: string;
    priority: 'primary' | 'secondary';
    timeframe?: string;
    targetAmount?: number;
    clientQuote?: string;
  }>;
  financialFacts?: Array<{
    category: string;
    type: string;
    value: number;
    provider?: string;
    notes?: string;
  }>;
  riskStatements?: Array<{
    type: 'atr' | 'cfl' | 'general';
    statement: string;
    score?: number;
    level?: string;
  }>;
  keyDates?: Array<{
    event: string;
    date: string;
    significance: string;
  }>;
  constraints?: string[];
  clientQuotes?: string[];
  meetingNotes?: {
    date?: string;
    participants?: string[];
    keyPoints: string[];
    actionItems?: string[];
  };
  rawExtractedText?: string;
}

const PARSING_SYSTEM_PROMPT = `You are an expert financial document parser for UK financial advisers. Your job is to extract structured information from client documents that will be used to generate FCA-compliant suitability reports.

Key extraction priorities:
1. Client objectives - capture exact quotes where possible, convert vague goals to SMART format
2. Financial facts - income, assets, liabilities with specific amounts and providers
3. Risk profile information - attitude to risk (ATR) scores/levels and capacity for loss (CFL) assessments
4. Important dates - retirement targets, time horizons, key life events
5. Constraints or concerns the client has mentioned

Always preserve the client's actual words when they express something important. This is crucial for regulatory compliance.

Return your response as valid JSON matching the requested schema. Be thorough but focus on information relevant to financial advice.`;

/**
 * Extract text content from a file based on its type
 */
export async function extractTextFromFile(
  filePath: string,
  fileType: string
): Promise<string> {
  const fullPath = join(process.cwd(), filePath);
  const buffer = await readFile(fullPath);

  switch (fileType) {
    case 'pdf': {
      // For PDFs, we'll send the base64 to Claude for extraction
      // This avoids the complex pdf-parse dependencies
      return `[PDF Document - will be processed by AI vision]\nBase64 length: ${buffer.toString('base64').length}`;
    }

    case 'docx': {
      try {
        // Dynamic import for mammoth
        const mammothModule = await import('mammoth');
        const mammoth = mammothModule.default || mammothModule;
        const docxResult = await mammoth.extractRawText({ buffer });
        return docxResult.value;
      } catch (error) {
        console.error('Error parsing docx:', error);
        return buffer.toString('utf-8');
      }
    }

    case 'xlsx': {
      try {
        // Dynamic import for xlsx
        const XLSX = await import('xlsx');
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        let excelText = '';
        for (const sheetName of workbook.SheetNames) {
          const sheet = workbook.Sheets[sheetName];
          excelText += `\n=== Sheet: ${sheetName} ===\n`;
          excelText += XLSX.utils.sheet_to_csv(sheet);
        }
        return excelText;
      } catch (error) {
        console.error('Error parsing xlsx:', error);
        return buffer.toString('utf-8');
      }
    }

    case 'txt':
      return buffer.toString('utf-8');

    default:
      return buffer.toString('utf-8');
  }
}

/**
 * Parse a document and extract structured data using Claude
 */
export async function parseDocument(
  filePath: string,
  fileType: string,
  category: string
): Promise<ParsedDocumentData> {
  let textContent: string;

  // Handle images and PDFs using Claude's vision capability
  if (fileType === 'image' || fileType === 'pdf') {
    const fullPath = join(process.cwd(), filePath);
    const fileBuffer = await readFile(fullPath);
    const base64 = fileBuffer.toString('base64');
    
    // For PDFs, we need to convert to image or use text extraction
    // For now, we'll try text extraction for PDFs as a fallback
    if (fileType === 'pdf') {
      // Try to extract text from PDF using basic approach
      textContent = fileBuffer.toString('utf-8');
      // If it looks like binary data, note that we can't parse it
      if (textContent.includes('%PDF') && textContent.length > 1000) {
        // This is a real PDF, try to extract what text we can
        // Look for text streams in the PDF
        const textMatches = textContent.match(/\(([^)]+)\)/g);
        if (textMatches && textMatches.length > 10) {
          textContent = textMatches.map(m => m.slice(1, -1)).join(' ');
        } else {
          textContent = '[PDF document - content could not be fully extracted. Please upload as images or Word document for better results.]';
        }
      }
    } else {
      // For images, use Claude's vision capability
      const extension = filePath.split('.').pop()?.toLowerCase();
      const mediaType = extension === 'png' ? 'image/png' : 'image/jpeg';

      const prompt = `Extract all text and information from this image. This is a ${category} document for a financial advice client. 
    
After extracting the text, provide a structured analysis in the following JSON format:
{
  "documentType": "string describing the document type",
  "summary": "brief summary of the document content",
  "clientObjectives": [{"description": "string", "priority": "primary|secondary", "timeframe": "optional", "targetAmount": null, "clientQuote": "optional direct quote"}],
  "financialFacts": [{"category": "income|asset|liability|expense", "type": "specific type", "value": number, "provider": "optional", "notes": "optional"}],
  "riskStatements": [{"type": "atr|cfl|general", "statement": "string", "score": null, "level": "optional"}],
  "keyDates": [{"event": "string", "date": "string", "significance": "string"}],
  "constraints": ["list of constraints or concerns"],
  "clientQuotes": ["important quotes from the client"],
  "rawExtractedText": "all text extracted from the image"
}`;

      const response = await sendMessageWithImage(prompt, base64, mediaType as 'image/jpeg' | 'image/png', {
        system: PARSING_SYSTEM_PROMPT,
        maxTokens: 4096,
      });

      return parseJsonResponse(response.content);
    }
  } else {
    // Extract text from non-image files
    textContent = await extractTextFromFile(filePath, fileType);
  }

  // Construct the parsing prompt based on document category
  const categoryPrompts: Record<string, string> = {
    fact_find: `This is a fact-find/KYC document. Focus on extracting:
- Personal details (name, DOB, employment, family situation)
- Financial circumstances (income, assets, liabilities)
- Investment objectives and goals
- Time horizons
- Any existing products or policies`,

    meeting_notes: `This is meeting notes or a transcript. Focus on extracting:
- Client's stated objectives in their own words (preserve exact quotes)
- Concerns or constraints they mentioned
- Risk-related discussions
- Key decisions or action items
- Important context about their situation`,

    statement: `This is a financial statement (pension, ISA, investment, etc.). Focus on extracting:
- Product type and provider
- Current value
- Charges and fees
- Key features or guarantees
- Performance information if available`,

    financial_model: `This is a financial model/spreadsheet. Focus on extracting:
- Income projections
- Expenditure analysis
- Cash flow forecasts
- Target amounts and dates
- Key assumptions`,

    risk_assessment: `This is a risk assessment document. Focus on extracting:
- Attitude to Risk (ATR) score or level
- Capacity for Loss (CFL) assessment
- Risk questionnaire responses
- Any reconciliation between ATR and CFL`,

    research: `This is research or analysis. Focus on extracting:
- Products or funds considered
- Comparison data
- Fees and charges
- Key features
- Recommendations`,
  };

  const categoryPrompt = categoryPrompts[category] || 'Extract all relevant financial information.';

  const prompt = `Analyze this ${category} document and extract structured information.

${categoryPrompt}

Document content:
---
${textContent.slice(0, 50000)}
---

Return your analysis as valid JSON in the following format:
{
  "documentType": "string describing the document type",
  "summary": "brief summary (2-3 sentences)",
  "clientObjectives": [{"description": "string", "priority": "primary|secondary", "timeframe": "optional", "targetAmount": null, "clientQuote": "optional direct quote from client"}],
  "financialFacts": [{"category": "income|asset|liability|expense", "type": "specific type", "value": number, "provider": "optional", "notes": "optional"}],
  "riskStatements": [{"type": "atr|cfl|general", "statement": "string", "score": null, "level": "optional risk level"}],
  "keyDates": [{"event": "string", "date": "string", "significance": "string"}],
  "constraints": ["list of constraints or client concerns"],
  "clientQuotes": ["important direct quotes from the client - preserve exact wording"],
  "meetingNotes": {"date": "optional", "participants": [], "keyPoints": [], "actionItems": []},
  "rawExtractedText": "first 2000 chars of extracted text"
}

Only include fields that are relevant to this document. Ensure all JSON is valid.`;

  const response = await sendMessage(
    [{ role: 'user', content: prompt }],
    {
      system: PARSING_SYSTEM_PROMPT,
      maxTokens: 4096,
    }
  );

  return parseJsonResponse(response.content);
}

/**
 * Parse JSON from Claude's response, handling potential formatting issues
 */
function parseJsonResponse(content: string): ParsedDocumentData {
  // Try to extract JSON from the response
  let jsonStr = content;

  // Check if response is wrapped in markdown code blocks
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1];
  }

  // Try to parse as JSON
  try {
    return JSON.parse(jsonStr.trim());
  } catch (error) {
    console.error('Failed to parse JSON response:', error);
    // Return minimal structure if parsing fails
    return {
      documentType: 'Unknown',
      summary: content.slice(0, 500),
      rawExtractedText: content,
    };
  }
}

/**
 * Merge parsed data from multiple documents into a unified client profile
 */
export function mergeParseResults(
  documents: Array<{ category: string; parsedData: ParsedDocumentData }>
): ParsedDocumentData {
  const merged: ParsedDocumentData = {
    documentType: 'Merged Client Profile',
    summary: 'Combined data from multiple client documents',
    clientObjectives: [],
    financialFacts: [],
    riskStatements: [],
    keyDates: [],
    constraints: [],
    clientQuotes: [],
  };

  for (const doc of documents) {
    const data = doc.parsedData;

    if (data.clientObjectives) {
      merged.clientObjectives!.push(...data.clientObjectives);
    }
    if (data.financialFacts) {
      merged.financialFacts!.push(...data.financialFacts);
    }
    if (data.riskStatements) {
      merged.riskStatements!.push(...data.riskStatements);
    }
    if (data.keyDates) {
      merged.keyDates!.push(...data.keyDates);
    }
    if (data.constraints) {
      merged.constraints!.push(...data.constraints);
    }
    if (data.clientQuotes) {
      merged.clientQuotes!.push(...data.clientQuotes);
    }
  }

  // Deduplicate arrays
  merged.constraints = [...new Set(merged.constraints)];
  merged.clientQuotes = [...new Set(merged.clientQuotes)];

  return merged;
}

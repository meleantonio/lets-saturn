# Cursor Chat Recording - lets-saturn Suitability Report Generator

## Session Date: 24 January 2026

## Summary

Built a complete MVP for an AI-powered suitability report generator for UK financial advisers. The platform allows advisers to:

1. Manage clients through a simple CRM
2. Upload and AI-parse various document types (fact-finds, meeting notes, statements, etc.)
3. Generate FCA-compliant suitability reports using Claude
4. Review and edit generated reports with version control
5. Track version history and audit trail

## Key Features Implemented

### 1. Client CRM
- Client list with search and filtering
- Client detail page with status tracking
- Document library per client
- Report history per client

### 2. Document Upload & AI Parsing
- Drag-and-drop file upload
- Support for PDF, Word, Excel, text, images
- Category classification (fact-find, meeting notes, statements, etc.)
- AI extraction of structured data using Claude

### 3. Report Generation
- Section-by-section generation following COBS 9.4 requirements
- Executive summary
- Client objectives (with SMART format and direct quotes)
- Risk profile (ATR + CFL reconciliation)
- Recommendation with "because" reasoning
- Costs and charges
- Risks and disadvantages
- Next steps

### 4. Report Editor
- Markdown-based section editing
- Preview mode for final document
- AI-generated content badges
- Version history dialog

### 5. Version Control
- Every edit creates a new version
- Full change history
- Ability to view previous versions

## Test Data

Created 5 realistic test clients:
1. **Sarah and James Mitchell** - Pension consolidation
2. **Alt Salman** - Tech entrepreneur preparing for AGI/ASI
3. **Margaret Chen** - Recently widowed, vulnerability flags
4. **Raj and Priya Patel** - Young NHS professionals
5. **Dr. Robert Williams** - Complex tax situation

## Tech Stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS + shadcn/ui
- Prisma with SQLite
- Anthropic Claude API
- Vercel deployment ready

## Files Created

- `/src/app/` - Next.js pages and API routes
- `/src/components/` - React components
- `/src/lib/ai/` - Claude integration (parser, generator)
- `/src/lib/db.ts` - Prisma client
- `/src/types/` - TypeScript types
- `/prisma/schema.prisma` - Database schema
- `/prisma/seed.ts` - Test data seed script
- `vercel.json` - Vercel configuration
- `README.md` - Project documentation

## Commands

```bash
# Development
npm run dev

# Build
npm run build

# Seed database
npm run db:seed

# Reset database
npm run db:reset

# Open Prisma Studio
npm run db:studio
```

## Environment Variables

- `DATABASE_URL` - Database connection string
- `ANTHROPIC_API_KEY` - Claude API key

## Next Steps for Production

1. Switch to Vercel Postgres for production database
2. Add user authentication
3. Implement PDF export
4. Add CRM integrations (Intelliflo, XPLAN)
5. Build compliance checking automation

---

## Session Date: 24 January 2026 (Part 2)

### Summary

Enhanced the platform with diverse sample documents and improved report generation visibility.

### Enhancements Made

#### 1. Diverse Sample Documents
Created realistic sample documents in multiple formats for each test client:

| Client | Documents Added |
|--------|-----------------|
| Sarah & James Mitchell | PDF (financial statement), DOCX (advice letter), XLSX (pension comparison), PNG (risk profile chart) |
| Alt Salman | PDF (crypto portfolio), XLSX (tech holdings), MD (investment thesis), PNG (allocation chart) |
| Margaret Chen | PDF (bereavement checklist), DOCX (widow pension form), XLSX (income needs), PNG (cashflow projection) |
| Raj & Priya Patel | PDF (NHS pension summary), XLSX (budget planner), DOCX (mortgage statement), PNG (compound growth chart) |
| Dr. Robert Williams | PDF (tax planning), XLSX (AA taper calculation), DOCX (LTA protection letter), PNG (income sources), XLSX (full asset summary) |

#### 2. Document Viewing/Download
- Added `/api/documents/[id]/download` endpoint to serve files with proper content-type headers
- Wired up "View", "Parse with AI", and "Delete" menu items in the client detail page
- Documents now open in a new tab when clicking "View"

#### 3. Sample Reports Seeded
- Added pre-generated suitability reports for Sarah & James Mitchell and Dr. Robert Williams
- Reports contain realistic AI-generated content following FCA COBS 9.4 requirements
- Users can now see what generated reports look like immediately after seeding

#### 4. Section Regeneration
- Added `/api/reports/[id]/regenerate` endpoint to regenerate individual report sections
- Added regenerate button (sparkles icon) next to each section in the report editor
- Clicking regenerate calls Claude to regenerate that specific section

### New Files Created

- `src/app/api/documents/[id]/download/route.ts` - Document download endpoint
- `src/app/api/reports/[id]/regenerate/route.ts` - Section regeneration endpoint
- `scripts/generate-sample-documents.ts` - Script to generate diverse document files

### Dependencies Added

- `pdf-lib` - PDF document generation
- `docx` - Word document generation  
- `canvas` - PNG chart generation

### Commands

```bash
# Generate sample documents manually
npx tsx scripts/generate-sample-documents.ts

# Reset database with all sample data
npm run db:reset
```

### Document Types Now Supported

| Format | Extension | Viewable in Browser |
|--------|-----------|---------------------|
| PDF | .pdf | Yes (inline) |
| Word | .docx, .doc | No (downloads) |
| Excel | .xlsx, .xls | No (downloads) |
| Text | .txt | Yes (inline) |
| Markdown | .md | Yes (inline) |
| Images | .png, .jpg, .jpeg, .gif | Yes (inline) |

---

## Session Date: 24 January 2026 (Part 3)

### Summary

Added two major features to enhance document parsing workflow and recommendation transparency:

1. **Parse All Button** - Batch parse all unparsed documents for a client at once
2. **Recommendation Reasoning Sidebar** - Clickable hover elements that open a sidebar showing the AI's reasoning and source citations for each recommendation

### Features Implemented

#### 1. Parse All Documents Button
- Added a "Parse All" button in the client documents tab
- Only appears when there are unparsed documents
- Parses all unparsed documents sequentially (to avoid API rate limits)
- Shows progress and completion message
- Created new API endpoint `/api/clients/[id]/parse-all`

#### 2. Recommendation Reasoning Sidebar
Enhanced the report generation and viewing to include:

**New Types:**
- `SourceCitation` - Links a quote to a specific document with relevance explanation
- `RecommendationReasoning` - Structured reasoning with factors and their supporting citations

**Generator Updates:**
- Updated `GenerateReportOptions` to include document references
- Modified key section generators (recommendation, risk profile, risks & disadvantages, client objectives, relevant circumstances) to ask Claude for structured reasoning and citations
- Added `parseReasoningResponse()` function to extract JSON reasoning from Claude's response

**New UI Component:**
- `RecommendationSidebar` - A slide-in sidebar showing:
  - Summary of the recommendation reasoning
  - Key factors with expandable details
  - Source citations with clickable links to documents
  - Quote highlighting with relevance explanations

**Report Page Updates:**
- Added "View Reasoning" badges on sections with available reasoning
- Info button on sections to open the sidebar
- Semi-transparent overlay when sidebar is open
- Clickable document links in citations

### Files Created

- `src/app/api/clients/[id]/parse-all/route.ts` - Batch document parsing endpoint
- `src/components/reports/RecommendationSidebar.tsx` - Reasoning and citations sidebar component

### Files Modified

- `src/types/index.ts` - Added `SourceCitation` and `RecommendationReasoning` types
- `src/lib/ai/generator.ts` - Enhanced to produce reasoning and citations
- `src/app/api/reports/route.ts` - Now passes documents to generator
- `src/app/api/reports/[id]/regenerate/route.ts` - Now includes documents for regeneration
- `src/app/clients/[id]/page.tsx` - Added Parse All button
- `src/app/clients/[id]/reports/[reportId]/page.tsx` - Added sidebar integration and View Reasoning buttons

### How It Works

1. **Parsing:** When generating a report or regenerating a section, all parsed client documents are passed to the generator
2. **AI Generation:** Claude is prompted to provide both the content AND a structured JSON block with reasoning and citations
3. **Storage:** The reasoning and citations are stored as part of each `ReportSection`
4. **Display:** Users can click on sections to open a sidebar showing:
   - Why this recommendation was made
   - Which factors influenced the decision
   - Exact quotes from client documents supporting each point
   - Links to view the original source documents

### User Experience

- Sections with reasoning show a "View Reasoning" badge
- Clicking the badge or the info icon opens the sidebar
- The sidebar shows:
  - A summary of the reasoning
  - Expandable cards for each factor considered
  - Citations with quotes and document links
  - "Why this matters" explanations for each citation
- Users can click document names to open the original source document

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

---

## Session Date: 24 January 2026 (Part 4)

### Summary

Implemented **sentence-level AI rationale hover feature** that allows users to hover over any sentence in the suitability report and see the AI's reasoning behind that specific statement.

### Feature: Sentence-Level AI Rationale

This feature enhances transparency by showing users exactly why each sentence was written and what data points or considerations influenced it.

#### How It Works

1. **Hover Highlighting**: When users hover over a sentence that has rationale, it becomes highlighted with an amber background
2. **Click to View**: Clicking on a highlighted sentence opens a sidebar showing the AI's reasoning
3. **Detailed Rationale**: The sidebar displays:
   - The selected sentence (quoted)
   - AI's explanation of why this sentence was included
   - Key data points that informed the sentence
   - Confidence level (0-100%)
   - Source citations if applicable

#### Implementation Details

**New Types Added:**
- `SentenceRationale` - Contains sentence text, rationale, data points, citations, and confidence
- `ContentWithRationale` - Wrapper for content with sentence-level explanations

**AI Generator Updates:**
- Modified prompts for key sections to request per-sentence explanations in the `<REASONING_JSON>` block
- Updated sections: Executive Summary, Client Objectives, Relevant Circumstances, Risk Profile, Recommendation, Risks & Disadvantages
- Increased token limits to accommodate the additional rationale output

**New Component:**
- `SentenceWithRationale` - React component that:
  - Parses markdown content
  - Identifies sentences with associated rationale
  - Renders them as hoverable/clickable elements
  - Uses fuzzy matching to handle minor text differences

**Updated Components:**
- `RecommendationSidebar` - Now supports displaying sentence-level rationale with:
  - Selected sentence display
  - AI reasoning explanation
  - Key data points list
  - Confidence level indicator
  - Supporting citations

- Report Page (`[reportId]/page.tsx`) - Now uses `SentenceWithRationale` for content rendering

### Files Created

- `src/components/reports/SentenceWithRationale.tsx` - Hoverable sentence rendering component

### Files Modified

- `src/types/index.ts` - Added `SentenceRationale`, `ContentWithRationale`, updated `ReportSection`
- `src/lib/ai/generator.ts` - Updated prompts and parsing for sentence-level rationale
- `src/components/reports/RecommendationSidebar.tsx` - Added sentence rationale display
- `src/app/clients/[id]/reports/[reportId]/page.tsx` - Integrated sentence click handling

### User Experience

1. View any AI-generated report section
2. Hover over sentences - those with rationale will highlight on hover
3. Click any highlighted sentence
4. Sidebar opens showing:
   - The exact sentence you clicked
   - Why the AI included this sentence
   - What data influenced this statement
   - How confident the AI is in this sentence
   - Any source documents supporting it

### Benefits

- **Transparency**: Users can understand the AI's decision-making process
- **Trust**: Seeing the reasoning builds confidence in the generated content
- **Verification**: Easily identify which client data supports each statement
- **Editing**: Helps advisers know what to modify or keep
- **Compliance**: Creates an audit trail for FCA requirements

---

## Session Date: 25 January 2026 (Part 5)

### Issue Fixed: Production database not showing demo data

**Problem**: The deployed production build wasn't showing the fake customer data that was visible during local development (`npm run dev`).

**Root Cause**: 
1. The SQLite database (`dev.db`) is in `.gitignore` and not deployed
2. The database seeding only ran locally via `npm run db:seed`
3. Vercel's serverless functions have read-only filesystem (except `/tmp`)
4. The production database was empty because seeding never occurred

### Solution: Auto-seeding at API startup

Implemented automatic database seeding that occurs when the first API request is made and the database is empty.

**Changes Made:**

1. **Created `src/lib/seed-data.ts`**
   - Contains inline demo client data, sample documents, and sample reports
   - Portable seed data that can be loaded without external file dependencies

2. **Created `src/lib/auto-seed.ts`**
   - `ensureSeeded()` function that checks if database is empty
   - If empty, automatically seeds with demo data
   - Thread-safe with seeding promise tracking

3. **Updated `src/lib/db.ts`**
   - Added `getSeededPrisma()` async function
   - Returns the Prisma client after ensuring the database is seeded
   - Uses global state to avoid re-seeding on every request

4. **Updated all API routes** to use `getSeededPrisma()`:
   - `/api/clients/route.ts`
   - `/api/clients/[id]/route.ts`
   - `/api/clients/[id]/parse-all/route.ts`
   - `/api/documents/route.ts`
   - `/api/documents/[id]/route.ts`
   - `/api/documents/[id]/parse/route.ts`
   - `/api/documents/[id]/download/route.ts`
   - `/api/reports/route.ts`
   - `/api/reports/[id]/route.ts`
   - `/api/reports/[id]/regenerate/route.ts`

### How It Works

1. When the first API request hits any route that queries the database
2. `getSeededPrisma()` is called instead of using the raw Prisma client
3. It checks if `globalForPrisma.isSeeded` is true
4. If not, it calls `ensureSeeded()` which:
   - Checks if any clients exist in the database
   - If database is empty, seeds it with the 5 demo clients
   - Also creates sample documents and reports
5. Sets `globalForPrisma.isSeeded = true` to avoid checking on future requests
6. Returns the Prisma client for use in the API route

### Benefits

- **Zero-config deployment**: Production works immediately without manual seeding
- **Development unchanged**: Local development still works as before
- **Idempotent**: Safe to call multiple times, only seeds once
- **Serverless compatible**: Works in Vercel's serverless environment

### Files Created
- `src/lib/seed-data.ts` - Inline seed data for auto-seeding
- `src/lib/auto-seed.ts` - Auto-seeding utility

### Files Modified
- `src/lib/db.ts` - Added `getSeededPrisma()` function
- All API routes (10 files) - Changed to use `getSeededPrisma()`

---

## Session Date: 25 January 2026 (Part 6)

### Issue Fixed: SQLite doesn't work on Vercel production

**Problem**: Users couldn't create clients or see demo client profiles in the Vercel production deployment.

**Root Cause**: 
The application was using SQLite (`file:./dev.db`) which is incompatible with Vercel's serverless architecture:
1. Vercel serverless functions have a **read-only filesystem** (except ephemeral `/tmp`)
2. Each function invocation has an **isolated filesystem** - data doesn't persist between requests
3. The `dev.db` file was never deployed (it's in `.gitignore`)
4. Even the auto-seeding feature couldn't help because any data written would be lost after the function completed

### Solution: Migrate to Supabase PostgreSQL

Switched from SQLite to Supabase PostgreSQL for production database hosting.

**Changes Made:**

1. **Updated `prisma/schema.prisma`**
   - Changed provider from `"sqlite"` to `"postgresql"`
   - Added `directUrl` for migrations (bypasses connection pooler)
   ```prisma
   datasource db {
     provider  = "postgresql"
     url       = env("DATABASE_URL")
     directUrl = env("DIRECT_URL")
   }
   ```

2. **Updated `.env.example`**
   - Added Supabase connection string templates
   - Documented both `DATABASE_URL` (pooler, port 6543) and `DIRECT_URL` (direct, port 5432)
   - Added clear instructions for getting credentials from Supabase dashboard

3. **Updated `vercel.json`**
   - Changed build command to include schema push:
   ```json
   "buildCommand": "npx prisma generate && npx prisma db push && npm run build"
   ```

4. **Enhanced `src/lib/auto-seed.ts`**
   - Added better error logging and handling for PostgreSQL
   - Improved detection of missing tables vs. connection errors

5. **Updated `README.md`**
   - Updated tech stack to reflect PostgreSQL
   - Added comprehensive Supabase setup instructions
   - Documented step-by-step Vercel deployment process
   - Added environment variable configuration guide

### Environment Variables Required for Vercel

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Transaction pooler (port 6543) | `postgres://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | Direct database connection | `postgresql://postgres:[pass]@db.[ref].supabase.co:5432/postgres` |
| `ANTHROPIC_API_KEY` | Claude API key | `sk-ant-...` |

**Important**: The `DIRECT_URL` uses the direct database host (`db.[ref].supabase.co`), NOT the pooler host. This is required for Prisma CLI operations like migrations and `db push`.

### Deployment Steps

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get connection strings from Project Settings → Database
3. Add environment variables in Vercel dashboard
4. Deploy - the build command will:
   - Generate Prisma client
   - Push schema to Supabase
   - Build Next.js app
5. First request auto-seeds demo clients if database is empty

### Why Supabase?

- **Free tier**: Generous free tier suitable for demos
- **PostgreSQL**: Full Postgres compatibility
- **Connection pooler**: Built-in PgBouncer for serverless connections
- **Vercel integration**: Works seamlessly with Vercel's serverless functions
- **Dashboard**: Easy database inspection and management

### Files Modified
- `prisma/schema.prisma` - PostgreSQL provider + directUrl
- `.env.example` - Supabase connection templates
- `vercel.json` - Added `prisma db push` to build
- `src/lib/auto-seed.ts` - Enhanced error handling
- `README.md` - Full Supabase deployment documentation

---

## Session Date: 25 January 2026

### Feature: AI-Powered Recommendation Suggestions

#### Problem
When users clicked "Generate Report" or "Generate First Report", they were shown a form with hardcoded default values (SIPP, Transact, £100,000, etc.) that were not based on the client's actual data. The Claude API was only called after the user submitted the form, not to help fill it.

#### Solution
Implemented an AI-powered recommendation suggestion feature that analyzes client documents and profile to suggest appropriate recommendation parameters before the user generates a report.

### New Files Created

1. **`src/app/api/clients/[id]/suggest-recommendation/route.ts`**
   - GET endpoint that fetches client data and calls Claude to suggest recommendations
   - Returns structured suggestion with confidence levels and reasoning
   - Handles cases where client has no parsed data

### Files Modified

1. **`src/lib/ai/generator.ts`**
   - Added `SuggestedRecommendation` interface with fields for each recommendation parameter plus reasoning
   - Added `suggestRecommendation()` function that:
     - Analyzes client objectives, financial facts, risk profile, and constraints
     - Calls Claude with a structured prompt to suggest product type, provider, amount, investment strategy, risk level, and charges
     - Returns JSON with suggested values and explanations for each

2. **`src/app/clients/[id]/reports/new/page.tsx`**
   - Complete rewrite to support AI suggestions
   - Fetches AI suggestion on page load when client has parsed data
   - Shows loading state with "Analyzing client data..." message
   - Pre-fills form with AI-suggested values
   - Visual indicators showing which fields are AI-suggested vs manually modified
   - Clickable AI badges that expand to show reasoning for each suggestion
   - Data quality indicators showing what client data was available
   - Warning display for any concerns or data gaps identified by AI
   - Confidence percentage badge showing overall suggestion confidence

### UX Features

- **AI Badge**: Purple badge with sparkle icon next to AI-suggested fields
- **Modified Badge**: Outline badge showing when user has overridden AI suggestion
- **Expandable Reasoning**: Click AI badge to see why that value was suggested
- **Data Quality Panel**: Shows checkmarks for available data (objectives, financial facts, risk profile)
- **Warning Panel**: Displays any concerns or data gaps that need attention
- **Confidence Score**: Overall percentage showing how confident AI is in the suggestion
- **Summary Card**: 2-3 sentence explanation of the recommendation and why it's suitable

### How It Works

```mermaid
sequenceDiagram
    participant User
    participant NewReportPage
    participant SuggestAPI as /api/clients/[id]/suggest-recommendation
    participant Claude
    participant Database

    User->>NewReportPage: Click "Generate Report"
    NewReportPage->>SuggestAPI: GET request
    SuggestAPI->>Database: Fetch client + documents
    SuggestAPI->>Claude: Analyze data, suggest recommendation
    Claude-->>SuggestAPI: Return structured suggestion
    SuggestAPI-->>NewReportPage: Return SuggestedRecommendation
    NewReportPage->>NewReportPage: Pre-fill form fields
    User->>NewReportPage: Review, edit, submit
```

### Key Data Analyzed

- **Client Objectives**: Goals, timeframes, target amounts, priority levels
- **Financial Facts**: Income, assets, existing products, liabilities
- **Risk Statements**: Attitude to Risk (ATR), Capacity for Loss (CFL)
- **Constraints**: Client concerns and limitations
- **Client Quotes**: Direct quotes from meetings/documents

### Error Handling

- Returns empty suggestion with warning if no parsed data available
- Falls back to manual input mode if AI analysis fails
- Shows specific warnings for missing data types

---

## Session Update: 25 January 2026 (Part 2)

### Major Refactor: Direct AI Report Generation

#### Problem with Previous Implementation
The previous implementation still required users to fill out a form with recommendation details. While the form was pre-filled with AI suggestions, this intermediate step was unnecessary. The user wanted the AI to perform a complete analysis and generate the report directly, skipping the form entirely.

#### Solution: Claude Opus 4.5 with Extended Thinking

Implemented a completely new workflow that:
1. Uses Claude Opus 4.5 (the most capable model) with Extended Thinking mode
2. Performs deep analysis of all client data to determine appropriate recommendations
3. Supports multiple recommendations if the client's situation requires it
4. Generates the complete report directly without any intermediate form

### New Architecture

```mermaid
sequenceDiagram
    participant User
    participant ClientPage
    participant GenerateAPI as /api/clients/[id]/generate-report
    participant ClaudeOpus as Claude Opus 4.5
    participant Database

    User->>ClientPage: Click "Generate Report"
    ClientPage->>GenerateAPI: POST request
    GenerateAPI->>Database: Fetch client + all documents
    GenerateAPI->>ClaudeOpus: Deep analysis with Extended Thinking
    Note right of ClaudeOpus: 16k token thinking budget<br/>Analyzes objectives, facts,<br/>risk profile, constraints
    ClaudeOpus-->>GenerateAPI: ComprehensiveAnalysis with recommendations
    GenerateAPI->>GenerateAPI: Generate all report sections
    GenerateAPI->>Database: Save report
    GenerateAPI-->>ClientPage: Return report ID
    ClientPage->>ClientPage: Navigate to report
```

### Files Created

1. **`src/app/api/clients/[id]/generate-report/route.ts`**
   - POST endpoint that generates reports directly
   - No form input required - analyzes client data automatically
   - Returns report ID and analysis summary

### Files Modified

1. **`src/lib/ai/claude.ts`**
   - Added `CLAUDE_OPUS` constant for model selection
   - Added `sendMessageWithThinking()` function for Extended Thinking mode
   - Extended Thinking uses up to 16k tokens for deep reasoning

2. **`src/lib/ai/generator.ts`**
   - Added `ComprehensiveAnalysis` interface supporting multiple recommendations
   - Added `analyzeClientComprehensively()` using Extended Thinking for deep analysis
   - Added `generateReportDirectly()` that combines analysis + report generation
   - Added specialized section generators that use analysis context:
     - `generateExecutiveSummaryWithAnalysis()`
     - `generateRiskProfileWithAnalysis()`
     - `generateRecommendationWithAnalysis()` - supports multiple recommendations
     - `generateCostsAndChargesWithAnalysis()` - combined costs for all recs
     - `generateRisksWithAnalysis()`

3. **`src/app/clients/[id]/page.tsx`**
   - Added "Generate Report" button that calls the direct generation endpoint
   - Added loading state with progress messages
   - Added error handling for insufficient data
   - Removed navigation to form page

4. **`src/app/clients/[id]/reports/new/page.tsx`**
   - Simplified to redirect to client page
   - Form-based approach replaced with AI-first workflow

### Key Features

#### Extended Thinking Mode
- Uses Claude Opus 4.5 with 16k token thinking budget
- Deep reasoning about client circumstances before making recommendations
- Thinking process stored for transparency and audit trail

#### Multiple Recommendations Support
- Analysis can return multiple recommendations (primary, secondary, tertiary)
- Each recommendation has:
  - Product type, provider, amount, strategy, risk level, charges
  - Detailed rationale and suitability statement
  - Specific risks for that recommendation
  - Alternatives considered and why not chosen

#### Comprehensive Risk Assessment
- Separate ATR (Attitude to Risk) and CFL (Capacity for Loss) analysis
- Uses the LOWER of the two per FCA requirements
- Clear rationale for effective risk level

#### Existing Arrangements Analysis
- Identifies products to retain vs transfer
- Documents features lost and benefits gained
- Supports pension consolidation and similar complex advice

### ComprehensiveAnalysis Interface

```typescript
interface ComprehensiveAnalysis {
  clientSummary: {
    name: string;
    age?: number;
    lifestage: string;
    primaryConcerns: string[];
    keyObjectives: string[];
  };
  riskAssessment: {
    attitudeToRisk: string;
    capacityForLoss: string;
    effectiveRiskLevel: string; // Lower of ATR and CFL
    effectiveRiskRationale: string;
  };
  recommendations: Array<{
    id: string;
    priority: 'primary' | 'secondary' | 'tertiary';
    productType: string;
    provider: string;
    amount: number;
    investmentStrategy: string;
    riskLevel: string;
    charges: { platform, fund, adviser, total };
    rationale: string;
    suitabilityStatement: string;
    risks: string[];
    alternatives: Array<{ description, whyNotChosen }>;
  }>;
  existingArrangementsAnalysis?: { ... };
  overallStrategy: string;
  keyRisks: string[];
  dataGaps: string[];
  confidence: number;
  thinkingProcess?: string; // Extended thinking output
}
```

### User Flow (New)

1. User navigates to client page
2. User clicks "Generate Report" button
3. System shows "Analyzing client data with Claude Opus 4.5..."
4. AI performs deep analysis (may take 30-60 seconds)
5. Report is generated with all sections
6. User is redirected directly to the report viewer
7. User can review, edit, and approve the report

---

## Session Date: 25 January 2026 (Part 3)

### Enhancement: Reasoning Buttons in All Sections + Prompts Organization

#### Problem
1. Reasoning buttons only appeared in some report sections, not all
2. Sentence highlighting/clicking for justification was only available for some sentences
3. All AI prompts were hardcoded inline in the source code, making them difficult to manage

#### Solution

##### 1. Created `/prompts` Folder Structure
Organized all AI prompts into a dedicated folder with clear categorization:

```
/prompts/
├── system/
│   ├── report-generation.md       # Main report generation system prompt
│   ├── recommendation-suggestion.md  # Suggestion system prompt
│   └── document-parsing.md        # Document parsing system prompt
├── sections/
│   ├── executive-summary.md
│   ├── client-objectives.md
│   ├── relevant-circumstances.md
│   ├── risk-profile.md
│   ├── recommendation.md
│   ├── costs-and-charges.md
│   └── risks-and-disadvantages.md
├── analysis/
│   ├── comprehensive-analysis.md
│   └── suggest-recommendation.md
└── parsing/
    ├── image-extraction.md
    ├── fact-find.md
    ├── meeting-notes.md
    ├── statement.md
    ├── financial-model.md
    ├── risk-assessment.md
    ├── research.md
    └── general-parsing.md
```

##### 2. Created Prompt Loading Utility
New file `src/lib/ai/prompts.ts` provides:
- `loadPrompt(category, name)` - Load any prompt from markdown file
- `loadSystemPrompt(name)` - Load system prompts
- `loadSectionPrompt(name)` - Load section generation prompts
- `loadParsingPrompt(name)` - Load parsing prompts
- `fillPromptTemplate(template, data)` - Template variable replacement
- Prompt caching to avoid repeated file reads

##### 3. Updated All WithAnalysis Functions
Added `<REASONING_JSON>` block requests to ALL section generation functions:
- `generateExecutiveSummaryWithAnalysis()`
- `generateRiskProfileWithAnalysis()`
- `generateRecommendationWithAnalysis()`
- `generateCostsAndChargesWithAnalysis()`
- `generateRisksWithAnalysis()`
- `generateCostsAndCharges()` (standard version)

Each function now:
- Includes reasoning instructions in the prompt
- Parses the response using `parseReasoningResponse()`
- Returns `reasoning`, `citations`, and `sentenceRationales` data

##### 4. Enhanced Sentence Rationale Requirements
Each section prompt now explicitly requests rationale for FCA-required justifications:
- Any statement making a specific recommendation
- Any assessment of risk (ATR or CFL)
- Any statement about costs or charges
- Any statement about risks or disadvantages
- Any "because" statement linking to client objectives
- Any statement citing client circumstances

### Files Created
- `prompts/system/report-generation.md`
- `prompts/system/recommendation-suggestion.md`
- `prompts/system/document-parsing.md`
- `prompts/sections/executive-summary.md`
- `prompts/sections/client-objectives.md`
- `prompts/sections/relevant-circumstances.md`
- `prompts/sections/risk-profile.md`
- `prompts/sections/recommendation.md`
- `prompts/sections/costs-and-charges.md`
- `prompts/sections/risks-and-disadvantages.md`
- `prompts/analysis/comprehensive-analysis.md`
- `prompts/analysis/suggest-recommendation.md`
- `prompts/parsing/image-extraction.md`
- `prompts/parsing/fact-find.md`
- `prompts/parsing/meeting-notes.md`
- `prompts/parsing/statement.md`
- `prompts/parsing/financial-model.md`
- `prompts/parsing/risk-assessment.md`
- `prompts/parsing/research.md`
- `prompts/parsing/general-parsing.md`
- `src/lib/ai/prompts.ts`

### Files Modified
- `src/lib/ai/generator.ts` - Added reasoning to all WithAnalysis functions, uses loadSystemPrompt()
- `src/lib/ai/parser.ts` - Uses loadSystemPrompt() and loadParsingPrompt()

### Benefits
- **All sections now have reasoning**: Every AI-generated section includes reasoning data
- **Comprehensive sentence highlighting**: Users can click any justifiable sentence to see rationale
- **Maintainable prompts**: Prompts are in markdown files, easy to review and update
- **Version control**: Prompt changes are visible in git history
- **Separation of concerns**: Prompts separate from code logic
- **FCA compliance**: Complete audit trail for all AI-generated content

---

## Session Date: 25 January 2026 (Part 4)

### Feature: Improved Report Rendering with View/Review/Edit Modes

#### Problem
1. The report page had an unnecessary "Preview" tab that duplicated functionality
2. Users wanted to see the rendered report directly with interactive features (sentence highlighting)
3. There was no way for users to provide feedback on specific sentences like code review on GitHub

#### Solution
Implemented a new three-mode report viewing system with GitHub-style review comments:

### New View Modes

| Mode | Description | Interaction |
|------|-------------|-------------|
| **View** | Default mode showing rendered report with interactive sentence highlighting | Click sentences to see AI reasoning |
| **Review** | Review mode for adding comments to specific sentences | Click any sentence to add a review comment |
| **Edit** | Markdown editing mode | Click Edit button on any section to modify content |

### Review Mode Features

1. **Sentence-Level Comments**: Click on any sentence to add a review comment (like GitHub code review)
2. **Comment Indicators**: Sentences with comments show a blue highlight and comment count badge
3. **Review Comments Panel**: Shows all pending comments with ability to remove them
4. **Incorporate Review Comments**: Button that sends all comments to AI to regenerate affected sections

### How Review Mode Works

```mermaid
sequenceDiagram
    participant User
    participant ReportPage
    participant SentenceWithRationale
    participant ReviewDialog
    participant RegenerateAPI
    participant Claude

    User->>ReportPage: Click "Review" button
    ReportPage->>ReportPage: Switch to review mode
    User->>SentenceWithRationale: Click on sentence
    SentenceWithRationale->>ReviewDialog: Open comment dialog
    User->>ReviewDialog: Enter feedback
    ReviewDialog->>ReportPage: Save comment to state
    User->>ReportPage: Click "Incorporate Review Comments"
    ReportPage->>RegenerateAPI: POST with review comments
    RegenerateAPI->>Claude: Regenerate sections with feedback
    Claude-->>RegenerateAPI: Updated content
    RegenerateAPI-->>ReportPage: Success
    ReportPage->>ReportPage: Clear comments, switch to view mode
```

### Files Created

1. **`src/components/reports/ReviewCommentPopover.tsx`**
   - Dialog component for adding review comments to sentences
   - Shows the selected sentence and input for feedback
   - Supports adding new comments

### Files Modified

1. **`src/types/index.ts`**
   - Added `ReviewComment` interface with:
     - `id` - Unique identifier
     - `sentenceId` - Reference to the sentence
     - `sectionId` - Reference to the section
     - `sentence` - The sentence text
     - `comment` - User's feedback
     - `createdAt` - Timestamp
     - `resolved` - Whether comment has been addressed

2. **`src/components/reports/SentenceWithRationale.tsx`**
   - Added `ViewMode` type export (`'view' | 'review' | 'edit'`)
   - Added `mode`, `reviewComments`, `onAddComment`, `sectionId` props
   - In review mode: all sentences are clickable to add comments
   - In view mode: only sentences with rationales are interactive
   - Visual indicators for sentences with comments (blue highlight, comment count)

3. **`src/app/clients/[id]/reports/[reportId]/page.tsx`**
   - Removed tabs (Edit/Preview) - replaced with unified view
   - Added mode toggle bar with View/Review/Edit buttons
   - Added review mode instructions panel
   - Added review comments panel showing pending comments
   - Added "Incorporate Review Comments" button
   - State management for view mode and review comments
   - Functions for adding, removing, and incorporating comments

4. **`src/app/api/reports/[id]/regenerate/route.ts`**
   - Added support for `incorporateReviewComments` flag
   - Added support for `reviewComments` array in request body
   - Groups comments by section and regenerates affected sections
   - Builds context from review comments for Claude to incorporate feedback

### User Experience

1. **View Mode** (Default)
   - See rendered report with interactive sentence highlighting
   - Hover over sentences to see highlight, click to view AI reasoning
   - Edit and regenerate buttons available for each section

2. **Review Mode**
   - Click "Review" button to enter review mode
   - Blue instructions panel explains how to use
   - Click any sentence to open comment dialog
   - Enter feedback and submit
   - Comments appear in panel at top
   - Sentences with comments show blue highlight and count badge
   - Click "Incorporate Review Comments" to regenerate

3. **Edit Mode**
   - Click "Edit" button to enter edit mode
   - Each section shows Edit button
   - Click to open markdown editor for that section
   - Save or cancel changes

### API Enhancement

The `/api/reports/[id]/regenerate` endpoint now accepts:

```typescript
{
  // Original single-section regeneration
  sectionId?: string;
  additionalContext?: string;
  
  // New review comments incorporation
  incorporateReviewComments?: boolean;
  reviewComments?: ReviewComment[];
}
```

When `incorporateReviewComments` is true:
1. Groups comments by section
2. For each section with comments, builds context string
3. Regenerates section with instructions to incorporate feedback
4. Creates new version with change description

### Benefits

- **No more Preview tab**: Report is always rendered with full interactivity
- **GitHub-style review**: Familiar workflow for commenting on specific content
- **AI-assisted editing**: Comments are incorporated by AI, not manual editing
- **Audit trail**: Each incorporation creates a new version with change log
- **Efficient workflow**: Review multiple sections at once, then batch incorporate

---

## Session Date: 25 January 2026 (Part 5)

### Feature: GitHub-Style Version Diff Comparison & PDF Export with Legal Requirements

#### Problem
1. When a report has multiple versions, there was no way to compare changes between versions
2. Once a report was finalized, there was no way to generate a professional PDF with all the required legal disclosures
3. Users needed a way to send the final report to clients

#### Solution
Implemented two major features:

### 1. Version Diff Comparison (GitHub-Style)

A side-by-side diff view that allows users to compare any two versions of a report.

#### Features
- **Version Selectors**: Two dropdowns to select "Compare Version X with Version Y"
- **Side-by-Side Layout**: Each section shown with old content on left, new content on right
- **Diff Highlighting**: 
  - Green background for added text
  - Red background with strikethrough for removed text
  - Word-level diff precision using the `diff` library
- **Change Statistics**: Shows number of words added/removed per section and overall
- **Section-by-Section**: Each report section compared independently
- **Toggle Button**: "Compare Versions" button in the mode bar to switch between normal view and diff view

#### Files Created
- `src/components/reports/VersionDiffView.tsx` - Main diff comparison component
- `src/components/ui/select.tsx` - shadcn/ui Select component for version dropdowns

#### Dependencies Added
- `diff` - Text comparison library for computing word-level diffs
- `@radix-ui/react-select` - Select dropdown primitive

### 2. PDF Export with Legal Requirements

Professional PDF generation that includes all FCA-required legal disclosures.

#### Features
- **Complete Report Content**: All sections rendered in professional PDF format
- **Header on Every Page**: Client name, report date, adviser name, firm details, FCA number
- **Legal Sections**: 
  - Regulatory Status (FCA authorization)
  - FSCS Compensation Coverage (up to £85,000)
  - Investment Risk Warning (highlighted box)
  - Complaints Procedure (including FOS reference)
  - Cancellation Rights
  - Document Retention Notice
  - Data Protection Statement
- **Signature Section**:
  - Client acknowledgement with signature line
  - Adviser declaration with signature line
  - Date fields
- **Professional Styling**: 
  - A4 format
  - Page numbers
  - Footer with firm details on every page
  - Blue accent color scheme

#### Files Created
- `src/lib/pdf/legal-content.ts` - All legal text constants with template functions
- `src/lib/pdf/report-template.tsx` - React-PDF template with all components
- `src/app/api/reports/[id]/pdf/route.ts` - API endpoint for PDF generation

#### Dependencies Added
- `@react-pdf/renderer` - React-based PDF generation library

### 3. Send to Client UI

When a report status is set to "final", a banner appears with options to send to the client.

#### Features
- **Conditional Display**: Only shows when `report.status === 'final'`
- **Download PDF Button**: Generates and downloads the PDF with all legal requirements
- **Email to Client Button**: Opens email client with pre-filled subject and body
- **Professional Banner**: Green gradient banner with checkmark icon

#### UI Elements Added to Report Page
- "Compare Versions" toggle button in the mode bar
- Green "Report Finalized" banner when status is final
- "Download PDF" button with loading state
- "Email to Client" button

### Implementation Details

#### Legal Content Structure
```typescript
interface FirmDetails {
  firmName: string;
  fcaNumber: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
}

const LEGAL_CONTENT = {
  regulatoryStatus: (firm) => `...`,
  complaintsProcess: (firm) => `...`,
  fscsCompensation: `...`,
  investmentRiskWarning: `...`,
  cancellationRights: `...`,
  documentRetention: `...`,
  dataProtection: (firm) => `...`,
  basisOfAdvice: (date) => `...`,
};
```

#### PDF API Response
- Returns PDF binary with `Content-Type: application/pdf`
- Sets `Content-Disposition: attachment` for download
- Filename format: `{ClientName}_{ReportTitle}_v{Version}.pdf`

#### Environment Variables for Firm Details
- `NEXT_PUBLIC_FIRM_NAME`
- `NEXT_PUBLIC_FCA_NUMBER`
- `NEXT_PUBLIC_FIRM_ADDRESS`
- `NEXT_PUBLIC_FIRM_PHONE`
- `NEXT_PUBLIC_FIRM_EMAIL`
- `NEXT_PUBLIC_FIRM_WEBSITE`

### Files Modified
- `src/app/clients/[id]/reports/[reportId]/page.tsx`:
  - Added VersionDiffView import and integration
  - Added Compare Versions toggle button
  - Added showDiffView state
  - Added Send to Client banner with Download PDF and Email buttons
  - Added handleDownloadPdf and handleEmailClient functions
  - New icons: GitCompare, Download, Mail, Send, CheckCircle2

### User Flow

#### Version Comparison
1. Navigate to any report with multiple versions
2. Click "Compare Versions" button in the mode bar
3. Select the two versions to compare using dropdowns
4. View side-by-side diff with highlighted changes
5. See statistics showing words added/removed per section

#### PDF Export
1. Set report status to "Final" using the status dropdown
2. Green "Report Finalized" banner appears
3. Click "Download PDF" to generate and download the report
4. Or click "Email to Client" to open email with pre-filled content

### Legal Requirements Included in PDF

Based on FCA COBS 9.4.7, Consumer Duty 2023, and MiFID II:

| Requirement | Section in PDF |
|-------------|----------------|
| FCA Authorization | Regulatory Status |
| FCA Registration Number | Header + Footer |
| FSCS Coverage | Compensation Section |
| Risk Warning | Highlighted Warning Box |
| Complaints Procedure | Complaints Section |
| FOS Reference | Complaints Section |
| Cancellation Rights | Cancellation Section |
| Document Retention (10 years) | Retention Notice |
| Data Protection (GDPR) | Data Protection Section |
| Client Signature | Signature Section |
| Adviser Sign-off | Signature Section |

### Benefits

- **Transparency**: Easy comparison of changes between report versions
- **Compliance**: All required legal disclosures automatically included in PDF
- **Professional Output**: High-quality PDF suitable for client delivery
- **Audit Trail**: Every version preserved and comparable
- **Efficiency**: One-click PDF generation with all requirements

---

## Session Date: 25 January 2026 (Part 6)

### Bug Fix: Review Comments Not Being Incorporated by AI

#### Problem
When users added review comments and clicked "Incorporate Review Comments", the AI was not actually incorporating the feedback. Instead, it would regenerate sections from scratch using hardcoded default values (e.g., "SIPP £100,000 for Alt Salman"), ignoring both the review comments AND the original recommendation data from the analysis.

#### Root Causes Identified

**Bug 1: Review context not passed to AI**
- The regeneration route correctly built a `reviewContext` string with all comments
- This context was passed to `regenerateSection()` as the `additionalContext` parameter
- BUT `regenerateSection()` in `generator.ts` accepted this parameter but never used it
- Each section generator was called without any context about the review comments

**Bug 2: Hardcoded recommendation data**
- During regeneration, recommendation data was hardcoded to default values:
  ```typescript
  const recommendationData: RecommendationData = {
    productType: 'SIPP',     // Hardcoded!
    provider: 'Transact',    // Hardcoded!
    amount: 100000,          // This is why users saw "100k SIPP"!
    // ...
  };
  ```
- The original AI analysis was stored in `_analysis` within the report content but never read during regeneration

#### Solution Implemented

##### 1. Extract Stored Analysis During Regeneration

Modified `regenerate/route.ts` to read the `_analysis` from stored report content:

```typescript
const currentContent: ReportContent & { _analysis?: ComprehensiveAnalysis } = JSON.parse(latestVersion.content);

const storedAnalysis = currentContent._analysis;
const primaryRec = storedAnalysis?.recommendations?.find(r => r.priority === 'primary');

const recommendationData: RecommendationData = {
  productType: primaryRec?.productType || 'Unknown',
  provider: primaryRec?.provider || 'Unknown',
  amount: primaryRec?.amount || 0,
  // ... uses actual analysis data
  allRecommendations: storedAnalysis?.recommendations || [],
};
```

##### 2. Pass Context and Existing Content to Section Generators

Updated `regenerateSection()` to pass both the review context and existing section content:

```typescript
export async function regenerateSection(
  sectionId: string,
  options: GenerateReportOptions,
  additionalContext?: string,
  existingContent?: string  // NEW: current section content
): Promise<ReportSection> {
  switch (sectionId) {
    case 'executive-summary':
      return generateExecutiveSummary(client, recommendation, meetingDate, additionalContext, existingContent);
    // ... all section generators now receive context
  }
}
```

##### 3. Enhanced Section Generators with Revision Mode

Each section generator now supports two modes:

**Generation Mode** (no existing content):
- Generates content from scratch using client data and recommendations

**Revision Mode** (with existing content and review comments):
- Shows the AI the current content
- Provides all review comments as context
- Instructs AI to make targeted modifications
- Preserves content not mentioned in feedback
- Maintains accuracy of recommendation data

Example prompt for revision mode:
```
You are revising the "My Recommendation" section based on review feedback.

CURRENT CONTENT TO REVISE:
${existingContent}

${additionalContext}  // Contains all review comments

ORIGINAL RECOMMENDATIONS (keep these accurate):
- Primary: SIPP with Transact: £45,000
- Secondary: ISA with Vanguard: £20,000

REVISION INSTRUCTIONS:
1. Make targeted modifications to address each review comment
2. PRESERVE all recommendation details unless feedback specifically asks to change them
3. Maintain the suitability statements and reasoning
...
```

##### 4. Updated RecommendationData Type

Added `allRecommendations` property to support multi-recommendation reports:

```typescript
export interface RecommendationData {
  productType: string;
  provider: string;
  amount: number;
  // ... existing fields
  allRecommendations?: Array<{
    id: string;
    priority: 'primary' | 'secondary' | 'tertiary';
    productType: string;
    provider: string;
    amount: number;
    investmentStrategy: string;
    riskLevel: string;
    charges: { platform, fund, adviser, total };
    rationale: string;
    suitabilityStatement: string;
    risks: string[];
    alternatives: Array<{ description, whyNotChosen }>;
  }>;
}
```

### Files Modified

1. **`src/app/api/reports/[id]/regenerate/route.ts`**
   - Import `ComprehensiveAnalysis` type
   - Extract `_analysis` from stored report content
   - Use original recommendation data instead of hardcoded defaults
   - Pass current section content to `regenerateSection()`

2. **`src/lib/ai/generator.ts`**
   - Added `allRecommendations` property to `RecommendationData`
   - Updated `regenerateSection()` signature to include `existingContent`
   - Updated ALL section generator functions:
     - `generateExecutiveSummary()`
     - `generateClientObjectives()`
     - `generateRelevantCircumstances()`
     - `generateRiskProfile()`
     - `generateRecommendation()`
     - `generateCostsAndCharges()`
     - `generateRisksAndDisadvantages()`
     - `generateNextSteps()`
     - `generateImportantInformation()`
   - Each generator now has revision mode prompts when `existingContent` and `additionalContext` are provided
   - Made `generateNextSteps()` and `generateImportantInformation()` async

### Data Flow After Fix

```mermaid
flowchart TD
    A[User adds review comment] --> B[Click Incorporate Comments]
    B --> C["POST /api/reports/[id]/regenerate"]
    C --> D[Extract _analysis from report content]
    D --> E[Get original recommendation data]
    E --> F[Get current section content]
    F --> G[Build reviewContext with feedback]
    G --> H["regenerateSection(id, opts, reviewContext, existingContent)"]
    H --> I["generateSection(..., additionalContext, existingContent)"]
    I --> J[AI receives: current content + review feedback + client data]
    J --> K[AI makes TARGETED modifications]
    K --> L[New version created with incorporated feedback]
```

### Benefits

- **Correct Recommendations**: AI now uses the original analysis data, not hardcoded defaults
- **Targeted Revisions**: AI modifies only what's mentioned in feedback, preserves the rest
- **Context Preservation**: Full client context and recommendation data available during revision
- **Multi-Recommendation Support**: Works correctly for reports with multiple recommendations
- **Audit Trail**: Each revision creates a new version with change description

---

## Session Date: 25 January 2026 (Part 7)

### Feature: Cascade Section Regeneration for Document Consistency

#### Problem
When a review comment changed one section significantly (e.g., changing the recommendation from "SIPP £100,000" to "ISA £50,000"), other sections remained inconsistent:
- Executive Summary still showed the old recommendation
- Costs & Charges were still calculated on old amounts
- Risks & Disadvantages still referenced the old product type

#### Solution
Implemented a cascade regeneration system that automatically updates dependent sections when a section is modified.

### Section Dependency Graph

```mermaid
flowchart TD
    subgraph core [Core Data Sections]
        CO[clientObjectives]
        RC[relevantCircumstances]
        RP[riskProfile]
    end
    
    subgraph dependent [Dependent Sections]
        REC[recommendation]
        CC[costsAndCharges]
        RAD[risksAndDisadvantages]
        ES[executiveSummary]
    end
    
    CO -->|informs| REC
    RC -->|informs| REC
    RP -->|constrains| REC
    
    REC -->|drives| CC
    REC -->|drives| RAD
    REC -->|summarized in| ES
    
    CC -->|referenced in| ES
    RP -->|mentioned in| ES
```

### Dependency Rules

| When This Changes | Also Regenerate These |
|---|---|
| `recommendation` | `executiveSummary`, `costsAndCharges`, `risksAndDisadvantages` |
| `riskProfile` | `recommendation` (then cascade) |
| `clientObjectives` | `recommendation` (then cascade) |
| `relevantCircumstances` | `recommendation` (then cascade) |
| `costsAndCharges` | `executiveSummary` |

### Implementation

#### 1. Section Dependencies Map

Added `SECTION_DEPENDENCIES` constant in `generator.ts`:

```typescript
const SECTION_DEPENDENCIES: Record<string, string[]> = {
  'recommendation': ['executive-summary', 'costs-and-charges', 'risks-and-disadvantages'],
  'risk-profile': ['recommendation'],  // Will cascade further
  'client-objectives': ['recommendation'],
  'relevant-circumstances': ['recommendation'],
  'costs-and-charges': ['executive-summary'],
  'risks-and-disadvantages': [],
  'executive-summary': [],
  'next-steps': [],
  'important-information': [],
};
```

#### 2. Cascade Regeneration Function

New `regenerateSectionWithCascade()` function that:
1. Regenerates the primary section with review comments
2. Gets all dependent sections (including cascading dependencies)
3. Regenerates each dependent section with consistency context
4. Returns all updated sections and list of regenerated section IDs

```typescript
export async function regenerateSectionWithCascade(
  sectionId: string,
  options: GenerateReportOptions,
  additionalContext: string,
  existingContent: string,
  fullReportContent: ReportContent
): Promise<CascadeRegenerationResult>
```

#### 3. Consistency Context

When regenerating dependent sections, the AI receives context about what changed:

```
IMPORTANT: The "My Recommendation" section has been updated and this section 
must be regenerated for consistency.

=== UPDATED MY RECOMMENDATION CONTENT ===
[new recommendation content here]
===

Please regenerate this section to be FULLY CONSISTENT with the above changes:
1. Update any references to recommendations, amounts, products, or providers
2. Recalculate any figures (costs, percentages, projections) based on new amounts
3. Ensure risk descriptions match the new product types
4. Maintain regulatory compliance and client-specific justifications
```

### Files Modified

1. **`src/lib/ai/generator.ts`**
   - Added `SECTION_DEPENDENCIES` constant
   - Added `SECTION_KEY_MAP` for section ID conversion
   - Added `getSectionKey()` helper
   - Added `getDependentSections()` for recursive dependency resolution
   - Added `buildConsistencyContext()` for dependent section context
   - Added `regenerateSectionWithCascade()` function
   - Added `CascadeRegenerationResult` interface

2. **`src/app/api/reports/[id]/regenerate/route.ts`**
   - Imported `regenerateSectionWithCascade`
   - Updated review comment incorporation to use cascade
   - Track all regenerated sections (including cascades)
   - Enhanced change description to show cascaded sections

### User Experience

1. User adds review comment: "Change recommendation to ISA with £50,000"
2. User clicks "Incorporate Review Comments"
3. System regenerates (with cascade):
   - Recommendation section (with the comment)
   - Executive Summary (updated to reflect new recommendation)
   - Costs & Charges (recalculated for new amount)
   - Risks & Disadvantages (updated for ISA-specific risks)
4. New version created with description: "Incorporated 1 review comment(s) in 1 section(s), regenerated 3 additional section(s) for consistency. Total sections updated: recommendation, executive-summary, costs-and-charges, risks-and-disadvantages"

### Benefits

- **Document Consistency**: All sections stay in sync when one changes
- **Automatic Recalculation**: Costs and figures are recalculated for new amounts
- **Risk Alignment**: Risk descriptions update to match new product types
- **Audit Trail**: Change description lists all sections that were updated
- **Recursive Cascades**: Changes to client objectives cascade to recommendation, then to its dependents

---

### Bug Fix: sentenceRationales.forEach is not a function

#### Problem
Runtime TypeError when viewing a report:
```
sentenceRationales.forEach is not a function
```

The `sentenceRationales` prop was expected to be an array but sometimes came in as a non-array value (object or other type), causing the `forEach` call to fail.

#### Solution
Added defensive validation in `SentenceWithRationale.tsx`:

```typescript
// Ensure sentenceRationales is actually an array (defensive check)
const validRationales = useMemo(() => {
  if (!sentenceRationales) return [];
  if (!Array.isArray(sentenceRationales)) {
    console.warn('sentenceRationales is not an array:', typeof sentenceRationales);
    return [];
  }
  return sentenceRationales;
}, [sentenceRationales]);
```

Now the component gracefully handles cases where `sentenceRationales` is undefined, null, or not an array.

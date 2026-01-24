# lets-saturn - AI-Powered Suitability Report Generator

lets-saturn is an AI-powered platform for generating FCA-compliant suitability reports for UK financial advisers. It automates the most time-consuming part of the financial advice process, turning client data into personalised, defensible reports in minutes instead of hours.

## Features

- **Client CRM**: Manage client profiles with status tracking through the advice journey
- **Document Upload & AI Parsing**: Upload fact-finds, meeting notes, statements, and financial models. AI extracts structured data automatically
- **AI Report Generation**: Generate comprehensive suitability reports using Claude, following FCA COBS 9.4 requirements
- **Adviser Review**: Edit any section, with full version history and audit trail
- **Version Control**: Track all changes with ability to revert to previous versions

## Tech Stack

- **Framework**: Next.js 16 with App Router (TypeScript)
- **UI**: Tailwind CSS + shadcn/ui
- **Database**: SQLite via Prisma (upgradeable to Postgres for production)
- **AI**: Anthropic Claude API
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Anthropic API key (get one at https://console.anthropic.com)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/lets-saturn.git
cd lets-saturn
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY="your-api-key-here"
```

4. Initialize the database:
```bash
npx prisma migrate dev
```

5. (Optional) Seed with test data:
```bash
npm run db:seed
```

6. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Test Clients

The seed script creates 5 realistic test clients:

1. **Sarah and James Mitchell** - Married couple, pension consolidation
2. **Alt Salman** - Tech entrepreneur preparing for AGI/ASI
3. **Margaret Chen** - Recently widowed, vulnerability considerations
4. **Raj and Priya Patel** - Young NHS professionals, first-time investors
5. **Dr. Robert Williams** - Complex tax situation, NHS pension taper

## Project Structure

```
lets-saturn/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── api/            # API routes
│   │   ├── clients/        # Client pages
│   │   └── page.tsx        # Dashboard
│   ├── components/         # React components
│   │   ├── ui/            # shadcn/ui components
│   │   ├── clients/       # Client components
│   │   └── documents/     # Document components
│   ├── lib/               # Utility functions
│   │   ├── ai/           # Claude integration
│   │   └── db.ts         # Prisma client
│   └── types/            # TypeScript types
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed data
├── knowledge/            # Reference documents
└── uploads/             # Uploaded client files
```

## Deployment to Vercel

1. Push your code to GitHub

2. Import to Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Add environment variables:
     - `DATABASE_URL`: Use Vercel Postgres or another hosted database
     - `ANTHROPIC_API_KEY`: Your Claude API key

3. For production, switch to Vercel Postgres:
   - Create a Postgres database in Vercel
   - Update the DATABASE_URL
   - Update `prisma/schema.prisma` to use `provider = "postgresql"`

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/clients` | GET | List all clients |
| `/api/clients` | POST | Create a new client |
| `/api/clients/[id]` | GET | Get client details |
| `/api/clients/[id]` | PUT | Update client |
| `/api/clients/[id]` | DELETE | Delete client |
| `/api/documents` | POST | Upload document |
| `/api/documents/[id]` | GET | Get document |
| `/api/documents/[id]/parse` | POST | Parse document with AI |
| `/api/reports` | POST | Generate new report |
| `/api/reports/[id]` | GET | Get report |
| `/api/reports/[id]` | PUT | Update report (creates new version) |

## Regulatory Context

This tool is designed to assist UK financial advisers in creating FCA-compliant suitability reports. Key regulatory frameworks considered:

- **FCA COBS 9.4**: Suitability report requirements
- **Consumer Duty 2023**: Outcomes-focused regulation
- **SM&CR**: Accountability for AI decisions

**Important**: AI-generated content must always be reviewed by a qualified adviser before being sent to clients. The adviser retains full responsibility for the advice.

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## License

MIT License - see LICENSE file for details.

---

Built for the lets-saturn hackathon - democratizing financial advice through AI.

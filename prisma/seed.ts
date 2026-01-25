import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir, readFile, copyFile, stat } from 'fs/promises';
import { join } from 'path';
import {
  generateMitchellDocuments,
  generateSalmanDocuments,
  generateChenDocuments,
  generatePatelDocuments,
  generateWilliamsDocuments,
  GeneratedDocument,
} from '../scripts/generate-sample-documents';
import { sampleReports } from '../src/lib/seed-data';

const prisma = new PrismaClient();

// Test client profiles
const testClients = [
  {
    name: 'Sarah and James Mitchell',
    email: 'mitchell.family@email.com',
    phone: '+44 7700 900123',
    address: '45 Oak Avenue, Bristol, BS8 4HG',
    dateOfBirth: '1974-03-15',
    notes: 'Married couple, both in public sector roles. Primary focus is pension consolidation and retirement planning. James less engaged with financial planning - solution needs to be simple for Sarah to manage alone.',
    status: 'research',
    profile: JSON.stringify({
      objectives: [
        {
          description: 'Build a combined retirement fund providing £28,000 per year from age 62',
          priority: 'primary',
          timeframe: '10 years',
          targetAmount: 390000,
          clientQuote: 'We want to be able to go part-time in our early 60s and know we won\'t run out of money.',
        },
        {
          description: 'Consolidate multiple pensions into single arrangement',
          priority: 'secondary',
          timeframe: 'By April 2026',
          clientQuote: 'We don\'t want pensions scattered everywhere that we forget about.',
        },
      ],
      financialFacts: [
        { category: 'asset', type: 'Pension - Scottish Widows', value: 62400, provider: 'Scottish Widows' },
        { category: 'asset', type: 'Pension - Standard Life', value: 78300, provider: 'Standard Life' },
        { category: 'asset', type: 'Pension - Aviva', value: 46800, provider: 'Aviva' },
        { category: 'asset', type: 'ISA Savings', value: 45000 },
        { category: 'asset', type: 'Cash Savings', value: 22000 },
        { category: 'liability', type: 'Mortgage', value: 48000, notes: 'Cleared by 2031' },
        { category: 'income', type: 'Combined Salary', value: 95000 },
      ],
      riskStatements: [
        { type: 'atr', statement: 'Balanced risk profile', score: 52, level: 'Balanced' },
        { type: 'cfl', statement: 'Medium-high capacity due to 10+ year horizon and adequate emergency fund', level: 'Medium-High' },
        { type: 'general', statement: 'If it drops 10%, fine. 30%? I\'d be worried.' },
      ],
      constraints: [
        'Don\'t want to take excessive risk - uncomfortable with losing more than 20% in a bad year',
        'Want to maintain at least £15,000 in accessible cash savings',
        'Solution needs to be simple for Sarah to manage alone if needed',
      ],
      clientQuotes: [
        'We\'re not looking to be wealthy — just comfortable and secure.',
        'I don\'t want to be checking it every day and panicking.',
        'I don\'t want to have to make decisions about which funds to buy.',
      ],
    }),
  },
  {
    name: 'Alt Salman',
    email: 'alt.salman@techfuture.io',
    phone: '+44 7700 900456',
    address: '12 Innovation Hub, London, EC2A 1NT',
    dateOfBirth: '1988-11-22',
    notes: 'Tech entrepreneur and early AI company investor. Preparing for life after AGI and ASI. Unconventional goals focused on wealth preservation through technological disruption. Significant concentrated position in tech equity. Philosophical about the future of work and money.',
    status: 'data_gathering',
    profile: JSON.stringify({
      objectives: [
        {
          description: 'Diversify away from concentrated tech equity positions before potential AGI impact',
          priority: 'primary',
          timeframe: '2-5 years',
          clientQuote: 'If AGI arrives in 3-5 years, I need my wealth to survive the transition regardless of what happens to tech valuations.',
        },
        {
          description: 'Maintain optionality and liquidity for rapid pivots in a post-AGI world',
          priority: 'primary',
          clientQuote: 'Traditional retirement planning assumes the world stays roughly the same. I\'m planning for a world that might be fundamentally different.',
        },
        {
          description: 'Build income streams that don\'t depend on human labor value',
          priority: 'secondary',
          timeframe: 'Ongoing',
          clientQuote: 'If ASI can do any job better than humans, what does that mean for investment income versus labor income?',
        },
      ],
      financialFacts: [
        { category: 'asset', type: 'Tech Company Equity (vested)', value: 2500000, provider: 'Various AI startups' },
        { category: 'asset', type: 'Crypto Holdings', value: 450000, notes: 'BTC, ETH, and various AI tokens' },
        { category: 'asset', type: 'SIPP', value: 180000, provider: 'AJ Bell' },
        { category: 'asset', type: 'ISA Portfolio', value: 120000, provider: 'Interactive Investor' },
        { category: 'asset', type: 'Cash (Multi-currency)', value: 300000 },
        { category: 'income', type: 'Consulting/Advisory', value: 250000, notes: 'Varies significantly year to year' },
      ],
      riskStatements: [
        { type: 'atr', statement: 'Very high risk tolerance for tech and innovation investments', score: 85, level: 'Adventurous' },
        { type: 'cfl', statement: 'High capacity for loss given no dependents and alternative income sources', level: 'High' },
        { type: 'general', statement: 'I\'m comfortable with volatility - I\'ve seen my net worth swing 50% in a month. What I\'m not comfortable with is being caught flat-footed by technological change.' },
      ],
      constraints: [
        'No traditional pension advice needed - skeptical of 40-year planning horizons',
        'Interested in inflation-linked and real asset exposure',
        'Wants to maintain significant liquidity at all times',
        'ESG considerations - no fossil fuels, no companies working against AI safety',
      ],
      clientQuotes: [
        'The financial planning industry is optimizing for a future that may not exist.',
        'I want a portfolio that makes sense if AGI happens in 5 years AND if it takes 20 years.',
        'Money might work very differently in 10 years. I\'m not sure traditional wealth preservation strategies will apply.',
      ],
    }),
  },
  {
    name: 'Margaret Chen',
    email: 'm.chen.widow@email.co.uk',
    phone: '+44 7700 900789',
    address: '8 Rosewood Lane, Guildford, GU1 4NS',
    dateOfBirth: '1957-08-03',
    notes: 'Recently widowed, husband passed 6 months ago. Needs careful handling - potential vulnerability. Inherited husband\'s pensions and investments. Primary need is sustainable income drawdown. Very cautious risk tolerance.',
    status: 'research',
    profile: JSON.stringify({
      objectives: [
        {
          description: 'Generate sustainable income of £32,000 per year to maintain current lifestyle',
          priority: 'primary',
          clientQuote: 'I just want to know I can pay my bills and not worry. Peter always handled the finances.',
        },
        {
          description: 'Simplify financial arrangements - too many accounts and providers',
          priority: 'secondary',
          clientQuote: 'I have letters from 7 different companies. I don\'t understand half of them.',
        },
        {
          description: 'Preserve capital for potential care needs in later life',
          priority: 'secondary',
          timeframe: '10-15 years',
        },
      ],
      financialFacts: [
        { category: 'asset', type: 'SIPP (inherited from husband)', value: 520000, provider: 'Standard Life' },
        { category: 'asset', type: 'Personal Pension', value: 95000, provider: 'Aviva' },
        { category: 'asset', type: 'ISA', value: 85000, provider: 'Hargreaves Lansdown' },
        { category: 'asset', type: 'Cash Savings', value: 45000, provider: 'Various banks' },
        { category: 'asset', type: 'Property (owned outright)', value: 650000 },
        { category: 'income', type: 'State Pension', value: 11500 },
        { category: 'income', type: 'Widow\'s Pension (from Peter\'s employer)', value: 8500 },
      ],
      riskStatements: [
        { type: 'atr', statement: 'Very cautious - terrified of losing capital', score: 25, level: 'Cautious' },
        { type: 'cfl', statement: 'Low capacity - reliant on investment income, limited ability to recover from losses', level: 'Low' },
        { type: 'general', statement: 'Peter lost money in the 2008 crash. I don\'t want that to happen to me.' },
      ],
      constraints: [
        'Must maintain minimum income of £32,000 gross',
        'Wants to minimize complexity - single provider if possible',
        'Health concerns - may need care in 10-15 years',
        'No dependents but wants to leave something to nieces',
        'VULNERABILITY FLAG: Recent bereavement, financial inexperience',
      ],
      clientQuotes: [
        'I don\'t understand investments. I just need someone I can trust.',
        'My biggest fear is running out of money before I run out of life.',
        'Peter always said to be careful with money. I want to honor that.',
      ],
    }),
  },
  {
    name: 'Raj and Priya Patel',
    email: 'patelfamily2024@gmail.com',
    phone: '+44 7700 900234',
    address: '23 Maple Drive, Birmingham, B15 2TT',
    dateOfBirth: '1989-05-17',
    notes: 'Young professional couple with toddler. Both work in NHS. First-time pension investors beyond auto-enrollment. Want to maximize growth while managing mortgage. Focus on long-term wealth building.',
    status: 'data_gathering',
    profile: JSON.stringify({
      objectives: [
        {
          description: 'Build retirement fund targeting £500,000 by age 60',
          priority: 'primary',
          timeframe: '25 years',
          targetAmount: 500000,
          clientQuote: 'We want to retire properly - not work until we drop like our parents.',
        },
        {
          description: 'Maximize tax relief on pension contributions as higher-rate taxpayers',
          priority: 'secondary',
          clientQuote: 'We\'re both 40% taxpayers now - seems silly not to use that.',
        },
        {
          description: 'Start saving for daughter\'s university (or equivalent)',
          priority: 'secondary',
          timeframe: '17 years',
          targetAmount: 50000,
        },
      ],
      financialFacts: [
        { category: 'asset', type: 'NHS Pension (Raj)', value: 35000, provider: 'NHS Pensions', notes: 'DB scheme' },
        { category: 'asset', type: 'NHS Pension (Priya)', value: 28000, provider: 'NHS Pensions', notes: 'DB scheme' },
        { category: 'asset', type: 'SIPP (Raj from prev employer)', value: 15000, provider: 'Nest' },
        { category: 'asset', type: 'Cash Savings', value: 25000 },
        { category: 'asset', type: 'JISA for daughter', value: 3000, provider: 'Vanguard' },
        { category: 'liability', type: 'Mortgage', value: 280000, notes: '25 year term, 4.5% fixed' },
        { category: 'income', type: 'Raj Salary', value: 65000 },
        { category: 'income', type: 'Priya Salary', value: 55000 },
      ],
      riskStatements: [
        { type: 'atr', statement: 'Growth-focused given long time horizon', score: 68, level: 'Moderately Adventurous' },
        { type: 'cfl', statement: 'High capacity - dual income, long time horizon, DB pensions as baseline', level: 'High' },
      ],
      constraints: [
        'Need to maintain mortgage payments (£1,400/month)',
        'Childcare costs limiting spare income currently',
        'Want ethical/sustainable investments where possible',
        'Already have DB pensions - additional contributions should be DC',
      ],
      clientQuotes: [
        'We don\'t want to miss the boat on compound growth.',
        'Our parents didn\'t have pensions - we\'ve seen what that looks like.',
        'We want Anika to have choices we didn\'t have.',
      ],
    }),
  },
  {
    name: 'Dr. Robert Williams',
    email: 'r.williams.consultant@nhs.net',
    phone: '+44 7700 900567',
    address: '1 Harley Mews, London, W1G 8PU',
    dateOfBirth: '1970-02-28',
    notes: 'Hospital consultant with complex tax situation. Multiple pensions from career moves. Significant investment portfolio. Approaching NHS pension taper threshold. Needs sophisticated planning around annual allowance and lifetime allowance (legacy protection).',
    status: 'report_draft',
    profile: JSON.stringify({
      objectives: [
        {
          description: 'Optimize pension contributions around annual allowance and NHS taper',
          priority: 'primary',
          clientQuote: 'I\'m paying 60% tax on pension contributions above the threshold. There must be a better way.',
        },
        {
          description: 'Achieve early retirement at 58 with income of £80,000 per year',
          priority: 'primary',
          timeframe: '3 years',
          targetAmount: 2000000,
        },
        {
          description: 'Tax-efficient extraction of investment portfolio gains',
          priority: 'secondary',
        },
      ],
      financialFacts: [
        { category: 'asset', type: 'NHS Pension (DB)', value: 1200000, provider: 'NHS Pensions', notes: 'Estimated CETV' },
        { category: 'asset', type: 'SIPP (from private hospital)', value: 280000, provider: 'AJ Bell' },
        { category: 'asset', type: 'Personal Pension (old)', value: 95000, provider: 'Scottish Widows' },
        { category: 'asset', type: 'ISA Portfolio', value: 450000, provider: 'Charles Stanley' },
        { category: 'asset', type: 'Investment Bond', value: 200000, provider: 'Prudential' },
        { category: 'asset', type: 'GIA (taxable)', value: 180000, provider: 'Charles Stanley' },
        { category: 'asset', type: 'Cash Savings', value: 75000 },
        { category: 'asset', type: 'Property (BTL)', value: 380000, notes: 'Net of mortgage' },
        { category: 'liability', type: 'BTL Mortgage', value: 120000 },
        { category: 'income', type: 'NHS Salary + Private', value: 180000 },
        { category: 'income', type: 'BTL Rental Income', value: 18000 },
      ],
      riskStatements: [
        { type: 'atr', statement: 'Balanced approach - comfortable with equity exposure but wants capital preservation for near-term retirement', score: 55, level: 'Balanced' },
        { type: 'cfl', statement: 'Medium capacity - significant assets but imminent retirement reduces ability to recover from losses', level: 'Medium' },
      ],
      constraints: [
        'Annual Allowance taper applies - reduced to £10,000',
        'Legacy Lifetime Allowance protection - must not trigger BCE',
        'Wants to maximize NHS pension accrual despite restrictions',
        'Tax efficiency paramount given marginal rate',
        'Estate planning considerations for three adult children',
      ],
      clientQuotes: [
        'I\'ve worked 30 years in the NHS. I want to make sure I get everything I\'m entitled to.',
        'The pension rules keep changing. I need someone who understands the details.',
        'I don\'t want to pay 60% tax on anything if I can avoid it.',
      ],
    }),
  },
];

// Create sample document content for each client
const sampleDocuments = {
  'Sarah and James Mitchell': [
    {
      filename: 'Mitchell_Fact_Find_2026.txt',
      category: 'fact_find',
      content: `FACT FIND DOCUMENT
Client: Sarah and James Mitchell
Date: 15 January 2026
Adviser: David Thompson

PERSONAL DETAILS
Sarah Mitchell - DOB: 15/03/1974 (Age 51)
James Mitchell - DOB: 22/07/1972 (Age 53)
Address: 45 Oak Avenue, Bristol, BS8 4HG
Married since: 1998
Children: Two adult children (non-dependent)

EMPLOYMENT
Sarah: NHS Administrator - £48,000 per annum
James: Local Council - £47,000 per annum
Both in stable public sector roles with defined benefit pension rights

EXISTING PENSIONS
1. Sarah - Scottish Widows (from Tesco role 2005-2015)
   Value: £62,400
   Charges: 1.4% + £60 p.a.
   Fund: With-profits
   
2. James - Standard Life (from previous NHS role)
   Value: £78,300  
   Charges: 0.95%
   Fund: Managed
   
3. James - Aviva (current employer)
   Value: £46,800
   Charges: 0.65%
   Fund: Balanced

OBJECTIVES DISCUSSED
"We want to be able to go part-time in our early 60s and know we won't run out of money."
Target retirement income: £28,000 per year from age 62
Want to consolidate pensions - "not having pensions scattered everywhere that we forget about"

RISK DISCUSSION
Sarah completed Oxford Risk questionnaire - Score: 52 (Balanced)
James did not complete but agrees with Sarah's assessment
James comment: "If it drops 10%, fine. 30%? I'd be worried."
Both confirmed they would NOT sell during market falls`,
    },
    {
      filename: 'Mitchell_Meeting_Notes_Jan2026.txt',
      category: 'meeting_notes',
      content: `MEETING NOTES
Clients: Sarah and James Mitchell
Date: 15 January 2026
Duration: 90 minutes
Present: Sarah Mitchell, James Mitchell, David Thompson (Adviser)

SUMMARY
Initial meeting to discuss retirement planning and pension consolidation.

KEY DISCUSSION POINTS

1. RETIREMENT GOALS
   - Both want to reduce working hours from age 62
   - Target income: £28,000 per year in today's money
   - Sarah: "We're not looking to be wealthy — just comfortable and secure."
   
2. CURRENT SITUATION
   - Three separate pensions causing confusion
   - James admits he "never looks at statements"
   - Sarah manages all household finances
   - Important: Solution must be simple enough for Sarah to manage alone
   
3. RISK TOLERANCE
   - Both describe themselves as "middle of the road"
   - Clear discomfort with large losses
   - James: "I don't want any nasty surprises"
   - Sarah: "I don't want to be checking it every day and panicking"
   
4. CONSTRAINTS
   - Must maintain £15,000 minimum in cash savings
   - Don't want to take "excessive risk"
   - James health concerns (nothing serious but mindful)

ACTION ITEMS
- Obtain transfer values for all three pensions
- Research platform options for consolidation
- Prepare cashflow analysis
- Draft suitability report

NEXT MEETING: 1 February 2026`,
    },
  ],
  'Alt Salman': [
    {
      filename: 'Salman_Initial_Consultation.txt',
      category: 'meeting_notes',
      content: `INITIAL CONSULTATION NOTES
Client: Alt Salman
Date: 20 January 2026
Duration: 2 hours
Location: Client's office, Shoreditch

BACKGROUND
Alt is a tech entrepreneur who has made significant wealth through early-stage AI company investments. He has an unusual perspective on financial planning, viewing traditional approaches as potentially obsolete given technological change.

KEY QUOTES AND OBSERVATIONS

On AGI/ASI:
"If AGI arrives in 3-5 years, I need my wealth to survive the transition regardless of what happens to tech valuations."

"Traditional retirement planning assumes the world stays roughly the same. I'm planning for a world that might be fundamentally different."

"The financial planning industry is optimizing for a future that may not exist."

On Portfolio Construction:
"I've seen my net worth swing 50% in a month. That doesn't bother me. What bothers me is being caught flat-footed by technological change."

"I want a portfolio that makes sense if AGI happens in 5 years AND if it takes 20 years."

"Money might work very differently in 10 years. I'm not sure traditional wealth preservation strategies will apply."

CURRENT HOLDINGS (Approximate)
- Tech equity (vested): £2.5m (concentrated in AI startups)
- Crypto: £450k (BTC, ETH, AI tokens)
- SIPP: £180k
- ISA: £120k
- Cash: £300k (multi-currency)
- Annual consulting income: ~£250k (variable)

OBJECTIVES
1. Diversify away from tech concentration
2. Maintain extreme liquidity
3. Build inflation-resistant income streams
4. Prepare for economic disruption from AGI

CONSTRAINTS
- No traditional 40-year pension planning
- ESG screening: no fossil fuels, no AI safety opponents
- Skeptical of conventional financial products

RISK PROFILE
Despite unconventional views, completed standard ATR questionnaire:
Score: 85 (Adventurous)
Capacity for loss: High (no dependents, multiple income sources)

NOTE: This client requires non-standard approach. Traditional suitability framework may need adaptation.`,
    },
  ],
  'Margaret Chen': [
    {
      filename: 'Chen_Vulnerability_Assessment.txt',
      category: 'fact_find',
      content: `VULNERABILITY ASSESSMENT AND FACT FIND
Client: Margaret Chen
Date: 10 January 2026
Adviser: Sarah Johnson

VULNERABILITY INDICATORS
- Recent bereavement: Husband Peter passed away 6 months ago
- Financial inexperience: Peter handled all finances during marriage
- Emotional state: Still grieving, appears anxious about financial decisions
- Age: 68 - approaching later life considerations

APPROACH TAKEN
- Extended meeting time
- Offered to have family member present (declined)
- Provided written summary of all discussions
- Will follow up within 48 hours

CLIENT CIRCUMSTANCES

PERSONAL
Margaret Chen - DOB: 03/08/1957 (Age 68)
Widowed - husband Peter died July 2025
No children, two nieces (intended beneficiaries)
Lives alone in family home (owned outright)
Good health currently but aware of future care needs

FINANCIAL POSITION

Assets:
- SIPP inherited from Peter: £520,000 (Standard Life)
- Personal Pension: £95,000 (Aviva)
- ISA: £85,000 (Hargreaves Lansdown)
- Cash: £45,000 (various accounts)
- Property: £650,000 (no mortgage)

Income:
- State Pension: £11,500 p.a.
- Peter's employer widow's pension: £8,500 p.a.
- Total guaranteed: £20,000 p.a.
- Shortfall to target: £12,000 p.a.

OBJECTIVES

Primary: "I just want to know I can pay my bills and not worry"
- Target income: £32,000 gross per year
- Priority is security and simplicity
- Wants to consolidate 7 different providers to one

Secondary:
- Preserve capital for potential care needs
- Leave something for nieces

KEY CONCERNS EXPRESSED
"I don't understand investments. I just need someone I can trust."
"My biggest fear is running out of money before I run out of life."
"Peter always said to be careful with money."

RISK PROFILE
ATR Score: 25 (Very Cautious)
CFL: Low - reliant on investment income
Clear anxiety about capital loss
Referenced 2008 crash - Peter lost money

RECOMMENDATION APPROACH
Will need to:
- Provide substantial reassurance
- Keep recommendations simple
- Focus on income security over growth
- Consider sustainable withdrawal rate carefully
- Document all decisions clearly for future reference`,
    },
  ],
  'Raj and Priya Patel': [
    {
      filename: 'Patel_Family_Fact_Find.txt',
      category: 'fact_find',
      content: `FACT FIND - NEW CLIENT
Clients: Raj Patel and Priya Patel
Date: 22 January 2026
Adviser: Michael Brown

PERSONAL DETAILS
Raj Patel - DOB: 17/05/1989 (Age 36)
Priya Patel - DOB: 03/09/1990 (Age 35)
Married: 2018
Child: Anika (age 3)
Address: 23 Maple Drive, Birmingham, B15 2TT

EMPLOYMENT
Raj: NHS Consultant (Radiology) - £65,000
Priya: NHS Registrar (Paediatrics) - £55,000
Both in NHS Pension Scheme (2015 CARE section)

EXISTING PENSIONS
Raj:
- NHS Pension (DB): ~£35,000 value (ongoing accrual)
- Old NEST pension from pre-NHS role: £15,000 (DC)

Priya:
- NHS Pension (DB): ~£28,000 value (ongoing accrual)
- No other pensions

OTHER ASSETS
- Cash savings: £25,000 (emergency fund)
- JISA for Anika: £3,000 (Vanguard)

LIABILITIES
- Mortgage: £280,000 (25-year term, 4.5% fixed until 2027)
- Monthly payment: £1,400
- No other debts

OBJECTIVES
1. "We don't want to miss the boat on compound growth"
   - Target: £500,000 pension fund by age 60 (25 years)
   
2. Maximize tax relief as higher-rate taxpayers
   - Both now in 40% band
   - Want to use pension contributions efficiently

3. Education savings for Anika
   - Target: £50,000 by age 18 (17 years)
   - "We want Anika to have choices we didn't have"

CONSTRAINTS
- Mortgage payments must be maintained
- Childcare costs: £1,200/month (reducing as Anika starts school)
- Want ethical/sustainable investments

RISK PROFILE
ATR Questionnaire: 68 (Moderately Adventurous)
CFL: High (dual income, long horizon, DB pensions as fallback)

Key quote: "Our parents didn't have pensions - we've seen what that looks like."

RECOMMENDATIONS TO CONSIDER
- Additional voluntary contributions to NHS scheme?
- Separate SIPP for flexibility?
- ISA vs pension for shorter-term goals?
- JISA contributions strategy`,
    },
  ],
  'Dr. Robert Williams': [
    {
      filename: 'Williams_Complex_Situation.txt',
      category: 'fact_find',
      content: `COMPLEX CLIENT - DETAILED FACT FIND
Client: Dr. Robert Williams
Date: 18 January 2026
Adviser: Senior Partner - James Harrison

BACKGROUND
Hospital consultant with 30 years NHS service. Complex tax and pension situation requiring specialist advice. Approaching retirement with significant assets but facing annual allowance taper restrictions.

PERSONAL DETAILS
Robert Williams - DOB: 28/02/1970 (Age 55)
Divorced (2015), three adult children
Partner: Elizabeth (not financial dependent)
Address: 1 Harley Mews, London, W1G 8PU

EMPLOYMENT & INCOME
- NHS Consultant: £140,000 base + clinical excellence awards
- Private practice income: £40,000
- Total adjusted income: ~£180,000
- BTL rental income: £18,000

PENSION POSITION

NHS Pension (1995 Section - FINAL SALARY)
- Estimated benefits: £65,000 p.a. from age 60
- Estimated CETV: £1,200,000 (NOT recommending transfer)
- Currently paying reduced contributions due to AA issues

Personal Pensions:
- AJ Bell SIPP: £280,000 (from previous private hospital role)
- Scottish Widows Personal: £95,000 (old policy, high charges)

ANNUAL ALLOWANCE SITUATION
- Threshold income: >£200,000
- Adjusted income: ~£230,000 with NHS pension accrual
- Tapered AA: £10,000
- NHS accrual alone exceeds this
- Currently receiving scheme pays

OTHER ASSETS
- ISA Portfolio: £450,000 (Charles Stanley)
- Investment Bond: £200,000 (Prudential - offshore)
- GIA: £180,000 (unrealized gains ~£60,000)
- Cash: £75,000
- BTL Property: £380,000 (mortgage £120,000)

LIFETIME ALLOWANCE
- Has Fixed Protection 2016 (£1.25m)
- Current total pension value: ~£1,575,000
- EXCEEDS protected amount
- Need to manage BCE events carefully

OBJECTIVES
1. "I've worked 30 years in the NHS. I want to get everything I'm entitled to."
   - Early retirement at 58 (3 years)
   - Target income: £80,000 p.a.
   
2. Tax efficiency paramount
   - "I don't want to pay 60% tax on anything if I can avoid it"
   - Optimize pension contributions around taper
   
3. Estate planning for three children

RISK PROFILE
ATR: 55 (Balanced)
CFL: Medium (near retirement reduces recovery time)

COMPLEXITY FACTORS
- Annual Allowance Taper
- Lifetime Allowance breach
- Fixed Protection requirements
- High marginal tax rate
- Multiple account consolidation opportunity
- Investment bond segment withdrawals strategy

KEY QUOTE
"The pension rules keep changing. I need someone who understands the details."`,
    },
  ],
};

// Helper function to get file type from extension
function getFileType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const typeMap: Record<string, string> = {
    pdf: 'pdf',
    docx: 'docx',
    doc: 'docx',
    xlsx: 'xlsx',
    xls: 'xlsx',
    txt: 'txt',
    md: 'txt',
    png: 'image',
    jpg: 'image',
    jpeg: 'image',
  };
  return typeMap[ext] || 'other';
}

// Map client names to their document generators
const documentGenerators: Record<string, () => Promise<GeneratedDocument[]>> = {
  'Sarah and James Mitchell': generateMitchellDocuments,
  'Alt Salman': generateSalmanDocuments,
  'Margaret Chen': generateChenDocuments,
  'Raj and Priya Patel': generatePatelDocuments,
  'Dr. Robert Williams': generateWilliamsDocuments,
};

async function seed() {
  console.log('Seeding database with test clients...\n');

  for (const clientData of testClients) {
    // Create client
    const client = await prisma.client.create({
      data: {
        name: clientData.name,
        email: clientData.email,
        phone: clientData.phone,
        address: clientData.address,
        dateOfBirth: clientData.dateOfBirth,
        notes: clientData.notes,
        status: clientData.status,
        profile: clientData.profile,
      },
    });

    console.log(`Created client: ${client.name}`);

    // Create uploads directory for client
    const uploadDir = join(process.cwd(), 'uploads', client.id);
    await mkdir(uploadDir, { recursive: true });

    // First, add the original text documents (fact finds and meeting notes)
    const textDocs = sampleDocuments[clientData.name as keyof typeof sampleDocuments] || [];
    for (const doc of textDocs) {
      const filename = doc.filename;
      const filePath = join(uploadDir, filename);
      await writeFile(filePath, doc.content);

      await prisma.document.create({
        data: {
          clientId: client.id,
          filename,
          fileType: 'txt',
          filePath: `uploads/${client.id}/${filename}`,
          fileSize: Buffer.byteLength(doc.content),
          category: doc.category,
          description: `${doc.category === 'fact_find' ? 'Fact find document' : 'Meeting notes'} for ${client.name}`,
          isParsed: true,
          parsedData: JSON.stringify({
            documentType: doc.category,
            summary: `Sample ${doc.category} for ${client.name}`,
            rawExtractedText: doc.content,
          }),
        },
      });
      console.log(`  + ${filename} (txt)`);
    }

    // Then, add the diverse generated documents (PDF, DOCX, XLSX, PNG, MD)
    const generator = documentGenerators[clientData.name];
    if (generator) {
      try {
        const generatedDocs = await generator();
        for (const doc of generatedDocs) {
          const filename = doc.filename;
          const filePath = join(uploadDir, filename);
          
          // Write the generated document to the uploads directory
          if (typeof doc.content === 'string') {
            await writeFile(filePath, doc.content, 'utf-8');
          } else {
            await writeFile(filePath, doc.content);
          }

          const fileSize = typeof doc.content === 'string' 
            ? Buffer.byteLength(doc.content) 
            : doc.content.length;

          const fileType = getFileType(filename);

          await prisma.document.create({
            data: {
              clientId: client.id,
              filename,
              fileType,
              filePath: `uploads/${client.id}/${filename}`,
              fileSize,
              category: doc.category,
              description: doc.description,
              isParsed: false, // These haven't been parsed by AI yet
            },
          });
          console.log(`  + ${filename} (${fileType})`);
        }
      } catch (error) {
        console.error(`  Error generating documents for ${client.name}:`, error);
      }
    }
  }

  // Create sample reports for selected clients
  await createSampleReports();

  console.log('\nSeeding complete!');
}

// Use sampleReports imported from seed-data.ts (which includes reasoning data)
async function createSampleReports() {
  console.log('\nCreating sample reports...');
  
  for (const [clientName, reportData] of Object.entries(sampleReports)) {
    // Find the client
    const client = await prisma.client.findFirst({
      where: { name: clientName },
    });
    
    if (!client) {
      console.log(`  Client not found: ${clientName}`);
      continue;
    }
    
    // Create the report
    const report = await prisma.report.create({
      data: {
        clientId: client.id,
        title: reportData.title,
        status: reportData.status,
        currentVersion: 1,
      },
    });
    
    // Create the initial version
    await prisma.reportVersion.create({
      data: {
        reportId: report.id,
        version: 1,
        content: JSON.stringify(reportData.content),
        changes: 'Initial AI-generated report',
        createdBy: 'AI Generator',
      },
    });
    
    console.log(`  Created report: ${reportData.title} for ${clientName}`);
  }
}

seed()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

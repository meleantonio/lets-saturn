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

// Sample report content based on the suitability report template
const sampleReports = {
  'Sarah and James Mitchell': {
    title: 'Suitability Report - Pension Consolidation',
    status: 'draft',
    content: {
      executiveSummary: {
        id: 'executive-summary',
        title: 'Executive Summary',
        content: `Dear Sarah and James,

Following our meeting on 15 January 2026, I am writing to confirm my recommendations for consolidating your pensions and establishing a clear retirement income strategy.

### Summary of Recommendations

| Recommendation | Amount | Product/Provider |
|----------------|--------|------------------|
| Transfer 3 existing pensions to new SIPP | £187,500 | Transact SIPP |
| Establish monthly contribution | £800/month | Transact SIPP |
| Investment in multi-asset fund | Full balance | Vanguard LifeStrategy 60% Equity |

### Why This Is Suitable For You

You told me your main priority is *"knowing exactly where we stand for retirement and not having pensions scattered everywhere that we forget about."* This recommendation consolidates your three existing pensions into a single, easy-to-manage account. The projected retirement income of £31,200 per year from age 62 exceeds your target of £28,000, providing a comfortable buffer.

### Total Annual Costs

| Cost Type | Annual Amount | As % of Portfolio |
|-----------|---------------|-------------------|
| Platform charges | £281 | 0.15% |
| Fund charges (OCF) | £412 | 0.22% |
| Adviser charges | £1,875 | 1.00% |
| **Total** | **£2,568** | **1.37%** |

This compares to approximately £3,190 (1.70%) across your current arrangements.`,
        aiGenerated: true,
        confidence: 0.92,
      },
      clientObjectives: {
        id: 'client-objectives',
        title: 'Your Financial Objectives',
        content: `Based on our discussions, I understand your objectives to be:

### Primary Objective

To build a combined retirement fund that provides a sustainable income of approximately **£28,000 per year** (in today's terms) from **age 62**, allowing you both to reduce working hours and eventually retire fully without financial worry.

**In your words**: *"We want to be able to go part-time in our early 60s and know we won't run out of money. We're not looking to be wealthy — just comfortable and secure."*

### Secondary Objectives

1. **Simplify your finances**: Consolidate multiple pensions into a single, visible arrangement by April 2026
2. **Maintain flexibility**: Retain the ability to access funds earlier if health circumstances require it
3. **Leave something for the children**: While not a priority, you'd like any remaining funds to pass to your children tax-efficiently

### Constraints You Mentioned

- You don't want to take "excessive risk" — you mentioned being uncomfortable with the idea of losing more than 20% in a bad year
- You want to maintain at least £15,000 in accessible cash savings outside pensions
- James is less engaged with financial planning — the solution needs to be simple for Sarah to manage alone if needed`,
        aiGenerated: true,
        confidence: 0.95,
      },
      relevantCircumstances: {
        id: 'relevant-circumstances',
        title: 'Relevant Personal & Financial Circumstances',
        content: `### Information Relevant to This Advice

| Factor | Detail | Why It Matters |
|--------|--------|----------------|
| Ages | Sarah 52, James 54 | 10 years (James) / 8 years (Sarah) until target retirement |
| Employment | Both employed, stable public sector roles | Reliable income supports ongoing contributions |
| Tax Position | Both higher-rate taxpayers (40%) | Pension contributions attract 40% tax relief |
| Existing Pensions | £187,500 across 3 schemes | Consolidation reduces charges and complexity |
| State Pension | Full entitlement for both (estimated £23,000 combined at age 67) | Reduces reliance on private pension from age 67 |
| Other Assets | £45,000 ISA savings, £22,000 cash | Adequate emergency fund maintained outside pensions |
| Mortgage | £48,000 remaining, cleared by 2031 | Reduced outgoings before retirement |
| Health | Both in good health, no known conditions | Standard life expectancy assumptions appropriate |

### Information Noted But Not Directly Used

Your investment property (Buy-to-Let valued at approximately £280,000) is not factored into this retirement plan as you indicated you intend to retain it for rental income. We can review this in future if your plans change.`,
        aiGenerated: true,
        confidence: 0.88,
      },
      riskProfile: {
        id: 'risk-profile',
        title: 'Your Approach to Investment Risk',
        content: `### Attitude to Risk (ATR)

Based on our discussion and your responses to the Oxford Risk questionnaire, your attitude to risk is: **Balanced (Score: 52/100)**

**What this means**: You're comfortable with moderate fluctuations in the value of your investments in exchange for the potential for reasonable long-term growth. You understand that in a bad year, your investments could fall by around 12-18%, but you accept this in pursuit of returns that should outpace inflation over your 10+ year time horizon.

**Key points from our discussion**:
- Sarah: *"I don't want to be checking it every day and panicking. But I know we need growth — cash isn't going to get us there."*
- James: *"I just don't want any nasty surprises. If it drops 10%, fine. 30%? I'd be worried."*
- You both confirmed you would not sell investments during a market fall and would wait for recovery

### Capacity for Loss (CFL)

Your capacity for loss is: **MEDIUM-HIGH**

| Factor | Your Situation | Impact on CFL |
|--------|----------------|---------------|
| Time horizon | 10+ years to retirement | Long horizon increases capacity |
| Emergency fund | £22,000 cash (8+ months' expenses) | Adequate — no need to access pension early |
| Other income sources | State pension from 67, BTL income | Reduces reliance on pension alone |
| Essential vs discretionary | Target income includes £8,000 discretionary | Could reduce spending if needed |

### Reconciliation

Your attitude to risk (Balanced) and capacity for loss (Medium-High) are **well aligned**. This supports a balanced investment approach targeting around 60% equity exposure, which is reflected in my investment recommendation.`,
        aiGenerated: true,
        confidence: 0.91,
      },
      recommendation: {
        id: 'recommendation',
        title: 'My Recommendation',
        content: `### Recommendation 1: Consolidate Your Pensions

I recommend transferring your three existing pension arrangements to a new Transact Self-Invested Personal Pension (SIPP):

| Current Pension | Value | Current Charges | Issues |
|-----------------|-------|-----------------|--------|
| Scottish Widows (from Tesco role) | £62,400 | 1.4% + £60 p.a. | Limited fund range, high charges |
| Standard Life (from NHS role) | £78,300 | 0.95% | Old-style contract, inflexible |
| Aviva (current employer) | £46,800 | 0.65% | Good value but adds to complexity |
| **Total** | **£187,500** | **Avg 1.02%** | 3 schemes to track and manage |

**New arrangement**:

| Detail | Information |
|--------|-------------|
| Product Type | Self-Invested Personal Pension (SIPP) |
| Provider | Transact |
| Amount | £187,500 (transferred) + £800/month ongoing |
| Platform Charge | 0.15% (reduces to 0.10% above £250k) |
| Total Ongoing Cost | 0.37% (platform + fund) |

### Recommendation 2: Investment Strategy

I recommend investing in the **Vanguard LifeStrategy 60% Equity Fund**:

| Detail | Information |
|--------|-------------|
| Fund | Vanguard LifeStrategy 60% Equity |
| Risk Level | Balanced (matches your risk profile) |
| Equity Exposure | 60% global equities / 40% bonds |
| Ongoing Charge Figure (OCF) | 0.22% |
| Volatility (typical annual range) | +25% to -15% |

### Why This Is Suitable For You

Based on your current funds (£187,500), monthly contributions (£800), and projected growth (4.5% net of charges), your estimated fund at age 62 is approximately **£390,000**. At a sustainable 4% withdrawal rate, this provides **£15,600 per year** from your private pension. Combined with State Pension at 67 (£23,000), your total retirement income will be approximately **£31,200** — exceeding your target by £3,200.`,
        aiGenerated: true,
        confidence: 0.89,
      },
      costsAndCharges: {
        id: 'costs-and-charges',
        title: 'Costs & Charges Summary',
        content: `### Annual Ongoing Costs (at current fund value)

| Cost Component | Annual £ | Annual % | Paid To |
|----------------|----------|----------|---------|
| Platform charge | £281 | 0.15% | Transact |
| Fund charge (OCF) | £412 | 0.22% | Vanguard |
| Adviser charge | £1,875 | 1.00% | Financial Planning Ltd |
| **Total ongoing** | **£2,568** | **1.37%** | |

*Note: Adviser charge reduces to 0.75% for funds above £500,000*

### Cost Comparison vs Current Arrangements

| | Current (3 pensions) | Recommended (Transact) | Difference |
|---|----------------------|------------------------|------------|
| Annual charges | £3,190 (1.70% avg) | £2,568 (1.37%) | **£622 saving** |
| Over 10 years (projected) | £41,200 | £33,400 | **£7,800 saving** |

### Impact of Charges on Your Investment

Over your 10-year investment horizon to age 62:

| Scenario | Projected Fund Value | Difference |
|----------|---------------------|------------|
| If zero charges | £432,000 | — |
| With recommended charges (1.37%) | £390,000 | -£42,000 |
| With current charges (1.70%) | £375,000 | -£57,000 |

By switching, you save approximately **£15,000** over 10 years in reduced charges.`,
        aiGenerated: true,
        confidence: 0.94,
      },
      risksAndDisadvantages: {
        id: 'risks-and-disadvantages',
        title: 'Risks & Potential Disadvantages',
        content: `### Risks Specific to This Recommendation

**Investment Risk: Your fund value will fluctuate**

The Vanguard LifeStrategy 60% fund invests in global stock markets and bonds. While the long-term trend has historically been upward, there will be periods of loss. In the 2008 financial crisis, a similar portfolio fell approximately 25%. In 2022, it fell 11%.

*How this applies to you*: With 10+ years until you need to access these funds, you have time to ride out short-term falls. However, you should be prepared to see your £187,500 temporarily fall to £150,000 or lower during market downturns. **Do not sell during these periods** — history shows markets recover, and selling locks in losses.

**Inflation Risk: £28,000 today won't buy the same in 2036**

If inflation averages 2.5% over 10 years, you'll need approximately £36,000 in 2036 to have the same purchasing power as £28,000 today.

*How this applies to you*: The 4.5% projected growth rate I've used already accounts for inflation. Your State Pension also increases with inflation. However, if inflation is higher than expected, your real purchasing power could be affected. We will monitor this in annual reviews.

### What You're Giving Up (Transfer Disadvantages)

| Feature Lost | Value/Impact | Why I Still Recommend Transfer |
|--------------|--------------|-------------------------------|
| Scottish Widows guaranteed annuity rate | None — checked policy, no GAR attached | No loss |
| Standard Life death benefits | Current: return of fund. New: same | No loss |
| Scottish Widows exit penalty (MVR) | 4% = £2,496 one-off cost | Recovered within 4 years through lower ongoing charges |`,
        aiGenerated: true,
        confidence: 0.87,
      },
      nextSteps: {
        id: 'next-steps',
        title: 'What Happens Next',
        content: `### For You to Do

1. **Review this report** — Please read carefully. If I've misunderstood anything, or your circumstances have changed since we met, let me know before signing.

2. **Sign the enclosed documents**:
   - Transact SIPP application (both signatures required)
   - Transfer authority for Scottish Widows
   - Transfer authority for Standard Life
   - Transfer authority for Aviva
   - Direct debit mandate for £800 monthly contribution

3. **Return documents to me** by **7 February 2026**

### What I Will Do

1. Submit applications to Transact within 5 working days of receiving signed documents
2. Chase transfers at 4-week intervals and update you on progress
3. Confirm when all transfers complete and funds are invested
4. Schedule your first annual review for January 2027

### Timeline

| Stage | Expected Date |
|-------|---------------|
| Your signed documents returned | 7 February 2026 |
| Transact account opened | 14 February 2026 |
| Transfers initiated | 14 February 2026 |
| All transfers complete | April 2026 |
| First annual review | January 2027 |`,
        aiGenerated: true,
        confidence: 0.93,
      },
      importantInformation: {
        id: 'important-information',
        title: 'Important Information',
        content: `### About This Advice

This advice is based on the information you provided during our meeting on 15 January 2026 and in your completed fact-find dated 10 January 2026. If any of this information is incorrect or has changed, please let me know immediately as it may affect my recommendations.

### Regulatory Status

Financial Planning Ltd is authorised and regulated by the Financial Conduct Authority. Our FCA registration number is 123456. You can verify this at https://register.fca.org.uk/

### Complaints

If you're unhappy with any aspect of the advice or service you've received, please contact our Compliance Director. If we cannot resolve your complaint within 8 weeks, you may refer it to the Financial Ombudsman Service (www.financial-ombudsman.org.uk).

### Compensation

Financial Planning Ltd is covered by the Financial Services Compensation Scheme. If we cease trading and cannot meet our liabilities, you may be entitled to compensation up to £85,000.

### Document Retention

Please keep this report in a safe place. We will retain a copy on your file for at least 10 years in accordance with FCA requirements.

---

**Prepared by**: David Thompson, Certified Financial Planner
**Date**: 24 January 2026`,
        aiGenerated: false,
      },
    },
  },
  'Dr. Robert Williams': {
    title: 'Suitability Report - Tax-Efficient Retirement Strategy',
    status: 'review',
    content: {
      executiveSummary: {
        id: 'executive-summary',
        title: 'Executive Summary',
        content: `Dear Dr. Williams,

Following our detailed discussions regarding your complex pension and tax situation, I am writing to confirm my recommendations for optimising your retirement planning while managing annual allowance and lifetime allowance considerations.

### Summary of Recommendations

| Recommendation | Amount | Product/Provider |
|----------------|--------|------------------|
| Continue NHS Pension with Scheme Pays | Ongoing | NHS Pensions |
| Consolidate old personal pension to SIPP | £95,000 | AJ Bell SIPP |
| ISA maximisation strategy | £20,000/year | AJ Bell Stocks & Shares ISA |
| VCT investment for tax efficiency | £30,000 | Various VCT providers |

### Key Findings

Your current position presents several challenges:
- **Annual Allowance Taper**: Your adjusted income of ~£237,000 means standard AA applies but NHS pension accrual exceeds this
- **Lifetime Allowance**: Your Fixed Protection 2016 at £1.25m is already exceeded by your pension value of ~£1.58m
- **Tax Efficiency**: Operating at 45% marginal rate with 60% effective rate on some pension contributions

### Recommended Actions

1. Continue NHS pension accrual (valuable DB scheme) using Scheme Pays for AA charges
2. Focus additional savings on ISAs and VCTs for tax efficiency
3. Consider phased crystallisation strategy from age 57
4. Plan for early retirement at 58 with target income of £80,000 p.a.`,
        aiGenerated: true,
        confidence: 0.88,
      },
      clientObjectives: {
        id: 'client-objectives',
        title: 'Your Financial Objectives',
        content: `Based on our comprehensive discussions, I understand your objectives to be:

### Primary Objectives

1. **Optimise pension contributions around annual allowance and NHS taper**
   - *"I'm paying 60% tax on pension contributions above the threshold. There must be a better way."*

2. **Achieve early retirement at 58 with income of £80,000 per year**
   - Target retirement: 2028 (3 years from now)
   - Income requirement: £80,000 gross per annum
   - Sustainable for 30+ years

### Secondary Objectives

1. **Tax-efficient extraction of investment portfolio gains**
   - Significant unrealised gains in GIA (~£60,000)
   - Minimise CGT impact through phased realisation

2. **Estate planning for three adult children**
   - Maximise tax-efficient wealth transfer
   - Consider pension death benefits vs other assets

### Constraints You Mentioned

- Must maintain NHS pension accrual despite AA restrictions (career average benefits are valuable)
- Fixed Protection 2016 must be preserved — no new pension arrangements
- Want to avoid 60% effective tax rate where possible
- Need income certainty in retirement given single status`,
        aiGenerated: true,
        confidence: 0.91,
      },
      relevantCircumstances: {
        id: 'relevant-circumstances',
        title: 'Relevant Personal & Financial Circumstances',
        content: `### Your Current Financial Position

| Category | Detail | Value |
|----------|--------|-------|
| **Income** | | |
| NHS Salary + CEA | Consultant | £140,000 |
| Private Practice | Variable | £40,000 |
| BTL Rental | Net | £18,000 |
| **Total Income** | | **£198,000** |
| | | |
| **Pension Assets** | | |
| NHS Pension (DB) | CETV estimate | £1,200,000 |
| AJ Bell SIPP | DC | £280,000 |
| Scottish Widows Personal | DC (old, high charges) | £95,000 |
| **Total Pension** | | **£1,575,000** |
| | | |
| **Non-Pension Assets** | | |
| ISA Portfolio | Charles Stanley | £450,000 |
| Investment Bond | Prudential offshore | £200,000 |
| General Investment Account | Charles Stanley | £180,000 |
| Cash Savings | Various | £75,000 |
| BTL Property | Net of mortgage | £260,000 |
| **Total Non-Pension** | | **£1,165,000** |
| | | |
| **Total Net Worth** | | **£2,740,000** |

### Key Tax Considerations

- Marginal income tax rate: 45%
- Effective rate on pension: Up to 60% due to taper
- Annual Allowance (tapered): £10,000
- Lifetime Allowance protection: FP2016 at £1.25m (exceeded)`,
        aiGenerated: true,
        confidence: 0.93,
      },
      riskProfile: {
        id: 'risk-profile',
        title: 'Your Approach to Investment Risk',
        content: `### Attitude to Risk (ATR)

Based on our discussion and your responses to the risk assessment, your attitude to risk is: **Balanced (Score: 55/100)**

**What this means**: You're comfortable with equity exposure for long-term growth but recognise that with retirement only 3 years away, you have limited time to recover from significant losses. Your preference is for a more cautious approach to protect the retirement income you've built.

**Key points from our discussion**:
- *"I've seen markets crash — 2008, 2020, 2022. I can handle volatility but I don't want to delay retirement because of it."*
- You understand and accept short-term fluctuations
- Capital preservation becomes more important as retirement approaches

### Capacity for Loss (CFL)

Your capacity for loss is: **MEDIUM**

| Factor | Your Situation | Impact on CFL |
|--------|----------------|---------------|
| Time horizon | 3 years to retirement | Short horizon reduces capacity |
| Asset base | £2.7m+ net worth | Large base increases capacity |
| NHS DB pension | £65,000 p.a. guaranteed | Reduces reliance on DC/investments |
| Single income | No spouse income to fall back on | Reduces capacity |
| Health | Good currently | Standard assumptions apply |

### Reconciliation

Your attitude to risk (Balanced) and capacity for loss (Medium) suggest a moderately cautious approach is appropriate. Given your imminent retirement and guaranteed NHS pension income, we can afford to take a slightly lower risk approach with your DC and investment assets.`,
        aiGenerated: true,
        confidence: 0.86,
      },
      recommendation: {
        id: 'recommendation',
        title: 'My Recommendation',
        content: `### Recommendation 1: Continue NHS Pension with Scheme Pays

Despite the annual allowance charges, your NHS pension remains highly valuable:
- Guaranteed income of ~£65,000 p.a. from age 60
- Inflation-linked increases
- Death benefits for dependents
- Effective yield far exceeds charges

**Action**: Continue maximum NHS accrual; use Scheme Pays to settle AA tax charges from future pension rather than current income.

### Recommendation 2: Consolidate Scottish Widows to AJ Bell SIPP

| Current | Recommended |
|---------|-------------|
| Scottish Widows: £95,000 @ 1.2% charges | AJ Bell SIPP @ 0.25% platform + 0.22% fund |
| Limited fund range | Full investment flexibility |
| No drawdown option | Flexi-access drawdown ready |

This consolidation:
- Does NOT breach Fixed Protection 2016 (transfer, not new contribution)
- Saves ~£900/year in charges
- Simplifies your DC pension arrangements

### Recommendation 3: ISA Maximisation

Use your full ISA allowance (£20,000/year) to:
- Build tax-free income for retirement
- Reduce taxable investment income
- Provide flexibility for larger purchases

### Recommendation 4: VCT Investment

Consider £30,000 in Venture Capital Trusts for:
- 30% income tax relief (£9,000 reduction)
- Tax-free dividends
- Tax-free growth

**Risks**: VCTs are higher risk and illiquid. Only appropriate for portion of wealth you can afford to lose.`,
        aiGenerated: true,
        confidence: 0.84,
      },
      costsAndCharges: {
        id: 'costs-and-charges',
        title: 'Costs & Charges Summary',
        content: `### Annual Ongoing Costs

**SIPP Costs (after consolidation)**:

| Component | Annual % | Annual £ (on £375,000) |
|-----------|----------|------------------------|
| AJ Bell platform | 0.25% | £937 |
| Fund charges (avg) | 0.30% | £1,125 |
| **Total** | **0.55%** | **£2,062** |

Current Scottish Widows: 1.2% = £1,140 on £95,000
After transfer to AJ Bell: 0.55% = £523 on £95,000
**Annual saving: £617**

**ISA Costs**:

| Component | Annual % |
|-----------|----------|
| Platform | 0.25% |
| Fund charges (avg) | 0.30% |
| **Total** | **0.55%** |

**Adviser Charges**:

| Service | Fee |
|---------|-----|
| This report | £2,500 (one-off) |
| Annual review | £1,500/year |
| Complex tax advice | Included |

### Tax Savings Summary

| Strategy | Tax Saved |
|----------|-----------|
| VCT investment (£30,000) | £9,000 income tax relief |
| ISA growth (estimated) | Tax-free vs 39.35% dividend tax |
| Pension consolidation | N/A (administrative benefit) |`,
        aiGenerated: true,
        confidence: 0.90,
      },
      risksAndDisadvantages: {
        id: 'risks-and-disadvantages',
        title: 'Risks & Potential Disadvantages',
        content: `### Annual Allowance Tax Charges

By continuing NHS pension accrual, you will incur annual AA tax charges via Scheme Pays:
- Estimated charge: £10,000-15,000 per year (deducted from future pension)
- This reduces your eventual NHS pension by approximately £800-1,200 per year

**Why this is acceptable**: The value of DB pension accrual (approximately £6,000 additional annual pension per year of service) far exceeds the tax cost. Stopping contributions would cost you more in lost benefits.

### Lifetime Allowance Breach

Your pension value exceeds your FP2016 protection of £1.25m:
- Excess: ~£325,000 (and growing)
- Tax charge at crystallisation: 25% (if taken as income) = ~£81,250

**Mitigation strategy**: We will model phased crystallisation to manage the LTA charge timing and potentially use small pots rules where applicable.

### VCT Risks

- Illiquid: Cannot easily sell for 5 years
- Higher risk: Invest in early-stage companies
- Performance varies significantly between managers
- May lose some or all investment

*Only recommended for funds you can afford to lose entirely.*

### Scottish Widows Transfer

| What You Lose | Impact |
|---------------|--------|
| Guaranteed annuity rate | None — policy has no GAR |
| Life cover | None — separate cover in place |
| Familiar provider | Administrative only |`,
        aiGenerated: true,
        confidence: 0.85,
      },
      nextSteps: {
        id: 'next-steps',
        title: 'What Happens Next',
        content: `### Immediate Actions (Next 30 Days)

1. **Review and sign** this suitability report
2. **Complete** AJ Bell SIPP transfer authority for Scottish Widows
3. **Confirm** ISA investment strategy preferences
4. **Decide** on VCT allocation (if proceeding)

### Q1 2026

- Scottish Widows transfer initiated
- ISA contribution for 2025/26 tax year
- VCT investment (if chosen) before tax year end

### Ongoing

- Annual review meetings (January each year)
- NHS pension Scheme Pays election
- Monitor LTA position and crystallisation strategy

### Pre-Retirement Planning (2027)

- Detailed retirement income modelling
- NHS pension options analysis
- Phased crystallisation strategy
- Tax-efficient drawdown plan

### Contact

For any questions or to proceed:

**James Harrison**
Senior Partner
Tel: 020 XXXX XXXX
Email: james@harrisonfinancial.co.uk`,
        aiGenerated: true,
        confidence: 0.92,
      },
      importantInformation: {
        id: 'important-information',
        title: 'Important Information',
        content: `### About This Advice

This advice is based on your complex financial situation as discussed on 18 January 2026. Given the technical nature of your pension position (Annual Allowance taper, Lifetime Allowance protection), you should review this document carefully and raise any questions before proceeding.

### Specialist Nature of Advice

This report involves specialist pension tax advice. I hold the CF8 (Long-Term Care) and JO5 (Pension Transfers) qualifications in addition to Chartered Financial Planner status.

### Regulatory Status

Harrison Financial Planning Ltd is authorised and regulated by the Financial Conduct Authority. FCA registration number: 654321.

### Important Warnings

1. **Pension values can fall as well as rise** — you may get back less than you invest
2. **VCTs are high risk** — only invest money you can afford to lose
3. **Tax rules may change** — the benefits described depend on current legislation
4. **Fixed Protection can be lost** — any new pension arrangement would invalidate FP2016

### Complaints

If you're unhappy with this advice, please contact our Compliance Officer. You may escalate to the Financial Ombudsman Service if not resolved within 8 weeks.

---

**Prepared by**: James Harrison, Chartered Financial Planner
**Date**: 25 January 2026
**Next Review Due**: January 2027`,
        aiGenerated: false,
      },
    },
  },
};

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

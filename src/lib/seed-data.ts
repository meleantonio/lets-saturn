// Inline seed data for production auto-seeding
// This allows the demo data to be available in production environments

export const testClients = [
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
          clientQuote: "We want to be able to go part-time in our early 60s and know we won't run out of money.",
        },
        {
          description: 'Consolidate multiple pensions into single arrangement',
          priority: 'secondary',
          timeframe: 'By April 2026',
          clientQuote: "We don't want pensions scattered everywhere that we forget about.",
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
        { type: 'general', statement: "If it drops 10%, fine. 30%? I'd be worried." },
      ],
      constraints: [
        "Don't want to take excessive risk - uncomfortable with losing more than 20% in a bad year",
        'Want to maintain at least £15,000 in accessible cash savings',
        'Solution needs to be simple for Sarah to manage alone if needed',
      ],
      clientQuotes: [
        "We're not looking to be wealthy — just comfortable and secure.",
        "I don't want to be checking it every day and panicking.",
        "I don't want to have to make decisions about which funds to buy.",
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
          clientQuote: "If AGI arrives in 3-5 years, I need my wealth to survive the transition regardless of what happens to tech valuations.",
        },
        {
          description: 'Maintain optionality and liquidity for rapid pivots in a post-AGI world',
          priority: 'primary',
          clientQuote: "Traditional retirement planning assumes the world stays roughly the same. I'm planning for a world that might be fundamentally different.",
        },
        {
          description: "Build income streams that don't depend on human labor value",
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
        { type: 'general', statement: "I'm comfortable with volatility - I've seen my net worth swing 50% in a month. What I'm not comfortable with is being caught flat-footed by technological change." },
      ],
      constraints: [
        'No traditional pension advice needed - skeptical of 40-year planning horizons',
        'Interested in inflation-linked and real asset exposure',
        'Wants to maintain significant liquidity at all times',
        'ESG considerations - no fossil fuels, no companies working against AI safety',
      ],
      clientQuotes: [
        'The financial planning industry is optimizing for a future that may not exist.',
        "I want a portfolio that makes sense if AGI happens in 5 years AND if it takes 20 years.",
        "Money might work very differently in 10 years. I'm not sure traditional wealth preservation strategies will apply.",
      ],
    }),
  },
  {
    name: 'Margaret Chen',
    email: 'm.chen.widow@email.co.uk',
    phone: '+44 7700 900789',
    address: '8 Rosewood Lane, Guildford, GU1 4NS',
    dateOfBirth: '1957-08-03',
    notes: "Recently widowed, husband passed 6 months ago. Needs careful handling - potential vulnerability. Inherited husband's pensions and investments. Primary need is sustainable income drawdown. Very cautious risk tolerance.",
    status: 'research',
    profile: JSON.stringify({
      objectives: [
        {
          description: 'Generate sustainable income of £32,000 per year to maintain current lifestyle',
          priority: 'primary',
          clientQuote: "I just want to know I can pay my bills and not worry. Peter always handled the finances.",
        },
        {
          description: 'Simplify financial arrangements - too many accounts and providers',
          priority: 'secondary',
          clientQuote: "I have letters from 7 different companies. I don't understand half of them.",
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
        { category: 'income', type: "Widow's Pension (from Peter's employer)", value: 8500 },
      ],
      riskStatements: [
        { type: 'atr', statement: 'Very cautious - terrified of losing capital', score: 25, level: 'Cautious' },
        { type: 'cfl', statement: 'Low capacity - reliant on investment income, limited ability to recover from losses', level: 'Low' },
        { type: 'general', statement: "Peter lost money in the 2008 crash. I don't want that to happen to me." },
      ],
      constraints: [
        'Must maintain minimum income of £32,000 gross',
        'Wants to minimize complexity - single provider if possible',
        'Health concerns - may need care in 10-15 years',
        'No dependents but wants to leave something to nieces',
        'VULNERABILITY FLAG: Recent bereavement, financial inexperience',
      ],
      clientQuotes: [
        "I don't understand investments. I just need someone I can trust.",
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
          clientQuote: "We're both 40% taxpayers now - seems silly not to use that.",
        },
        {
          description: "Start saving for daughter's university (or equivalent)",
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
        "We don't want to miss the boat on compound growth.",
        "Our parents didn't have pensions - we've seen what that looks like.",
        "We want Anika to have choices we didn't have.",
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
          clientQuote: "I'm paying 60% tax on pension contributions above the threshold. There must be a better way.",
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
        'Must maximize NHS pension accrual despite restrictions',
        'Tax efficiency paramount given marginal rate',
        'Estate planning considerations for three adult children',
      ],
      clientQuotes: [
        "I've worked 30 years in the NHS. I want to make sure I get everything I'm entitled to.",
        'The pension rules keep changing. I need someone who understands the details.',
        "I don't want to pay 60% tax on anything if I can avoid it.",
      ],
    }),
  },
];

// Sample documents for each client (simplified for auto-seeding)
export const sampleDocuments: Record<string, Array<{
  filename: string;
  category: string;
  content: string;
}>> = {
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

EMPLOYMENT
Sarah: NHS Administrator - £48,000 per annum
James: Local Council - £47,000 per annum

EXISTING PENSIONS
1. Sarah - Scottish Widows: £62,400
2. James - Standard Life: £78,300
3. James - Aviva: £46,800

OBJECTIVES
Target retirement income: £28,000 per year from age 62
Want to consolidate pensions

RISK DISCUSSION
Oxford Risk questionnaire - Score: 52 (Balanced)`,
    },
  ],
  'Alt Salman': [
    {
      filename: 'Salman_Initial_Consultation.txt',
      category: 'meeting_notes',
      content: `INITIAL CONSULTATION NOTES
Client: Alt Salman
Date: 20 January 2026

BACKGROUND
Tech entrepreneur with significant AI company investments.

CURRENT HOLDINGS
- Tech equity (vested): £2.5m
- Crypto: £450k
- SIPP: £180k
- ISA: £120k
- Cash: £300k

OBJECTIVES
1. Diversify away from tech concentration
2. Maintain extreme liquidity
3. Build inflation-resistant income streams`,
    },
  ],
  'Margaret Chen': [
    {
      filename: 'Chen_Vulnerability_Assessment.txt',
      category: 'fact_find',
      content: `VULNERABILITY ASSESSMENT AND FACT FIND
Client: Margaret Chen
Date: 10 January 2026

VULNERABILITY INDICATORS
- Recent bereavement: Husband Peter passed 6 months ago
- Financial inexperience

FINANCIAL POSITION
Assets:
- SIPP inherited from Peter: £520,000
- Personal Pension: £95,000
- ISA: £85,000
- Cash: £45,000
- Property: £650,000

OBJECTIVES
Primary: Generate sustainable income of £32,000 per year`,
    },
  ],
  'Raj and Priya Patel': [
    {
      filename: 'Patel_Family_Fact_Find.txt',
      category: 'fact_find',
      content: `FACT FIND - NEW CLIENT
Clients: Raj Patel and Priya Patel
Date: 22 January 2026

PERSONAL DETAILS
Raj Patel - Age 36
Priya Patel - Age 35
Child: Anika (age 3)

EMPLOYMENT
Raj: NHS Consultant - £65,000
Priya: NHS Registrar - £55,000

OBJECTIVES
1. Build retirement fund targeting £500,000 by age 60
2. Maximize tax relief on pension contributions
3. Education savings for Anika`,
    },
  ],
  'Dr. Robert Williams': [
    {
      filename: 'Williams_Complex_Situation.txt',
      category: 'fact_find',
      content: `COMPLEX CLIENT - DETAILED FACT FIND
Client: Dr. Robert Williams
Date: 18 January 2026

BACKGROUND
Hospital consultant with 30 years NHS service. Complex tax and pension situation.

EMPLOYMENT & INCOME
- NHS Consultant: £140,000 base
- Private practice: £40,000
- BTL rental: £18,000

PENSION POSITION
- NHS Pension (DB): CETV £1,200,000
- AJ Bell SIPP: £280,000
- Scottish Widows: £95,000

OBJECTIVES
1. Optimize pension contributions around annual allowance
2. Early retirement at 58 with income of £80,000 p.a.`,
    },
  ],
};

// Sample reports data
export const sampleReports: Record<string, {
  title: string;
  status: string;
  content: Record<string, unknown>;
}> = {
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
| Investment in multi-asset fund | Full balance | Vanguard LifeStrategy 60% Equity |`,
        aiGenerated: true,
        confidence: 0.92,
      },
      clientObjectives: {
        id: 'client-objectives',
        title: 'Your Financial Objectives',
        content: `Based on our discussions, your primary objective is to build a combined retirement fund that provides a sustainable income of approximately **£28,000 per year** from **age 62**.`,
        aiGenerated: true,
        confidence: 0.95,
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

Following our detailed discussions regarding your complex pension and tax situation, I am writing to confirm my recommendations for optimising your retirement planning while managing annual allowance and lifetime allowance considerations.`,
        aiGenerated: true,
        confidence: 0.88,
      },
    },
  },
};

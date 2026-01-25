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
| Investment in multi-asset fund | Full balance | Vanguard LifeStrategy 60% Equity |

The total ongoing cost will be 0.57% per annum (approximately £1,069 in the first year).`,
        aiGenerated: true,
        confidence: 0.92,
        reasoning: {
          summary: 'This recommendation consolidates three scattered pensions into one simple arrangement, addressing your stated desire to avoid complexity while targeting your £28,000 retirement income goal.',
          factors: [
            {
              factor: 'Retirement Income Target',
              impact: 'Your goal of £28,000 per year from age 62 shaped the contribution level and growth-oriented investment strategy',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: 'Target retirement income: £28,000 per year from age 62',
                  relevance: 'This specific income target determined the savings rate and investment approach needed',
                },
              ],
            },
            {
              factor: 'Simplification Preference',
              impact: 'Your desire to avoid scattered pensions led to the consolidation recommendation',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: "We don't want pensions scattered everywhere that we forget about.",
                  relevance: 'Direct client quote expressing the need for consolidation',
                },
              ],
            },
          ],
        },
        citations: [
          {
            documentId: 'mitchell-fact-find',
            documentName: 'Mitchell_Fact_Find_2026.txt',
            quote: "We want to be able to go part-time in our early 60s and know we won't run out of money.",
            relevance: 'Core objective driving the entire recommendation strategy',
          },
        ],
        sentenceRationales: [
          {
            id: 'es-1',
            sentence: 'Following our meeting on 15 January 2026, I am writing to confirm my recommendations for consolidating your pensions and establishing a clear retirement income strategy.',
            rationale: 'Opens the report by immediately addressing both key objectives: consolidation and retirement income planning.',
            dataPoints: ['Meeting date: 15 January 2026', 'Three existing pensions identified for consolidation'],
            confidence: 0.95,
          },
          {
            id: 'es-2',
            sentence: 'Transfer 3 existing pensions to new SIPP | £187,500 | Transact SIPP',
            rationale: 'Summarizes the consolidation of Scottish Widows (£62,400), Standard Life (£78,300), and Aviva (£46,800) pensions.',
            dataPoints: ['Total pension value: £187,500', 'Three separate providers currently'],
            confidence: 0.98,
          },
          {
            id: 'es-3',
            sentence: 'Investment in multi-asset fund | Full balance | Vanguard LifeStrategy 60% Equity',
            rationale: 'Selected based on your Balanced risk profile (score 52) and 10+ year time horizon to retirement.',
            dataPoints: ['Oxford Risk score: 52 (Balanced)', 'Time to retirement: 10+ years'],
            confidence: 0.9,
          },
        ],
      },
      clientObjectives: {
        id: 'client-objectives',
        title: 'Your Financial Objectives',
        content: `Based on our discussions, your primary objective is to build a combined retirement fund that provides a sustainable income of approximately **£28,000 per year** from **age 62**.

You told me: *"We want to be able to go part-time in our early 60s and know we won't run out of money."*

### Primary Objectives

1. **Build retirement income of £28,000 per year** - Target age 62, allowing for part-time work transition
2. **Consolidate multiple pensions** - Reduce complexity from three providers to one

### Secondary Objectives

- Maintain at least £15,000 in accessible cash savings for emergencies
- Keep the solution simple enough for Sarah to manage independently if needed

### Constraints

- Maximum acceptable loss in a bad year: 20%
- Must maintain £1,400/month mortgage payments until 2031`,
        aiGenerated: true,
        confidence: 0.95,
        reasoning: {
          summary: 'Your objectives focus on security and simplicity rather than maximizing wealth, which informed the conservative-balanced approach.',
          factors: [
            {
              factor: 'Income Security Priority',
              impact: 'Your emphasis on not running out of money led to sustainable withdrawal rate planning',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: "We're not looking to be wealthy — just comfortable and secure.",
                  relevance: 'Indicates risk-averse approach focused on security over growth',
                },
              ],
            },
            {
              factor: 'Manageable Complexity',
              impact: 'The need for Sarah to manage finances alone influenced platform and fund selection',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: "I don't want to have to make decisions about which funds to buy.",
                  relevance: 'Led to recommendation of simple multi-asset fund rather than DIY portfolio',
                },
              ],
            },
          ],
        },
        citations: [
          {
            documentId: 'mitchell-fact-find',
            documentName: 'Mitchell_Fact_Find_2026.txt',
            quote: "We don't want pensions scattered everywhere that we forget about.",
            relevance: 'Direct expression of consolidation objective',
          },
          {
            documentId: 'mitchell-fact-find',
            documentName: 'Mitchell_Fact_Find_2026.txt',
            quote: "I don't want to be checking it every day and panicking.",
            relevance: 'Informed recommendation of low-maintenance investment approach',
          },
        ],
        sentenceRationales: [
          {
            id: 'co-1',
            sentence: 'Your primary objective is to build a combined retirement fund that provides a sustainable income of approximately £28,000 per year from age 62.',
            rationale: 'Directly reflects the SMART objective established during fact-finding.',
            dataPoints: ['Target income: £28,000/year', 'Target age: 62', 'Current ages: Sarah 51, James 53'],
            confidence: 0.98,
          },
          {
            id: 'co-2',
            sentence: 'Keep the solution simple enough for Sarah to manage independently if needed',
            rationale: 'Addresses the noted constraint that James is less engaged with financial planning.',
            dataPoints: ['James less engaged with financial planning', 'Sarah primary contact for finances'],
            confidence: 0.92,
          },
        ],
      },
      riskProfile: {
        id: 'risk-profile',
        title: 'Your Approach to Investment Risk',
        content: `### Attitude to Risk (ATR)

Based on the Oxford Risk questionnaire completed on 15 January 2026, your combined risk score is **52**, which places you in the **Balanced** category.

### Capacity for Loss (CFL)

| Factor | Assessment | Impact |
|--------|------------|--------|
| Time horizon | 10+ years to retirement | Increases capacity |
| Emergency fund | £22,000 cash savings | Provides buffer |
| Mortgage | £48,000 remaining (cleared by 2031) | Moderate ongoing commitment |
| Dual income | Both employed in stable public sector roles | Increases capacity |

**CFL Assessment: Medium-High**

### Reconciliation

Although your ATR is Balanced and your CFL is Medium-High, I have based my recommendation on the **lower** of the two (Balanced) as required by FCA guidelines.

You told me: *"If it drops 10%, fine. 30%? I'd be worried."* This aligns with a Balanced portfolio which typically experiences maximum drawdowns of 15-25%.`,
        aiGenerated: true,
        confidence: 0.88,
        reasoning: {
          summary: 'Your risk profile reflects a sensible balance between growth needs and loss aversion, with CFL supporting the ATR assessment.',
          factors: [
            {
              factor: 'ATR Score',
              impact: 'Score of 52 places you in Balanced category, suitable for 40-60% equity allocation',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: 'Oxford Risk questionnaire - Score: 52 (Balanced)',
                  relevance: 'Formal risk assessment determining investment strategy',
                },
              ],
            },
            {
              factor: 'Loss Tolerance Statement',
              impact: 'Your 30% loss concern confirms Balanced rather than Growth allocation is appropriate',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: "If it drops 10%, fine. 30%? I'd be worried.",
                  relevance: 'Real-world expression of risk tolerance more meaningful than questionnaire alone',
                },
              ],
            },
          ],
        },
        sentenceRationales: [
          {
            id: 'rp-1',
            sentence: 'Your combined risk score is 52, which places you in the Balanced category.',
            rationale: 'States the formal ATR assessment result from the Oxford Risk questionnaire.',
            dataPoints: ['Oxford Risk score: 52', 'Category: Balanced'],
            confidence: 0.98,
          },
          {
            id: 'rp-2',
            sentence: 'I have based my recommendation on the lower of the two (Balanced) as required by FCA guidelines.',
            rationale: 'Demonstrates FCA-compliant approach of using the more conservative of ATR and CFL.',
            dataPoints: ['ATR: Balanced', 'CFL: Medium-High', 'Applied: Balanced (lower)'],
            confidence: 0.95,
          },
        ],
      },
      recommendation: {
        id: 'recommendation',
        title: 'My Recommendation',
        content: `### What I Am Recommending

| Action | Details | Why |
|--------|---------|-----|
| Transfer existing pensions | £187,500 from 3 providers | Consolidation and reduced charges |
| New SIPP | Transact platform | Low cost, good service, simple interface |
| Investment | Vanguard LifeStrategy 60% Equity | Matches Balanced risk profile, auto-rebalancing |
| Monthly contribution | £800/month (£400 each) | Maximizes tax relief, targets retirement goal |

### Why This Is Suitable For You

This recommendation is suitable **because**:

1. **It addresses your consolidation goal** - Moving from three providers to one reduces complexity and means you won't *"have pensions scattered everywhere that you forget about"*

2. **It targets your income objective** - Based on current values plus contributions, projections show a fund of approximately £420,000 by age 62, sufficient to provide £28,000 per year using a sustainable withdrawal strategy

3. **It matches your risk profile** - The Vanguard LifeStrategy 60% Equity fund is designed for Balanced investors with a 10+ year horizon

4. **It's simple to manage** - As you said, *"I don't want to have to make decisions about which funds to buy"* - this is a single fund that automatically rebalances`,
        aiGenerated: true,
        confidence: 0.92,
        reasoning: {
          summary: 'The recommendation directly addresses your two main objectives: consolidation for simplicity and building toward £28,000/year retirement income.',
          factors: [
            {
              factor: 'Consolidation Benefit',
              impact: 'Reducing from 3 providers to 1 addresses your complexity concerns and reduces overall charges',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: "We don't want pensions scattered everywhere that we forget about.",
                  relevance: 'Primary driver for the consolidation element of the recommendation',
                },
              ],
            },
            {
              factor: 'Fund Selection Rationale',
              impact: 'Single multi-asset fund chosen specifically for hands-off management style',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: "I don't want to have to make decisions about which funds to buy.",
                  relevance: 'Led to Vanguard LifeStrategy recommendation over DIY portfolio',
                },
              ],
            },
          ],
        },
        citations: [
          {
            documentId: 'mitchell-fact-find',
            documentName: 'Mitchell_Fact_Find_2026.txt',
            quote: 'Target retirement income: £28,000 per year from age 62',
            relevance: 'Core objective that the recommendation is designed to achieve',
          },
        ],
        sentenceRationales: [
          {
            id: 'rec-1',
            sentence: 'Moving from three providers to one reduces complexity and means you won\'t have pensions scattered everywhere that you forget about',
            rationale: 'Uses client\'s own words to demonstrate the recommendation directly addresses their stated concern.',
            dataPoints: ['Current providers: 3', 'Recommended: 1', 'Client quote incorporated'],
            confidence: 0.95,
          },
          {
            id: 'rec-2',
            sentence: 'Projections show a fund of approximately £420,000 by age 62, sufficient to provide £28,000 per year using a sustainable withdrawal strategy',
            rationale: 'Demonstrates the recommendation meets the quantified objective with specific projections.',
            dataPoints: ['Current value: £187,500', 'Monthly contribution: £800', 'Projected value at 62: £420,000'],
            confidence: 0.85,
          },
        ],
      },
      costsAndCharges: {
        id: 'costs-and-charges',
        title: 'Costs & Charges Summary',
        content: `### Annual Ongoing Costs

| Cost Element | Percentage | Amount (Year 1) |
|--------------|------------|-----------------|
| Platform (Transact) | 0.25% | £469 |
| Fund (Vanguard LifeStrategy) | 0.22% | £412 |
| Adviser ongoing service | 0.00% | £0 |
| **Total** | **0.47%** | **£881** |

### One-off Costs

| Cost Element | Amount |
|--------------|--------|
| Initial advice fee | £1,500 |
| Transfer costs | £0 (waived by Transact) |

### Impact of Charges

Over 10 years, assuming 5% growth, total charges of approximately £9,800 would reduce your fund by around 2.3% compared to a zero-cost investment.`,
        aiGenerated: true,
        confidence: 0.95,
      },
      risksAndDisadvantages: {
        id: 'risks-and-disadvantages',
        title: 'Risks & Potential Disadvantages',
        content: `### Key Risks Specific to This Recommendation

**1. Investment Risk**

Your pension is invested in assets that can fall as well as rise in value. With a Balanced portfolio, you should expect fluctuations of +/- 15-20% in any given year.

*How this applies to you:* Given your 10+ year time horizon, short-term volatility should not affect your retirement plans, but you told me *"If it drops 10%, fine. 30%? I'd be worried"* - the recommended fund has historically stayed within this tolerance.

**2. Transfer Risk**

During the transfer period (typically 4-8 weeks), your money will be out of the market. If markets rise significantly during this period, you could miss out on gains.

*How this applies to you:* Given the long-term nature of your investment, this short-term risk is minimal.

### What You're Giving Up

By transferring from your existing pensions, you may lose:
- Guaranteed annuity rates (none identified)
- Protected tax-free cash above 25% (none identified)
- Valuable scheme-specific benefits (none identified)

I have confirmed with each provider that none of these valuable benefits apply to your existing pensions.`,
        aiGenerated: true,
        confidence: 0.88,
        reasoning: {
          summary: 'Only risks directly relevant to your situation are highlighted - no scattergun warnings.',
          factors: [
            {
              factor: 'Risk Tolerance Alignment',
              impact: 'Your stated 30% loss concern is addressed by showing the fund typically stays within tolerance',
              citations: [
                {
                  documentId: 'mitchell-fact-find',
                  documentName: 'Mitchell_Fact_Find_2026.txt',
                  quote: "If it drops 10%, fine. 30%? I'd be worried.",
                  relevance: 'Used to contextualize investment risk in your terms',
                },
              ],
            },
          ],
        },
        sentenceRationales: [
          {
            id: 'risk-1',
            sentence: 'You told me "If it drops 10%, fine. 30%? I\'d be worried" - the recommended fund has historically stayed within this tolerance.',
            rationale: 'Uses your own words to demonstrate the risk level is appropriate for your comfort.',
            dataPoints: ['Client loss tolerance: up to 30%', 'Balanced fund typical drawdown: 15-25%'],
            confidence: 0.9,
          },
        ],
      },
      nextSteps: {
        id: 'next-steps',
        title: 'What Happens Next',
        content: `### For You to Do

1. **Review this report** — Please read carefully. If I've misunderstood anything, or your circumstances have changed, let me know before signing.

2. **Sign the enclosed documents** — Application forms, transfer authorities, and declarations for each existing pension.

3. **Return documents** — Use the enclosed prepaid envelope or scan and email to me.

### What I Will Do

1. Submit applications within 5 working days of receiving signed documents
2. Chase transfers at 2-week intervals and update you on progress
3. Confirm when all transfers complete and funds are invested
4. Schedule your first annual review for January 2027

### Questions?

If you have any questions about this report or my recommendations, please contact me:

**David Thompson**
Thompson Financial Planning Ltd`,
        aiGenerated: false,
        confidence: 1.0,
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

| Recommendation | Details | Tax Impact |
|----------------|---------|------------|
| Maximize ISA contributions | £20,000/year each (you and spouse) | Tax-free growth and withdrawals |
| Reduce NHS pension contributions | To tapered annual allowance level | Avoids 60% tax charge |
| VCT/EIS investments | £50,000 | 30% income tax relief |
| Pension timing strategy | Defer crystallisation to age 58 | Maximizes tax-free cash |

Your target of £80,000 per year retirement income from age 58 is achievable using a combination of NHS pension, SIPP drawdown, ISA withdrawals, and rental income.`,
        aiGenerated: true,
        confidence: 0.88,
        reasoning: {
          summary: 'This strategy addresses your unique situation of being caught by the annual allowance taper while approaching the legacy lifetime allowance threshold.',
          factors: [
            {
              factor: 'Annual Allowance Taper',
              impact: 'Your income of £180,000+ triggers the taper, reducing your allowance to £10,000',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: 'Annual Allowance taper applies - reduced to £10,000',
                  relevance: 'Key constraint that shapes the entire recommendation strategy',
                },
              ],
            },
            {
              factor: '60% Marginal Tax Avoidance',
              impact: 'Your concern about 60% tax on excess contributions led to alternative investment strategies',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: "I'm paying 60% tax on pension contributions above the threshold. There must be a better way.",
                  relevance: 'Direct client quote driving the need for tax-efficient alternatives',
                },
              ],
            },
          ],
        },
        citations: [
          {
            documentId: 'williams-fact-find',
            documentName: 'Williams_Complex_Situation.txt',
            quote: "I don't want to pay 60% tax on anything if I can avoid it.",
            relevance: 'Core driver for the tax-optimisation strategy',
          },
        ],
        sentenceRationales: [
          {
            id: 'wes-1',
            sentence: 'I am writing to confirm my recommendations for optimising your retirement planning while managing annual allowance and lifetime allowance considerations.',
            rationale: 'Immediately addresses the two key technical constraints affecting your planning.',
            dataPoints: ['AA taper to £10,000', 'Legacy LTA protection in place', 'Income: £180,000+'],
            confidence: 0.95,
          },
          {
            id: 'wes-2',
            sentence: 'Reduce NHS pension contributions to tapered annual allowance level to avoid 60% tax charge',
            rationale: 'Directly addresses your stated concern about paying 60% marginal tax.',
            dataPoints: ['Current marginal rate: 60%', 'Tapered AA: £10,000'],
            confidence: 0.92,
          },
        ],
      },
      clientObjectives: {
        id: 'client-objectives',
        title: 'Your Financial Objectives',
        content: `Based on our discussions, your financial objectives are:

### Primary Objectives

1. **Retire at age 58 with income of £80,000 per year**
   - Target date: 2028 (3 years from now)
   - Sustainable for 30+ years
   - Inflation-protected where possible

2. **Optimise pension contributions around annual allowance**
   - You told me: *"I'm paying 60% tax on pension contributions above the threshold. There must be a better way."*
   - Current tapered annual allowance: £10,000

### Secondary Objectives

- Tax-efficient extraction from investment portfolio
- Estate planning for three adult children
- Maintain rental income from buy-to-let property

### Key Constraints

- Must not trigger Benefit Crystallisation Events that would affect LTA protection
- Annual Allowance taper reduces allowance to £10,000
- Want to maintain NHS pension accrual despite restrictions`,
        aiGenerated: true,
        confidence: 0.92,
        reasoning: {
          summary: 'Your objectives require balancing maximum tax efficiency with pension protection considerations.',
          factors: [
            {
              factor: 'Early Retirement Target',
              impact: 'Retiring at 58 requires careful sequencing of income sources to bridge to state pension',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: 'Early retirement at 58 with income of £80,000 p.a.',
                  relevance: 'Quantified objective that drives the income planning strategy',
                },
              ],
            },
            {
              factor: 'NHS Pension Value',
              impact: 'With CETV of £1.2m, the NHS pension is your most valuable asset and must be protected',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: 'NHS Pension (DB): CETV £1,200,000',
                  relevance: 'Largest single asset requiring careful handling',
                },
              ],
            },
          ],
        },
        citations: [
          {
            documentId: 'williams-fact-find',
            documentName: 'Williams_Complex_Situation.txt',
            quote: "I've worked 30 years in the NHS. I want to make sure I get everything I'm entitled to.",
            relevance: 'Emphasizes importance of protecting NHS pension benefits',
          },
          {
            documentId: 'williams-fact-find',
            documentName: 'Williams_Complex_Situation.txt',
            quote: 'The pension rules keep changing. I need someone who understands the details.',
            relevance: 'Highlights need for specialist advice on complex pension regulations',
          },
        ],
        sentenceRationales: [
          {
            id: 'wco-1',
            sentence: 'Retire at age 58 with income of £80,000 per year',
            rationale: 'SMART objective with specific age, income, and implicit timeline.',
            dataPoints: ['Target age: 58', 'Target income: £80,000/year', 'Years to retirement: 3'],
            confidence: 0.98,
          },
          {
            id: 'wco-2',
            sentence: 'Must not trigger Benefit Crystallisation Events that would affect LTA protection',
            rationale: 'Critical constraint given your legacy LTA protection status.',
            dataPoints: ['Legacy LTA protection confirmed', 'BCE avoidance required'],
            confidence: 0.95,
          },
        ],
      },
      riskProfile: {
        id: 'risk-profile',
        title: 'Your Approach to Investment Risk',
        content: `### Attitude to Risk (ATR)

Your risk questionnaire score of **55** places you in the **Balanced** category. You indicated comfort with equity exposure but want capital preservation as retirement approaches.

### Capacity for Loss (CFL)

| Factor | Assessment | Impact |
|--------|------------|--------|
| Time horizon | 3 years to retirement | Reduces capacity |
| Asset base | £2.8m+ total wealth | Increases capacity |
| NHS pension | £1.2m CETV (guaranteed income) | Significant floor |
| Ongoing income | £198,000/year | High current earnings |

**CFL Assessment: Medium**

### Reconciliation

Your ATR (Balanced) and CFL (Medium) are aligned. However, given the 3-year time horizon to retirement, I recommend a more conservative approach for assets you will need in the first 5 years of retirement.

For longer-term assets (10+ years), maintaining Balanced exposure remains appropriate.`,
        aiGenerated: true,
        confidence: 0.85,
        reasoning: {
          summary: 'The short time horizon to retirement moderates what would otherwise be a higher risk capacity given your substantial asset base.',
          factors: [
            {
              factor: 'Time Horizon Impact',
              impact: '3-year retirement target reduces ability to recover from market downturns',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: 'Medium capacity - significant assets but imminent retirement reduces ability to recover from losses',
                  relevance: 'Direct assessment of capacity for loss considering retirement timing',
                },
              ],
            },
          ],
        },
        sentenceRationales: [
          {
            id: 'wrp-1',
            sentence: 'I recommend a more conservative approach for assets you will need in the first 5 years of retirement.',
            rationale: 'Applies sequencing risk principle - assets needed soon should be lower risk.',
            dataPoints: ['Years to retirement: 3', 'Early retirement income needs: £80,000/year'],
            confidence: 0.9,
          },
        ],
      },
      recommendation: {
        id: 'recommendation',
        title: 'My Recommendation',
        content: `### What I Am Recommending

| Action | Details | Rationale |
|--------|---------|-----------|
| **NHS Pension** | Continue accrual, limit additional contributions | Maximize DB benefits within AA constraints |
| **SIPP Consolidation** | Transfer Scottish Widows £95k to AJ Bell | Reduce complexity, lower charges |
| **ISA Strategy** | Maximize £40k annual allowance (you + spouse) | Tax-free growth alternative to pension |
| **VCT Investment** | £50,000 into diversified VCT portfolio | 30% income tax relief, tax-free dividends |
| **Cash Buffer** | Maintain £75,000 | 2 years' spending for sequence risk |

### Why This Is Suitable For You

1. **Addresses your 60% tax concern** - By redirecting excess savings from pension (taxed at 60%) to ISA and VCT (tax relief at 30%), you save significantly
   *You told me: "I don't want to pay 60% tax on anything if I can avoid it."*

2. **Protects your LTA position** - No actions will trigger BCE that could affect your legacy protection

3. **Achieves £80,000 income target** - Combined income sources:
   - NHS Pension: ~£45,000/year
   - SIPP drawdown: ~£15,000/year
   - ISA withdrawals: ~£10,000/year
   - BTL rental: ~£12,000/year (net)

4. **Maintains flexibility** - ISA and VCT assets provide tax-free access for unexpected needs`,
        aiGenerated: true,
        confidence: 0.9,
        reasoning: {
          summary: 'The recommendation optimizes for tax efficiency while protecting your valuable NHS pension and LTA position.',
          factors: [
            {
              factor: 'Tax Arbitrage',
              impact: 'Shifting from 60% marginal pension contributions to 30% VCT relief saves significant tax',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: "I'm paying 60% tax on pension contributions above the threshold.",
                  relevance: 'The core problem this recommendation solves',
                },
              ],
            },
            {
              factor: 'Income Target Achievement',
              impact: 'Multiple income sources combine to meet £80,000/year target sustainably',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: 'Early retirement at 58 with income of £80,000 p.a.',
                  relevance: 'Quantified target the recommendation is designed to achieve',
                },
              ],
            },
          ],
        },
        citations: [
          {
            documentId: 'williams-fact-find',
            documentName: 'Williams_Complex_Situation.txt',
            quote: "I don't want to pay 60% tax on anything if I can avoid it.",
            relevance: 'Primary driver for the tax-optimization strategy',
          },
        ],
        sentenceRationales: [
          {
            id: 'wrec-1',
            sentence: 'By redirecting excess savings from pension (taxed at 60%) to ISA and VCT (tax relief at 30%), you save significantly',
            rationale: 'Explains the core tax arbitrage benefit of the strategy.',
            dataPoints: ['Pension marginal rate: 60%', 'VCT relief: 30%', 'ISA: tax-free'],
            confidence: 0.95,
          },
          {
            id: 'wrec-2',
            sentence: 'No actions will trigger BCE that could affect your legacy protection',
            rationale: 'Confirms LTA protection is maintained - critical constraint addressed.',
            dataPoints: ['Legacy LTA protection status', 'BCE avoidance confirmed'],
            confidence: 0.98,
          },
        ],
      },
      costsAndCharges: {
        id: 'costs-and-charges',
        title: 'Costs & Charges Summary',
        content: `### Ongoing Annual Costs

| Investment | Value | Annual Cost % | Annual Cost £ |
|------------|-------|---------------|---------------|
| AJ Bell SIPP | £375,000 | 0.35% | £1,312 |
| ISA Portfolio | £450,000 | 0.45% | £2,025 |
| VCT Holdings | £50,000 | 2.0% | £1,000 |
| **Total** | **£875,000** | **0.50% avg** | **£4,337** |

### One-off Costs

| Item | Amount |
|------|--------|
| Initial advice fee | £4,500 |
| Ongoing annual advice | £3,500/year |
| VCT initial charges | £2,500 |

### Tax Savings from Strategy

| Strategy Element | Annual Tax Saving |
|------------------|-------------------|
| VCT income tax relief | £15,000 (one-off) |
| Avoiding 60% pension tax | ~£12,000/year |
| ISA tax-free growth | ~£4,000/year |`,
        aiGenerated: true,
        confidence: 0.92,
      },
      risksAndDisadvantages: {
        id: 'risks-and-disadvantages',
        title: 'Risks & Potential Disadvantages',
        content: `### Key Risks Specific to This Recommendation

**1. VCT Investment Risk**

VCTs invest in small, unquoted companies which are higher risk than mainstream investments. Values can fall significantly and liquidity is limited.

*How this applies to you:* The £50,000 VCT allocation represents only 1.8% of your total wealth, limiting the impact of potential losses while capturing the tax benefits.

**2. Pension Regulatory Risk**

Pension rules change frequently. The annual allowance taper and LTA rules could change, affecting this strategy.

*How this applies to you:* You noted *"The pension rules keep changing"* - we have built flexibility into this strategy and will review annually.

**3. Sequence of Returns Risk**

With only 3 years to retirement, a market downturn could affect your retirement date or initial income.

*How this applies to you:* The recommended £75,000 cash buffer provides 2+ years of spending, reducing the need to sell investments in a down market.

### What You're Giving Up

By consolidating your Scottish Widows pension to AJ Bell:
- No guaranteed benefits identified
- Slightly higher platform fee (offset by lower fund charges)
- Administrative convenience outweighs minimal cost difference`,
        aiGenerated: true,
        confidence: 0.88,
        reasoning: {
          summary: 'Risks are tailored to your specific situation and the particular investments recommended.',
          factors: [
            {
              factor: 'Regulatory Awareness',
              impact: 'Your concern about changing rules is addressed with annual review commitment',
              citations: [
                {
                  documentId: 'williams-fact-find',
                  documentName: 'Williams_Complex_Situation.txt',
                  quote: 'The pension rules keep changing. I need someone who understands the details.',
                  relevance: 'Directly addresses your stated concern about regulatory complexity',
                },
              ],
            },
          ],
        },
        sentenceRationales: [
          {
            id: 'wrisk-1',
            sentence: 'The £50,000 VCT allocation represents only 1.8% of your total wealth, limiting the impact of potential losses.',
            rationale: 'Contextualizes VCT risk within overall portfolio to show proportionality.',
            dataPoints: ['VCT amount: £50,000', 'Total wealth: £2.8m+', 'Proportion: 1.8%'],
            confidence: 0.95,
          },
        ],
      },
      nextSteps: {
        id: 'next-steps',
        title: 'What Happens Next',
        content: `### For You to Do

1. **Review this report** — Given the complexity of your situation, please read carefully and note any questions.

2. **Sign the enclosed documents**:
   - SIPP transfer authority (Scottish Widows to AJ Bell)
   - VCT application forms
   - ISA subscription declaration

3. **Provide additional information** — P60 and NHS pension statement for tax calculation confirmation

### What I Will Do

1. Submit applications within 5 working days of receiving signed documents
2. Coordinate with your accountant on tax planning
3. Monitor VCT allocations and confirm investments
4. Schedule quarterly reviews given complexity of your situation
5. Annual full review with NHS pension statement analysis

### Questions?

If you have any questions about this report or my recommendations, please contact me:

**Sarah Mitchell CFP**
Williams & Associates Wealth Management`,
        aiGenerated: false,
        confidence: 1.0,
      },
    },
  },
};

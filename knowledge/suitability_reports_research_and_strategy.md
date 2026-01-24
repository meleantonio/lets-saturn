# Suitability Reports: Research, Strategy & Implementation Guide

## A Complete Analysis for Building AI-Assisted Financial Advice Documentation

**Date**: 24 January 2026
**Context**: Analysis based on lets-saturn's problem statement for financial advice automation

---

# Part 1: The Problem Statement

## lets-saturn's Vision: Financial Advice for a Billion People

Comprehensive financial advice—the kind that actually changes lives—is only available to the wealthy. The industry manages over $40 trillion in assets and generates $100 billion+ in annual revenue. Yet the vast majority of people who need financial guidance will never get it.

**Why? Because the economics are broken.**

A single financial adviser can only serve ~100-150 clients. The work required to give proper, compliant advice takes so long that advisers physically cannot scale. They spend 70% of their time on administration and compliance—not actually helping people.

### The Assembly Line Stages

```
[1. Data Gathering] → [2. Fact Find] → [3. Research] → [4. Suitability] 
         ↓                  ↓               ↓               ↓
    LOA letters        Manual forms    Product analysis  15-hour reports
    Platform logins    Interviews      Fund comparisons  Compliance docs

→ [5. Implementation] → [6. Ongoing Reviews] → [7. Compliance Checks]
         ↓                      ↓                      ↓
    Execute trades        Annual reviews          File audits
    Transfer assets       Portfolio monitoring    Quality control

→ [8. Fee Reconciliation]
         ↓
    Track commissions
    Reconcile payments
```

### Stage 4: Suitability Reports — THE BIG ONE

This is the bottleneck that breaks the entire industry.

In the UK (and Commonwealth countries), regulation is "principles-based" not "rules-based." This means advisers can't just tick boxes—they must write detailed justifications explaining:

- Why this recommendation is suitable for THIS specific client
- Why alternatives were considered and rejected
- How the recommendation meets the client's goals
- What risks exist and how they've been mitigated
- How fees impact outcomes
- Why the timing is appropriate

**A single suitability report takes 10-15 hours to write.**

It's essentially a legal document defending the advice. If challenged by the regulator or in a complaint, this document is the evidence.

### The Maths That Breaks Everything

- 15 hours per report
- Adviser works ~1,800 hours/year
- Maximum ~120 reports per year
- Factor in meetings, admin, etc. → realistically 50-80 clients get full advice
- Meanwhile, millions need help

### Market Opportunity

| Stage | Pain Level | Market Size | Technical Complexity | Build Opportunity |
|-------|------------|-------------|---------------------|-------------------|
| Suitability Reports | 🔥🔥🔥🔥🔥 | Multi-billion | High | Very High |
| Compliance Checks | 🔥🔥🔥🔥 | $450M | High | High |
| LOA & Data Gathering | 🔥🔥🔥 | $600M | Medium | High |

---

# Part 2: Deep Research on UK Suitability Reports

## Executive Summary

Suitability reports represent the most time-consuming administrative burden facing UK financial advisers, consuming **10-15 hours weekly**—nearly 40% of working time—with individual reports taking 1-7 hours. The UK's principles-based regulatory framework under the FCA, overlaid with Consumer Duty 2023, creates both compliance complexity and significant opportunity for AI-assisted automation.

**Key Statistics:**
- 71.9% of advisers spend 1-7 hours on a single suitability report
- 75% of advisers report dissatisfaction with current technology
- AI adoption accelerated from 6% to 33% in just twelve months
- One-third of advisers plan to add new tech partners this year

---

## The UK Regulatory Framework

### Core Regulations

The FCA's suitability requirements operate through a layered structure:

| Regulation | Scope | Key Requirements |
|------------|-------|------------------|
| **COBS 9** | Non-MiFID business (life policies, personal pensions) | Obtain sufficient client information, reasonable basis for suitability |
| **COBS 9A** | MiFID investment business | Suitability statements before contract conclusion |
| **Consumer Duty 2023** | All retail business | Act in good faith, avoid foreseeable harm, enable financial objectives |
| **Principle 12** | Retail customers | "Act to deliver good outcomes for retail customers" |

### Consumer Duty 2023: The Game Changer

Consumer Duty fundamentally reframes suitability documentation from process-focused to outcomes-focused. The three cross-cutting rules require firms to:

1. Act in good faith
2. Avoid foreseeable harm
3. Enable customers to pursue financial objectives

The four outcomes create documentation obligations:
- Products and services deliver good outcomes
- Price and value are fair
- Consumer understanding is achieved
- Consumer support is adequate

### Principles-Based vs Rules-Based

The UK operates under "principles-based" regulation. The FCA sets outcomes that must be achieved, not specific steps to follow.

**What this means for technology:**
- Compliance cannot be automated with simple checklists
- Requires understanding context and nuance
- AI/LLM advances make this newly possible
- Solutions built for UK work across Commonwealth (~80% code reuse)

**The US is different:** Rules-based regulation means ticking boxes. Less complex compliance, but also less opportunity for differentiated AI solutions.

---

## What COBS Actually Requires (Minimum)

According to COBS 9.4.7, a suitability report must at the very least:

1. **Explain why the firm concluded the recommendation is suitable** for the client having regard to the information provided
2. **Specify the client's demands and needs** on the basis of information obtained
3. **Explain any possible disadvantages** of the transaction for the client
4. For life policies: include a **personalised recommendation** explaining why that particular product best meets the client's demands and needs

### The Three Core Elements

| Element | Description |
|---------|-------------|
| **Client Objectives** | Demands and needs (SMART format preferred) |
| **Suitability Rationale** | Why this recommendation suits THIS individual client |
| **Risks/Disadvantages** | Specific potential downsides |

### What's NOT Required (Common Misconceptions)

| Often Included | Actually Required? |
|----------------|-------------------|
| Repeating basis of service/terms of business | No—already in initial disclosure docs |
| Alternative products considered but rejected | No—"This is a myth" |
| Product charges in full detail | No—product literature covers this |
| Full client circumstances from fact-find | Only if relevant to the recommendation |

**Key Insight:** Rory Percival, a former FCA compliance consultant, has said he could turn any suitability letter into a **two-page document** that would still comply with COBS.

---

## Client Information Requirements

### Three Dimensions of Know Your Client

Under COBS 9.2.2R, advisers must assess:

**1. Knowledge and Experience**
- Investment familiarity
- Transaction frequency
- Education level
- Understanding of specific products

**2. Financial Situation**
- Income sources
- Assets and liabilities
- Ability to bear investment risks
- Capacity for loss

**3. Investment Objectives**
- Holding period
- Risk preferences
- Investment purpose
- Liquidity needs

### Risk Profiling: ATR vs CFL

**Attitude to Risk (ATR)** and **Capacity for Loss (CFL)** are separate assessments that must not be conflated.

| Factor | ATR | CFL |
|--------|-----|-----|
| What it measures | Psychological comfort with volatility | Financial ability to absorb losses |
| How assessed | Questionnaire, discussion | Calculated from financial data |
| Can be asked directly? | Yes | No—must be derived |

**Critical Rule:** When ATR and CFL conflict, the lower of the two must apply.

---

## Common Compliance Failures

### FCA Thematic Review TR24/1 (March 2024)

Of 67 files fully assessed:
- Only **67% were suitable**
- 11% raised suitability concerns
- 22% had material information gaps preventing assessment
- Over half of 24 reviewed firms had inaccurate or incomplete advice registers

### Common Fact-Finding Failures

- Expenditure analysis not completed
- Minimum income needs unclear
- Essential vs discretionary expenditure not distinguished
- Wider financial circumstances missing
- Future lifestyle changes not explored

### Common Risk Profiling Failures

- Capacity for loss not assessed
- ATR inconsistent with objectives
- ATR inconsistent with customer knowledge and experience
- Risk profiling not evidenced

### Enforcement Examples

**British Steel Pension Scheme:**
- 30+ enforcement investigations
- FCA estimated **46% of transferred members received unsuitable advice**
- One adviser recommended transfer for 93% of customers

**AXA Wealth Services:**
- £1.8m fine
- External consultants disagreed with internal compliance on **79% of files**

---

## Industry Pain Points

### Quantified Time Burden

| Metric | Data |
|--------|------|
| Time per report | 1-7 hours (71.9% of advisers) |
| Weekly time on reports | 10-15 hours |
| % of working time | ~40% |
| Annual hours (200-adviser network) | 36,000 hours |

### Cost Calculation

If an adviser generates £150,000 annual revenue and spends 35% of time on report writing:
- Opportunity cost = **£52,500 per adviser annually**
- Reducing report time from 35% to 15% frees capacity worth **£30,000 per adviser**
- Across a 200-adviser network = **£6 million in freed capacity**

### Why Reports Take So Long

1. Fragmented systems requiring switching between CRM, fund databases, and compliance tools
2. Manual data entry with errors and inconsistencies
3. Re-keying the same information multiple times
4. Compliance anxiety driving over-cautious language
5. Missing data requiring rework
6. Waiting for external information
7. Integration gaps between systems

### Why Template-Based Approaches Fail

The FCA expects personalised rationale that reflects actual client conversations:

- Generic templates don't reflect individual advice processes
- The FCA has highlighted "superfluous content advisers tend to include"
- Template-generated reports often lack clear links between client objectives and recommendations
- Boilerplate text can obscure actual suitability rationale

**FCA Position:** "It is not acceptable to use generic, stock objective statements which frequently remain unchanged."

---

## FCA Position on AI

The FCA has explicitly confirmed it will **not introduce AI-specific regulations**, instead relying on existing frameworks including Consumer Duty, SM&CR, and operational resilience rules.

**Key Statements:**
- FCA Chief Executive Nikhil Rathi (December 2025): Prescriptive AI rules would not be introduced given technology's rapid evolution
- Intervention only for "egregious failures"
- Explainability and governance for AI models affecting consumers remain "non-negotiable"

### Human Oversight Requirements

**Human oversight is mandatory:**
- LLMs require "robust oversight from both human judgment and automated tools"
- SM&CR requires clear accountability chains for AI decisions
- 84% of firms surveyed have an individual accountable for their AI approach

**Practical Implementation:**
- Human review of all AI-generated advice before client delivery
- Qualified adviser sign-off on recommendations
- Automated quality assurance with human escalation
- Clear intervention triggers

---

## International Expansion Opportunities

### Australia (Highest Priority)

**Statement of Advice (SOA) regime** under the Corporations Act requires:
- Clear statement of advice and reasoning
- Client circumstances and objectives
- Remuneration and conflicts disclosure
- Costs and loss of benefits for switches
- Alternative products considered

**Quality of Advice Review** (ongoing implementation) is moving toward UK's outcomes-focused approach—creating opportunity for UK solutions.

### Canada

**Client Focused Reforms (2021-2022)** introduced:
- Know Your Client requirements
- Know Your Product requirements
- Suitability determination including "reasonable range of alternatives"

**Complexity:** Provincial regulatory system (OSC, BCSC, AMF, ASC) with CIRO as merged self-regulatory organisation.

### Singapore & Hong Kong

**Asia-Pacific gateways** with sophisticated markets and strong digital adoption:
- Singapore: Financial needs analysis emphasis, specific digital adviser guidelines
- Hong Kong: Complex vs non-complex product distinction, streamlined approaches for sophisticated investors

### Code Reuse Potential

| Market | Regulatory Alignment | Language | Code Reuse Estimate |
|--------|---------------------|----------|---------------------|
| Australia | High | English | 80% |
| Canada | Medium | English + French | 65% |
| Singapore | Medium | English | 70% |
| Hong Kong | Medium | English | 70% |
| New Zealand | High | English | 85% |

---

# Part 3: Strategic Analysis — Where to Start

## The Low-Hanging Fruit: Meeting → Draft

The clearest opportunity is the gap between "meeting ends" and "first draft exists."

### Current Process

1. Adviser takes notes (often poor/incomplete)
2. Adviser/paraplanner transcribes notes into report structure
3. Manual lookup of client data from CRM
4. Manual lookup of product data from various sources
5. Writing the narrative connecting client facts to recommendations

### Minimum Viable Product

**Record the meeting → generate a structured draft that the adviser reviews and edits.**

This works because:
- No deep system integration required initially (generating a document, not writing to CRM)
- The adviser review step satisfies regulatory requirements
- Immediate time savings (cuts 2-4 hours per report)
- Low regulatory risk (it's a drafting tool, not an advice engine)

### Risk Assessment

| Factor | Risk Level | Notes |
|--------|------------|-------|
| Regulatory | Low | It's a drafting aid, adviser signs off |
| Technical | Medium | Audio transcription + LLM generation is well-understood |
| Integration | Low | Export document, no API needed initially |
| Sales cycle | Short | Solves immediate pain, easy to demo |
| Validation | Fast | Know within weeks if it's useful |

### Implementation Timeline

```
Week 1-2: Build a prototype that:
├── Accepts audio/transcript of adviser-client meeting
├── Extracts structured data (goals, risk tolerance, circumstances)
├── Generates draft suitability report sections
└── Outputs editable Word/PDF document

Week 3-4: Test with 2-3 friendly advisers
├── What's missing from the draft?
├── What do they always have to fix?
├── What client data do they need to manually add?
└── How much time does it actually save?
```

### Natural Expansion Path

Once meeting → draft is validated:

1. **Add CRM integration** (pull client data automatically) — requires Intelliflo/XPLAN API work
2. **Add product data** (auto-populate fund details, charges) — requires platform integrations
3. **Add compliance checking** (flag issues before adviser review) — higher value, higher complexity
4. **Add ongoing review automation** (annual reviews from existing file + new meeting) — recurring revenue

### What's NOT Low-Hanging Fruit

Avoid these initially:
- **Pension transfer advice** — heavily scrutinised, high enforcement risk
- **Automated compliance sign-off** — regulatory minefield
- **Full system integration** — months of API work before you validate the core value
- **Replacing the adviser** — neither legally possible nor what the market wants

---

## The Key Validation Question

**Do advisers trust AI-generated drafts enough to use them as a starting point?**

Early adopters are likely:
- Younger advisers comfortable with technology
- Firms with paraplanner bottlenecks
- Advisers who hate writing but love client meetings

---

# Part 4: Example Suitability Reports — What Exists

## Available Resources

| Source | Type | URL |
|--------|------|-----|
| **Paraplanning Online** | Investment, Pension Switch, Pension Benefit examples | ppol.co.uk |
| **Aviva** | Sample suitability paragraphs for advisers | static.aviva.io |
| **FSA/FCA** | Assessment template (what file reviewers look for) | fca.org.uk |
| **We Complement** | White paper on "Suitable" Suitability Reports | wecomplement.co.uk |
| **Genovo** | FCA Suitability Report Guidance with examples | genovo.co.uk |

## Structure of a Good Report

Based on FCA guidance and industry best practice:

### 1. Executive Summary (1 page)
- Key recommendation
- Why it's suitable
- Total costs
- Next steps

### 2. Client Objectives (using SMART framework)
- Specific, Measurable, Achievable, Realistic, Time-bound
- Include client's own words

**Bad:** "Client wants to save for retirement"
**Good:** "Mr. Smith aims to accumulate a pension fund of £350,000 by age 65 (2040), requiring monthly contributions of £750, to provide an estimated annual income of £15,000."

### 3. Risk Profile
- Attitude to risk (from questionnaire)
- Capacity for loss (calculated separately)
- Reconciliation if they differ (use lower)

### 4. Recommendation & Rationale
- What's being recommended
- Why it meets THIS client's specific objectives
- Platform selection rationale

### 5. Costs
- Summary table of all charges
- For replacement business: cost comparison

### 6. Risks/Disadvantages
- Specific to this recommendation only
- No scattergun warnings

### 7. Next Steps
- Clear actions
- Timeline
- Contact details

---

## Key Insight for AI Solutions

**Templates fail because they cannot generate genuinely client-specific rationale.**

The FCA wants to see:
- The client's own words reflected in the document
- Reasoning specific to their circumstances
- Not boilerplate

**AI advantage:** Can generate personalised rationale at scale while maintaining compliance.

The opportunity is to produce reports that are:
1. **Shorter** (2-10 pages vs. 30+)
2. **More personalised** (client's words, specific rationale)
3. **Actually compliant** (focused on the three core requirements)

---

# Part 5: Template for AI Generation

## Document Structure Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  SUITABILITY REPORT                                             │
│  [Client Name(s)]                                               │
│  [Date]                                                         │
│  [Adviser Name & Firm]                                          │
│  [FCA Registration Number]                                      │
└─────────────────────────────────────────────────────────────────┘
```

**Target Length:** 5-10 pages (not 30+)

**Key Principle:** Every section must contain client-specific information. If a section would only contain generic text, it should be omitted or condensed.

---

## Section 1: Executive Summary (Required — 1 page max)

**Purpose:** Give the client immediate clarity on what's being recommended and why.

```markdown
Dear [Client First Name],

Following our meeting on [DATE], I am writing to confirm my recommendations 
for [brief description of advice area].

### Summary of Recommendations

| Recommendation | Amount | Product/Provider |
|----------------|--------|------------------|
| [Action 1]     | £X     | [Provider]       |

### Why This Is Suitable For You

[2-3 sentences linking the recommendation directly to the client's stated 
objectives. Use the client's own words where possible.]

### Total Costs

| Cost Type           | Annual Amount | As % of Portfolio |
|---------------------|---------------|-------------------|
| Platform charges    | £X            | X.XX%             |
| Fund charges (OCF)  | £X            | X.XX%             |
| Adviser charges     | £X            | X.XX%             |
| **Total**           | **£X**        | **X.XX%**         |

### Next Steps

1. [Action client needs to take]
2. [Timeline]
```

**AI Generation Notes:**
- Extract client's stated objectives from meeting transcript
- Use direct quotes where the client expressed priorities clearly
- Calculate total costs from product data

---

## Section 2: Your Objectives (Required — COBS 9.4.7)

**Purpose:** Document the client's demands and needs. Must be personalised.

```markdown
## Your Financial Objectives

### Primary Objective
[SMART format: Specific, Measurable, Achievable, Realistic, Time-bound]

**In your words**: "[Direct quote from client]"

### Secondary Objectives (if applicable)
- [Objective 2 in SMART format]

### Constraints You Mentioned
- [Any limitations the client identified]
```

**AI Generation Notes:**
- Convert vague goals into SMART objectives
- Preserve the client's actual language in quotes
- Flag if objectives conflict with each other

---

## Section 3: Your Current Situation (Relevant facts only)

**Purpose:** Document circumstances that directly impact the recommendation. NOT a fact-find dump.

```markdown
## Relevant Personal & Financial Circumstances

| Factor | Detail | Why It Matters |
|--------|--------|----------------|
| Age | [X] | [e.g., "20 years until target retirement"] |
| Tax Position | [Rate] | [e.g., "Higher-rate taxpayer, 40% pension relief"] |
```

**AI Generation Notes:**
- Only include facts that directly influence this recommendation
- Explain WHY each fact matters (creates audit trail)

---

## Section 4: Your Risk Profile (Required)

**Purpose:** Document attitude to risk AND capacity for loss separately.

```markdown
## Your Approach to Investment Risk

### Attitude to Risk (ATR)
Based on our discussion: **[RISK LEVEL]**

**Key points from our discussion**:
- "[Quote from client about risk comfort]"

### Capacity for Loss (CFL)
Your capacity for loss is: **[HIGH / MEDIUM / LOW]**

| Factor | Your Situation | Impact on CFL |
|--------|----------------|---------------|
| Time horizon | [X] years | [Effect] |
| Emergency fund | £[X] | [Adequate/Inadequate] |

### Reconciliation
[If ATR ≠ CFL]: Using lower of the two: [LEVEL]
[If aligned]: Both support [LEVEL] approach
```

**AI Generation Notes:**
- Extract risk-related statements from transcript
- Flag inconsistencies between stated ATR and financial circumstances
- Always default to lower of ATR/CFL

---

## Section 5: My Recommendation (Required — the core of suitability)

**Purpose:** State what you're recommending and WHY it's suitable for THIS client.

```markdown
## My Recommendation

### What I Am Recommending

| Detail | Information |
|--------|-------------|
| Product Type | [e.g., SIPP] |
| Provider | [Name] |
| Amount | £[X] |
| Risk Level | [Must match client's agreed risk profile] |

### Why This Is Suitable For You

**Objective match**:
"This recommendation addresses your objective of [OBJECTIVE] because 
[SPECIFIC REASON]."

**Risk alignment**:
"The recommended investment has a risk rating of [X], which matches your 
agreed risk profile of [Y]."

**Cost justification**:
"The total annual cost of [X]% compares to [Y]% for your existing 
arrangements. [Explanation of value]."

### Why I Selected This Provider/Platform

| Factor | Why It Matters to You |
|--------|----------------------|
| [Feature 1] | [Client-specific benefit] |
```

**AI Generation Notes:**
- Every recommendation must have explicit "because" reasoning
- Link back to stated objectives using client's own words
- Platform selection must be client-specific, not default

---

## Section 6: Costs & Charges (Required)

```markdown
## Costs & Charges Summary

### Annual Ongoing Costs

| Cost Component | Annual £ | Annual % | Paid To |
|----------------|----------|----------|---------|
| Platform charge | £[X] | [X]% | [Provider] |
| Fund charges | £[X] | [X]% | Fund manager |
| Adviser charge | £[X] | [X]% | [Firm] |
| **Total** | **£[X]** | **[X]%** | |

### Cost Comparison (for replacement business)

| | Current | Recommended | Difference |
|---|---------|-------------|------------|
| Annual charges | £[X] | £[X] | £[X] |
```

---

## Section 7: Risks & Disadvantages (Required — COBS 9.4.7)

**Purpose:** Explain disadvantages SPECIFIC to this recommendation. No scattergun warnings.

```markdown
## Risks & Potential Disadvantages

### Risks Specific to This Recommendation

**[RISK 1]**
[Plain English explanation]

*How this applies to you*: [Personalised context]

### What You Would Be Giving Up (for switches)

| Feature Lost | Impact | Why Still Recommending |
|--------------|--------|------------------------|
| [Feature] | [Value] | [Reason] |

### Risks I'm NOT Highlighting
[Brief note on risks that don't apply, showing considered but excluded]
```

**AI Generation Notes:**
- Only include risks relevant to THIS recommendation
- Quantify impact where possible
- Avoid boilerplate warnings that don't apply

---

## Section 8: What Happens Next (Required)

```markdown
## Next Steps

### For You to Do
1. Review this report
2. Sign and return [documents]

### Timeline

| Stage | Expected Date |
|-------|---------------|
| Your confirmation | [Date] |
| Application submitted | [Date] |
| First review | [Date] |
```

---

## Section 9: Important Information (Brief)

Regulatory statements kept to minimum required:
- Firm authorisation details
- Complaints procedure reference
- FSCS coverage
- Document retention note

---

## AI Data Requirements

```yaml
client_data:
  - name
  - age
  - employment_status
  - income
  - tax_position
  - existing_products (values, charges, features)
  - risk_profile (ATR score/level)
  - capacity_for_loss (assessment)
  
meeting_data:
  - stated_objectives (in client's words)
  - concerns_raised
  - risk_discussion_notes
  - constraints_mentioned
  
recommendation_data:
  - product_type
  - provider
  - amount
  - investment_strategy
  - charges (all components)
  
comparison_data (for switches):
  - existing_product_details
  - existing_charges
  - features_being_lost
  - features_being_gained
```

---

## Quality Checks for Generated Content

Before finalising, verify:

- [ ] Client's name and specific details appear throughout
- [ ] Direct quotes from client included in objectives section
- [ ] Every recommendation has explicit "because" reasoning
- [ ] Risk profile stated and recommendation matches
- [ ] If ATR ≠ CFL, lower one used and explained
- [ ] All costs itemised with totals
- [ ] For switches: cost comparison and lost benefits documented
- [ ] Risks specific to this recommendation (no scattergun)
- [ ] Next steps clear and actionable
- [ ] Report under 10 pages (excluding appendices)
- [ ] No sections contain only generic/boilerplate text

---

# Part 6: Sample Completed Report

## SUITABILITY REPORT

**Client**: Sarah and James Mitchell
**Date**: 24 January 2026
**Adviser**: David Thompson, Certified Financial Planner
**Firm**: Clearwater Financial Planning Ltd
**FCA Registration**: 123456

---

### Executive Summary

Dear Sarah and James,

Following our meeting on 15 January 2026, I am writing to confirm my recommendations for consolidating your pensions and establishing a clear retirement income strategy.

#### Summary of Recommendations

| Recommendation | Amount | Product/Provider |
|----------------|--------|------------------|
| Transfer 3 existing pensions to new SIPP | £187,500 | Transact SIPP |
| Establish monthly contribution | £800/month | Transact SIPP |
| Investment in multi-asset fund | Full balance | Vanguard LifeStrategy 60% Equity |

#### Why This Is Suitable For You

You told me your main priority is *"knowing exactly where we stand for retirement and not having pensions scattered everywhere that we forget about."* This recommendation consolidates your three existing pensions into a single, easy-to-manage account. The projected retirement income of £31,200 per year from age 62 exceeds your target of £28,000, providing a comfortable buffer.

#### Total Annual Costs

| Cost Type | Annual Amount | As % of Portfolio |
|-----------|---------------|-------------------|
| Platform charges | £281 | 0.15% |
| Fund charges (OCF) | £412 | 0.22% |
| Adviser charges | £1,875 | 1.00% |
| **Total** | **£2,568** | **1.37%** |

This compares to approximately £3,190 (1.70%) across your current arrangements.

#### Next Steps

1. Review this report and let me know if anything is unclear
2. Sign and return the enclosed transfer authority forms
3. I will submit the applications within 5 working days of receiving your signed forms

---

### Your Financial Objectives

Based on our discussions, I understand your objectives to be:

#### Primary Objective

To build a combined retirement fund that provides a sustainable income of approximately **£28,000 per year** (in today's terms) from **age 62**, allowing you both to reduce working hours and eventually retire fully without financial worry.

**In your words**: *"We want to be able to go part-time in our early 60s and know we won't run out of money. We're not looking to be wealthy — just comfortable and secure."*

#### Secondary Objectives

1. **Simplify your finances**: Consolidate multiple pensions into a single, visible arrangement by April 2026
2. **Maintain flexibility**: Retain the ability to access funds earlier if health circumstances require it
3. **Leave something for the children**: While not a priority, you'd like any remaining funds to pass to your children tax-efficiently

#### Constraints You Mentioned

- You don't want to take "excessive risk" — you mentioned being uncomfortable with the idea of losing more than 20% in a bad year
- You want to maintain at least £15,000 in accessible cash savings outside pensions
- James is less engaged with financial planning — the solution needs to be simple for Sarah to manage alone if needed

---

### Relevant Personal & Financial Circumstances

| Factor | Detail | Why It Matters |
|--------|--------|----------------|
| Ages | Sarah 52, James 54 | 10 years (James) / 8 years (Sarah) until target retirement |
| Employment | Both employed, stable public sector roles | Reliable income supports ongoing contributions |
| Tax Position | Both higher-rate taxpayers (40%) | Pension contributions attract 40% tax relief |
| Existing Pensions | £187,500 across 3 schemes | Consolidation reduces charges and complexity |
| State Pension | Full entitlement for both (~£23,000 combined at 67) | Reduces reliance on private pension from age 67 |
| Other Assets | £45,000 ISA savings, £22,000 cash | Adequate emergency fund maintained outside pensions |
| Mortgage | £48,000 remaining, cleared by 2031 | Reduced outgoings before retirement |

---

### Your Approach to Investment Risk

#### Attitude to Risk (ATR)

Based on our discussion and your responses to the Oxford Risk questionnaire, your attitude to risk is: **Balanced (Score: 52/100)**

**What this means**: You're comfortable with moderate fluctuations in exchange for potential long-term growth. You understand that in a bad year, investments could fall by around 12-18%.

**Key points from our discussion**:
- Sarah: *"I don't want to be checking it every day and panicking. But I know we need growth — cash isn't going to get us there."*
- James: *"I just don't want any nasty surprises. If it drops 10%, fine. 30%? I'd be worried."*

#### Capacity for Loss (CFL)

Your capacity for loss is: **MEDIUM-HIGH**

| Factor | Your Situation | Impact on CFL |
|--------|----------------|---------------|
| Time horizon | 10+ years to retirement | Long horizon increases capacity |
| Emergency fund | £22,000 cash (8+ months' expenses) | Adequate |
| Other income sources | State pension from 67, BTL income | Reduces reliance on pension |

#### Reconciliation

Your attitude to risk (Balanced) and capacity for loss (Medium-High) are **well aligned**. This supports a balanced investment approach targeting around 60% equity exposure.

---

### My Recommendation

#### Recommendation 1: Consolidate Your Pensions

I recommend transferring your three existing pension arrangements to a new Transact SIPP:

| Current Pension | Value | Current Charges | Issues |
|-----------------|-------|-----------------|--------|
| Scottish Widows | £62,400 | 1.4% + £60 p.a. | Limited fund range, high charges |
| Standard Life | £78,300 | 0.95% | Old-style contract, inflexible |
| Aviva | £46,800 | 0.65% | Good value but adds to complexity |
| **Total** | **£187,500** | **Avg 1.02%** | 3 schemes to track |

**New arrangement**: Transact SIPP with 0.15% platform charge (reduces to 0.10% above £250k)

#### Recommendation 2: Investment Strategy

**Vanguard LifeStrategy 60% Equity Fund**

| Detail | Information |
|--------|-------------|
| Risk Level | Balanced (matches your risk profile) |
| Equity Exposure | 60% global equities / 40% bonds |
| OCF | 0.22% |
| Typical annual range | +25% to -15% |

#### Why This Is Suitable For You

**Objective match**:

This recommendation addresses your primary objective of achieving £28,000 retirement income from age 62 because:

- Projected fund at age 62: approximately **£390,000**
- At 4% withdrawal rate: **£15,600 per year** from private pension
- Combined with State Pension at 67 (£23,000): total **£31,200** — exceeding target by £3,200
- Single-fund approach means Sarah can manage easily without specialist knowledge

**Risk alignment**:

The Vanguard LifeStrategy 60% fund matches your Balanced profile. The 60/40 split provides:
- Sufficient growth potential to meet objectives
- Lower volatility — in 2020 COVID crash, this fund fell 16% (vs 34% for 100% equity)
- Within your comfort zone of "up to 20% loss"

**Simplicity**:

You mentioned *"I don't want to have to make decisions about which funds to buy."* This single multi-asset fund automatically maintains the 60/40 split and rebalances regularly.

#### Why I Selected Transact

| Factor | Why It Matters to You |
|--------|----------------------|
| Low platform charge (0.15%) | Saves ~£1,200/year vs current weighted average |
| Pension consolidation | All three pensions transfer to one place |
| Drawdown ready | Same account converts to income drawdown at retirement |
| Online access | Sarah can see everything in one login |

---

### Costs & Charges Summary

#### Annual Ongoing Costs

| Cost Component | Annual £ | Annual % | Paid To |
|----------------|----------|----------|---------|
| Platform charge | £281 | 0.15% | Transact |
| Fund charge (OCF) | £412 | 0.22% | Vanguard |
| Adviser charge | £1,875 | 1.00% | Clearwater |
| **Total** | **£2,568** | **1.37%** | |

#### Cost Comparison

| | Current (3 pensions) | Recommended (Transact) | Difference |
|---|----------------------|------------------------|------------|
| Annual charges | £3,190 (1.70%) | £2,568 (1.37%) | **£622 saving** |
| Over 10 years | £41,200 | £33,400 | **£7,800 saving** |

---

### Risks & Potential Disadvantages

#### Risks Specific to This Recommendation

**Investment Risk: Your fund value will fluctuate**

The fund invests in global stock markets and bonds. In the 2008 financial crisis, a similar portfolio fell approximately 25%. In 2022, it fell 11%.

*How this applies to you*: With 10+ years until access, you have time to ride out short-term falls. However, be prepared to see £187,500 temporarily fall to £150,000 or lower during downturns. **Do not sell during these periods.**

**Inflation Risk**

If inflation averages 2.5% over 10 years, you'll need approximately £36,000 in 2036 to have the same purchasing power as £28,000 today.

*How this applies to you*: The 4.5% projected growth rate already accounts for inflation. Your State Pension also increases with inflation. We will monitor in annual reviews.

#### What You're Giving Up

| Feature Lost | Value/Impact | Why Still Recommending |
|--------------|--------------|------------------------|
| Scottish Widows exit penalty (MVR) | 4% = £2,496 one-off | Recovered within 4 years through lower charges. Net benefit over 10 years: £5,300+ |

**There are no valuable guarantees or protected benefits in your current pensions.** I have confirmed this with each provider in writing.

---

### What Happens Next

#### For You to Do

1. **Review this report** — contact me if anything is unclear
2. **Sign the enclosed documents** (Transact application, transfer authorities, direct debit mandate)
3. **Return by 7 February 2026**

#### Timeline

| Stage | Expected Date |
|-------|---------------|
| Your signed documents returned | 7 February 2026 |
| Transact account opened | 14 February 2026 |
| Transfers complete | April 2026 |
| First annual review | January 2027 |

#### Questions?

**David Thompson CFP**
Tel: 0117 XXX XXXX
Email: david@clearwaterfinancial.co.uk

---

### Important Information

**Regulatory Status**: Clearwater Financial Planning Ltd is authorised and regulated by the Financial Conduct Authority (FCA No. 123456).

**Complaints**: Contact complaints@clearwaterfinancial.co.uk. You may also refer to the Financial Ombudsman Service.

**Compensation**: Covered by FSCS up to £85,000.

---

**Prepared by**: David Thompson CFP — 24 January 2026
**Quality checked by**: Jane Smith, Compliance Officer — 24 January 2026

---

*Please sign below to confirm you have received and read this suitability report:*

**Sarah Mitchell**: _________________________ Date: _____________

**James Mitchell**: _________________________ Date: _____________

---

# Part 7: Key Takeaways for Building

## The Opportunity

1. **Market timing is optimal**: 75% adviser dissatisfaction, AI adoption accelerating rapidly
2. **Regulatory environment supports innovation**: FCA won't introduce AI-specific rules
3. **Clear pain point**: 10-15 hours weekly, £30,000+ annual opportunity cost per adviser
4. **Template solutions have failed**: AI can provide genuine personalisation

## The MVP

**Meeting → Draft Report**

- Record meeting audio
- Extract structured data via LLM
- Generate compliant draft
- Adviser reviews and edits
- Export final document

## Success Criteria

- Reduce report time by 50%+
- Maintain/improve compliance quality
- Adviser retains full accountability
- Client receives more personalised documentation

## Technical Stack (Suggested)

1. **Audio**: Whisper for transcription + speaker diarisation
2. **Extraction**: LLM with structured output (client objectives, risk statements, etc.)
3. **Generation**: Section-by-section prompts using template structure
4. **Output**: Word/PDF export
5. **Review**: Simple web interface for adviser editing

## Expansion Path

1. ✅ Meeting → Draft (MVP)
2. CRM Integration (pull client data)
3. Product Data (auto-populate fund details)
4. Compliance Checking (flag issues)
5. Ongoing Reviews (annual review automation)
6. International (Australia first)

---

*Document compiled from research and analysis conducted 24 January 2026*

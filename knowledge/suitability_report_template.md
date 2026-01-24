# UK Suitability Report Template for AI Generation

## Overview

This template is designed for AI-assisted suitability report generation. It follows FCA COBS 9.4 requirements while avoiding the bloat common in traditional templates. The goal is a **5-10 page report** that is compliant, personalised, and readable.

**Key Principle**: Every section must contain client-specific information. If a section would only contain generic text, it should be omitted or condensed.

---

## Document Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  SUITABILITY REPORT                                             │
│  [Client Name(s)]                                               │
│  [Date]                                                         │
│  [Adviser Name & Firm]                                          │
│  [FCA Registration Number]                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## SECTION 1: Executive Summary (Required — 1 page max)

**Purpose**: Give the client immediate clarity on what's being recommended and why.

```markdown
Dear [Client First Name],

Following our meeting on [DATE], I am writing to confirm my recommendations 
for [brief description of advice area, e.g., "your retirement planning" / 
"consolidating your pensions" / "your ISA investments"].

### Summary of Recommendations

| Recommendation | Amount | Product/Provider |
|----------------|--------|------------------|
| [Action 1]     | £X     | [Provider]       |
| [Action 2]     | £X     | [Provider]       |

### Why This Is Suitable For You

[2-3 sentences linking the recommendation directly to the client's stated 
objectives. Use the client's own words where possible.]

**Example**:
"You told me your main priority is 'having enough to stop working at 60 
without worrying about money.' This recommendation is designed to give you 
an estimated retirement income of £32,000 per year from age 60, which 
exceeds the £28,000 you identified as your target."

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
3. [What happens next]
```

**AI Generation Notes**:
- Extract client's stated objectives from meeting transcript
- Use direct quotes where the client expressed priorities clearly
- Calculate total costs from product data
- Keep language simple and jargon-free

---

## SECTION 2: Your Objectives (Required — COBS 9.4.7)

**Purpose**: Document the client's demands and needs. This must be personalised.

```markdown
## Your Financial Objectives

Based on our discussions, I understand your objectives to be:

### Primary Objective
[SMART format: Specific, Measurable, Achievable, Realistic, Time-bound]

**Example**:
"To build a retirement fund that provides you with a sustainable income of 
approximately £28,000 per year (in today's terms) from age 60, allowing you 
to maintain your current lifestyle without relying on employment income."

**In your words**: "[Direct quote from client about what they want to achieve]"

### Secondary Objectives (if applicable)
- [Objective 2 in SMART format]
- [Objective 3 in SMART format]

### Constraints You Mentioned
- [Any limitations the client identified, e.g., "You don't want to take 
  excessive risk with money you might need in the next 5 years"]
- [Access requirements, e.g., "You want to be able to access some funds 
  for your daughter's wedding in 2026"]
```

**AI Generation Notes**:
- Convert vague goals into SMART objectives
- Preserve the client's actual language in quotes
- Identify any constraints or "red lines" mentioned in the meeting
- Flag if objectives conflict with each other

---

## SECTION 3: Your Current Situation (Relevant facts only)

**Purpose**: Document circumstances that directly impact the recommendation. NOT a fact-find dump.

```markdown
## Relevant Personal & Financial Circumstances

### Information Relevant to This Advice

| Factor | Detail | Why It Matters |
|--------|--------|----------------|
| Age | [X] | [e.g., "20 years until your target retirement age"] |
| Employment | [Status] | [e.g., "Stable income allows regular contributions"] |
| Tax Position | [Rate] | [e.g., "Higher-rate taxpayer, pension contributions attract 40% relief"] |
| Existing Pensions | £[X] across [N] schemes | [e.g., "Consolidation could reduce charges by £X/year"] |
| Other Assets | [Relevant ones only] | [Why relevant] |
| Liabilities | [If relevant] | [Impact on advice] |
| Dependants | [If relevant] | [Impact on advice] |

### Information I've Noted But Not Used in This Advice
[Brief note if there are major facts that AREN'T relevant to this specific 
recommendation, so the client knows you haven't forgotten them]
```

**AI Generation Notes**:
- Only include facts that directly influence this recommendation
- Explain WHY each fact matters (creates audit trail)
- Don't reproduce entire fact-find
- If something from the fact-find seems relevant but wasn't discussed, flag for human review

---

## SECTION 4: Your Risk Profile (Required)

**Purpose**: Document attitude to risk AND capacity for loss. These are separate assessments.

```markdown
## Your Approach to Investment Risk

### Attitude to Risk (ATR)

Based on our discussion and your responses to the risk questionnaire, your 
attitude to risk is: **[RISK LEVEL, e.g., "Balanced" / "Moderately Cautious"]**

**What this means**: [Plain English explanation, e.g., "You're comfortable 
with some ups and downs in the value of your investments in exchange for 
the potential for higher long-term growth. You understand that in a bad 
year, your investments could fall by around 15-20%."]

**Key points from our discussion**:
- "[Quote from client about their risk comfort]"
- "[How they reacted to example scenarios]"

### Capacity for Loss (CFL)

Your capacity for loss is: **[HIGH / MEDIUM / LOW]**

**Assessment basis**:
| Factor | Your Situation | Impact on CFL |
|--------|----------------|---------------|
| Time horizon | [X] years | [Longer = higher capacity] |
| Emergency fund | £[X] / [X] months' expenses | [Adequate/Inadequate] |
| Other income sources | [Details] | [Reduces reliance on these funds] |
| Essential vs discretionary | [Ratio] | [How much is truly "at risk"] |

### Reconciliation

[If ATR and CFL differ]: Your attitude to risk suggests you'd be comfortable 
with a [X] approach, but your capacity for loss indicates [Y]. **In line 
with FCA requirements, I am recommending investments aligned with the 
lower of these two assessments: [LOWER LEVEL].**

[If they align]: Your attitude to risk and capacity for loss are aligned, 
supporting a [X] investment approach.
```

**AI Generation Notes**:
- Extract risk-related statements from meeting transcript
- Flag any inconsistencies between stated ATR and financial circumstances
- Always default to lower of ATR/CFL
- Include specific client language about risk tolerance

---

## SECTION 5: My Recommendation (Required — the core of suitability)

**Purpose**: State what you're recommending and WHY it's suitable for THIS client.

```markdown
## My Recommendation

### What I Am Recommending

**[RECOMMENDATION 1]**: [Clear description]

| Detail | Information |
|--------|-------------|
| Product Type | [e.g., Self-Invested Personal Pension (SIPP)] |
| Provider | [Provider name] |
| Amount | £[X] [lump sum / monthly contribution] |
| Investment Strategy | [e.g., "Multi-asset fund targeting X% growth"] |
| Risk Level | [Must match client's agreed risk profile] |

### Why This Is Suitable For You

[This is the critical section. Must link recommendation to client's specific 
circumstances and objectives. Use "because" statements.]

**Objective match**:
"This recommendation addresses your primary objective of [OBJECTIVE] because 
[SPECIFIC REASON]."

**Example**:
"This recommendation addresses your primary objective of retiring at 60 with 
£28,000 annual income because:
- The projected fund value at age 60 is £[X], which at a 4% withdrawal rate 
  provides £[Y] per year
- This exceeds your target by £[Z], providing a buffer for inflation or 
  unexpected costs
- The investment strategy's [X]% target growth rate is consistent with your 
  Balanced risk profile"

**Risk alignment**:
"The recommended investment has a risk rating of [X], which matches your 
agreed risk profile of [Y]. This means [plain English explanation of what 
to expect]."

**Cost justification**:
"The total annual cost of [X]% compares to [Y]% for your existing arrangements. 
[If higher]: The additional cost of £[X] per year is justified because 
[SPECIFIC BENEFITS]. [If lower]: This represents a saving of £[X] per year."

### Why I Selected This Provider/Platform

[Specific reasons relevant to this client — not generic platform features]

| Factor | Why It Matters to You |
|--------|----------------------|
| [Feature 1] | [Client-specific benefit] |
| [Feature 2] | [Client-specific benefit] |

**Example**:
"I've recommended [Platform] because:
- It offers the specific funds needed for your chosen investment strategy
- The charging structure works in your favour given your portfolio size of £[X]
- You mentioned wanting to see all your investments in one place — this 
  platform allows consolidation of your existing ISA and pension"
```

**AI Generation Notes**:
- Every recommendation must have explicit "because" reasoning
- Link back to stated objectives using client's own words
- Include quantitative projections where available
- Platform selection must be client-specific, not default

---

## SECTION 6: Alternatives Considered (Optional but good practice)

**Purpose**: Show you considered options. Keep brief.

```markdown
## Other Options Considered

During our discussions, we also considered:

| Option | Why Not Recommended |
|--------|---------------------|
| [Alternative 1] | [Brief, specific reason — e.g., "Higher charges would reduce your projected retirement income by approximately £2,000/year"] |
| [Alternative 2] | [Brief reason] |

[Note: This section is not required by COBS but demonstrates thorough advice 
process. Only include if genuinely relevant options were discussed.]
```

---

## SECTION 7: Costs & Charges (Required for transparency)

**Purpose**: Clear summary of all costs. Don't repeat product literature — summarise.

```markdown
## Costs & Charges Summary

### Annual Ongoing Costs

| Cost Component | Annual £ | Annual % | Paid To |
|----------------|----------|----------|---------|
| Platform charge | £[X] | [X]% | [Provider] |
| Fund charges (OCF) | £[X] | [X]% | Fund manager |
| Adviser charge | £[X] | [X]% | [Firm name] |
| **Total ongoing** | **£[X]** | **[X]%** | |

### Initial Costs (if applicable)

| Cost | Amount | Notes |
|------|--------|-------|
| [Any initial charges] | £[X] | [When payable] |

### Impact of Charges on Your Investment

Over [X] years, the total charges are estimated to reduce your investment 
value by approximately £[X] compared to a zero-charge scenario.

[Include projection table if helpful]

| Year | Without Charges | With Charges | Difference |
|------|-----------------|--------------|------------|
| 5    | £[X]            | £[X]         | £[X]       |
| 10   | £[X]            | £[X]         | £[X]       |
| 20   | £[X]            | £[X]         | £[X]       |

### Cost Comparison (for replacement business)

[If switching from existing products]:

| | Current | Recommended | Difference |
|---|---------|-------------|------------|
| Annual charges | £[X] ([X]%) | £[X] ([X]%) | £[X] [saving/increase] |
| Features gained | — | [List] | |
| Features lost | — | [List] | |

**Conclusion**: [State whether switch is cost-beneficial and why any 
increased cost is justified]
```

---

## SECTION 8: Risks & Disadvantages (Required — COBS 9.4.7)

**Purpose**: Explain disadvantages SPECIFIC to this recommendation. No scattergun warnings.

```markdown
## Risks & Potential Disadvantages

### Risks Specific to This Recommendation

**[RISK 1: Most relevant risk]**
[Plain English explanation of what could go wrong and the potential impact]

*How this applies to you*: [Personalised context — e.g., "Given your 20-year 
time horizon, you have time to recover from short-term market falls, but you 
should be prepared for your portfolio value to fluctuate."]

**[RISK 2]**
[Explanation]

*How this applies to you*: [Personalised context]

### What You Would Be Giving Up (for switches/transfers)

[If recommending a switch from existing product]:

| Feature Lost | Impact | My View |
|--------------|--------|---------|
| [e.g., Guaranteed annuity rate] | [Quantified if possible] | [Why still recommending switch] |
| [e.g., Protected tax-free cash] | [Value] | [Reason] |

### Risks I'm NOT Highlighting

[Brief note on risks that don't apply to this client's situation, showing 
you've considered but excluded them. This prevents "scattergun" criticism.]

"Standard warnings about [X] and [Y] are not included here because they are 
not relevant to your circumstances given [reason]."
```

**AI Generation Notes**:
- Only include risks relevant to THIS recommendation
- Quantify impact where possible
- For switches: explicitly state what's being given up
- Avoid boilerplate risk warnings that don't apply

---

## SECTION 9: What Happens Next (Required)

**Purpose**: Clear next steps so client knows what to do.

```markdown
## Next Steps

### For You to Do

1. **Review this report** — Please read this carefully and contact me if 
   anything is unclear or if I've misunderstood anything
   
2. **Confirm your instructions** — If you're happy to proceed, please 
   [sign the enclosed form / reply to confirm / etc.]
   
3. **[Any specific actions]** — [e.g., "Provide bank details for the 
   direct debit"]

### What I Will Do

1. [Action] — by [date]
2. [Action] — by [date]

### Timeline

| Stage | Expected Date |
|-------|---------------|
| Your confirmation | [Date] |
| Application submitted | [Date] |
| Transfer/investment completed | [Date] |
| First review meeting | [Date] |

### Questions?

If you have any questions about this report or my recommendations, please 
contact me:

[Adviser contact details]
```

---

## SECTION 10: Important Information (Brief)

**Purpose**: Regulatory statements. Keep to minimum required.

```markdown
## Important Information

### About This Advice

This advice is based on the information you provided during our meeting on 
[DATE] and in your completed fact-find. If any of this information is 
incorrect or has changed, please let me know as it may affect my 
recommendations.

### Regulatory Status

[Firm name] is authorised and regulated by the Financial Conduct Authority. 
Our FCA registration number is [X]. You can verify this at 
https://register.fca.org.uk/

### Complaints

If you're unhappy with any aspect of the advice or service you've received, 
please contact [complaints procedure]. You may also be able to refer your 
complaint to the Financial Ombudsman Service.

### Compensation

[Firm name] is covered by the Financial Services Compensation Scheme. 
[Brief relevant limits]

### Document Retention

Please keep this report in a safe place. We will retain a copy on your file 
for at least [X] years in accordance with FCA requirements.
```

---

# Appendices (Reference Material Only)

Move detailed/technical information here rather than cluttering the main report:

- **Appendix A**: Fund factsheets (referenced, not reproduced)
- **Appendix B**: Risk questionnaire results
- **Appendix C**: Cashflow modelling outputs (if used)
- **Appendix D**: Product key features (or reference to provider documents)

---

# AI Prompt Engineering Notes

## Key Data Required for Generation

```yaml
client_data:
  - name
  - age
  - employment_status
  - income
  - tax_position
  - dependants (if relevant)
  - existing_products (with values, charges, features)
  - risk_profile (ATR score/level)
  - capacity_for_loss (assessment)
  
meeting_data:
  - stated_objectives (in client's words)
  - concerns_raised
  - questions_asked
  - risk_discussion_notes
  - constraints_mentioned
  - preferences_expressed
  
recommendation_data:
  - product_type
  - provider
  - amount
  - investment_strategy
  - risk_level
  - charges (all components)
  
comparison_data (for switches):
  - existing_product_details
  - existing_charges
  - features_being_lost
  - features_being_gained
```

## Prompt Structure Suggestions

### For Objectives Section:
```
Given the following meeting transcript excerpt where the client discusses 
their goals:

[TRANSCRIPT]

Convert these into SMART objectives. Preserve direct quotes where the 
client clearly expresses their priorities. Flag any objectives that 
appear to conflict with each other.
```

### For Recommendation Rationale:
```
Given:
- Client objective: [OBJECTIVE]
- Client risk profile: [PROFILE]  
- Recommended product: [PRODUCT]
- Product features: [FEATURES]

Generate a "because" statement explaining why this recommendation is 
suitable for this specific client. Do not use generic product benefits 
— only cite features that directly address this client's stated needs.
```

### For Risk Section:
```
Given this recommendation: [RECOMMENDATION]
And this client's circumstances: [CIRCUMSTANCES]

Identify the 2-4 most relevant risks. For each risk:
1. Explain in plain English what could go wrong
2. Quantify the potential impact if possible
3. Explain how this applies to this specific client's situation

Do NOT include generic risk warnings that don't apply to this client.
```

## Quality Checks for Generated Content

Before finalising, verify:

- [ ] Client's name and specific details appear throughout (not generic)
- [ ] Direct quotes from client are included in objectives section
- [ ] Every recommendation has explicit "because" reasoning
- [ ] Risk profile is stated and recommendation matches
- [ ] If ATR ≠ CFL, lower one is used and this is explained
- [ ] All costs are itemised with totals
- [ ] For switches: cost comparison and lost benefits are documented
- [ ] Risks are specific to this recommendation (no scattergun)
- [ ] Next steps are clear and actionable
- [ ] Report is under 10 pages (excluding appendices)
- [ ] No sections contain only generic/boilerplate text

---

# Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | [Date] | [Name] | Initial template |

---

*This template is designed for AI-assisted generation and human review. 
The adviser remains responsible for the accuracy and suitability of all 
recommendations.*

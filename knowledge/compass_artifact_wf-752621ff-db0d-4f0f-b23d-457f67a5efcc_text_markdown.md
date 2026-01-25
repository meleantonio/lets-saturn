# UK Suitability Reports: A comprehensive guide for technology builders

Suitability reports represent the most time-consuming administrative burden facing UK financial advisers, consuming **10-15 hours weekly**—nearly 40% of working time—with individual reports taking 1-7 hours. The UK's principles-based regulatory framework under the FCA, overlaid with Consumer Duty 2023, creates both compliance complexity and significant opportunity for AI-assisted automation. Existing template-based solutions have failed to adequately address the problem because generic documentation conflicts with FCA expectations for personalised, client-specific rationale.

The market timing is favourable: 75% of advisers report dissatisfaction with current technology, one-third plan to add new tech partners this year, and AI adoption has accelerated from 6% to 33% in just twelve months. Solutions must navigate a regulatory environment that is explicitly outcomes-focused rather than prescriptive, with the FCA confirming it will not introduce AI-specific regulations but will enforce existing Consumer Duty and SM&CR frameworks rigorously.

---

## The UK regulatory framework centres on principles and outcomes

The FCA's suitability requirements operate through a layered structure combining high-level principles (PRIN) with detailed rules in the Conduct of Business Sourcebook (COBS). **COBS 9** governs non-MiFID business (life policies, personal pensions), while **COBS 9A** covers MiFID investment business. Both require firms to obtain sufficient client information to understand essential facts and have a reasonable basis for believing recommendations are suitable.

The foundational principles most relevant to suitability include Principle 9 ("take reasonable care to ensure the suitability of advice") and the new **Principle 12** under Consumer Duty ("act to deliver good outcomes for retail customers"). Critically, Principles 6 and 7 are now disapplied for retail business where Principle 12 applies, signalling the FCA's intent that Consumer Duty supersedes previous treating-customers-fairly obligations.

**Consumer Duty 2023** fundamentally reframes suitability documentation from process-focused to outcomes-focused. The three cross-cutting rules require firms to act in good faith, avoid foreseeable harm, and enable customers to pursue financial objectives. The four outcomes—products and services, price and value, consumer understanding, and consumer support—create documentation obligations that extend beyond traditional suitability. Firms must now evidence that products deliver good outcomes, that communications help clients understand advice, and that they monitor outcomes across different customer groups.

**MiFID II requirements** were onshored into UK law post-Brexit but are gradually diverging from EU rules. Notably, the UK has not onshored ESG sustainability preference amendments and is developing its own simplified approach through the Advice Guidance Boundary Review. Suitability statements under MiFID must be provided before contract conclusion and must explain how recommendations meet client objectives with reference to investment term, knowledge and experience, attitude to risk, and capacity for loss.

The principles-based approach creates both flexibility and uncertainty. Firms can tailor documentation to their business models without prescribed formats (except for pension transfers), but compliance with detailed rules does not guarantee Principle compliance—the FCA can enforce Principle breaches even where specific rules were followed. For technology solutions, this means building flexibility into systems while enabling capture of all factors needed to demonstrate good outcomes.

---

## Suitability report content must be client-specific and personalised

A suitability report is mandatory when clients acquire or sell holdings in regulated collective investment schemes, make pension decisions including income withdrawals, or enter pension transfers. At minimum, reports must explain why the recommendation is suitable based on client information, specify the client's demands and needs, explain possible disadvantages of the transaction, and for life policies include a personalised recommendation explaining why that particular product best meets client needs.

**Client information requirements** under COBS 9.2.2R span three dimensions: knowledge and experience (investment familiarity, transaction frequency, education level), financial situation (income sources, assets, liabilities, ability to bear investment risks), and investment objectives (holding period, risk preferences, investment purpose, liquidity needs). For pension transfers specifically, firms must assess attitude to transfer risk separately from attitude to investment risk and document an Appropriate Pension Transfer Analysis including the mandatory Transfer Value Comparator.

**Risk profiling documentation** must clearly distinguish attitude to risk from capacity for loss—these are separate assessments that must not be conflated. Attitude to risk questionnaire responses must be clear and unambiguous, expressed in terms the client was likely to understand, and ideally signed by the client. Capacity for loss cannot be asked directly but must be calculated based on income requirements, dependents, emergency fund adequacy, planned expenditure, and other income sources. When ATR and CFL conflict, the lower of the two must apply.

**Fee and cost transparency** under MiFID II requires aggregated ex-ante disclosures expressed both as cash amounts and percentages, plus an illustration showing cumulative effect of costs on returns. Cost categories include service costs (adviser charges, platform fees, dealing fees) and product costs (entry/exit charges, OCF/TER, transaction costs within funds). For replacement business, firms must provide like-for-like cost comparisons demonstrating that benefits of switching exceed costs involved.

The FCA explicitly rejects generic documentation: stock objective statements that remain unchanged between clients are "not acceptable," and using pre-set lists of text is "frowned upon by the regulator." Reports must reflect the actual client conversation, with clients seeing their own words reflected in documentation. This creates the core tension for template-based solutions—templates provide starting points but must be fundamentally adapted for each client.

---

## Compliance standards reveal common failure patterns and enforcement priorities

FCA thematic reviews have identified consistent suitability failures across the industry. **TR24/1** (Retirement Income Advice Review, March 2024) found that of 67 files fully assessed, only **67% were suitable**, 11% raised suitability concerns, and 22% had material information gaps preventing assessment. Over half of 24 reviewed firms had inaccurate or incomplete advice registers missing critical information like recommended solutions, ceding scheme arrangements, underlying guarantees, and advice fees.

Common fact-finding failures include expenditure analysis not completed, minimum income needs unclear, essential versus discretionary expenditure not distinguished, wider financial circumstances missing, and future lifestyle changes not explored. Risk profiling failures encompass capacity for loss not assessed, ATR inconsistent with objectives, ATR inconsistent with customer knowledge and experience, and risk profiling not evidenced.

**Enforcement actions** cluster around pension transfers, high-risk investments, and ongoing advice fees charged without service delivery. The British Steel Pension Scheme scandal resulted in over 30 enforcement investigations, with the FCA estimating **46% of transferred members received unsuitable advice**. Individual adviser bans and firm fines have followed failures including inadequate information gathering, misleading transfer value analysis, and excessive recommendation rates (one adviser recommended transfer for 93% of customers). The AXA Wealth Services £1.8m fine revealed that external consultants disagreed with internal compliance assessments on **79% of files reviewed**.

The Financial Ombudsman Service considers client circumstances at time of advice, investment features, information the business recorded, and information given to the customer. FOS gives more weight to records completed contemporaneously, expressed clearly and unambiguously, and consistent with actual circumstances. An "adventurous" risk appetite recorded for a client with modest means and little experience raises immediate red flags. FOS can make awards even where FCA rules were technically met and has increased maximum awards to **£415,000**.

**Professional indemnity insurance** considerations are significant: PI policies may not explicitly cover AI-related errors ("silent AI" risk), DB pension transfers are often excluded or heavily restricted, and insurers now include questions on AI usage and controls. Firms should declare AI usage to insurers, implement review standards equivalent to trainee work, and consider AI-specific policy endorsements.

---

## Industry pain points centre on time burden and system fragmentation

The quantified time burden is substantial: **71.9% of advisers** spend 1-7 hours on a single suitability report, with 39% taking 1-3 hours and 32.9% taking 4-7 hours per report. A solo adviser loses 16+ full working weeks annually to report writing. A 200-adviser network calculated 36,000 hours annually consumed by suitability report writing—the equivalent of one full-time employee's workload per four advisers.

The cost calculation is compelling: if an adviser generates £150,000 annual revenue and spends 35% of time on report writing, the opportunity cost equals **£52,500 per adviser annually**. Reducing report time from 35% to 15% of working hours frees capacity worth £30,000 per adviser. Across a 200-adviser network, this represents £6 million in freed capacity value.

Reports take so long because of fragmented systems requiring switching between CRM, fund databases, and compliance tools; manual data entry with errors and inconsistencies; re-keying the same information multiple times across platforms; compliance anxiety driving over-cautious language; missing data requiring rework; waiting for external information; and integration gaps between systems that don't communicate.

**Existing software solutions** include major back-office platforms (Intelliflo Office as market leader but with lowest user satisfaction ratings, IRESS XPLAN growing to 20% market share with better reviews), standalone report writing tools (Genovo as "gold standard" with 550+ advice companies, ATEB Suitability, Paraplanning Online), and emerging AI-powered solutions (AdvisoryAI claiming #1 position in adviser AI usage, Aveni Assist with voice-to-report capability, Automwrite claiming 60-second reports, lets-saturn for meeting capture).

Template-based approaches fail because the FCA expects personalised rationale that reflects actual client conversations. Generic templates don't reflect individual advice processes or client-specific situations. The FCA has highlighted "superfluous content advisers tend to include"—paradoxically, over-documentation creates compliance risk. Template-generated reports often lack clear links between client objectives and recommendations, and boilerplate text can obscure actual suitability rationale.

Market gaps remain in true end-to-end automation from meeting to final report without manual steps, real integration (not just API availability but functional data flow), compliance confidence that reduces regulatory anxiety rather than just speed, voice-to-report capability capturing actual conversations, and multi-touch advice journey handling for complex ongoing relationships.

---

## Technical requirements balance FCA flexibility with compliance rigour

The FCA has explicitly confirmed it will **not introduce AI-specific regulations**, instead relying on existing frameworks including Consumer Duty, SM&CR, and operational resilience rules. FCA Chief Executive Nikhil Rathi stated in December 2025 that prescriptive AI rules would not be introduced given the technology's rapid evolution, with intervention only for "egregious failures." However, explainability and governance for AI models affecting consumers remain "non-negotiable."

**Human oversight is mandatory**: LLMs have "strong potential in simplifying complex information but validating their outputs requires robust oversight from both human judgment and automated tools." SM&CR requires clear accountability chains for AI decisions, and 84% of firms surveyed have an individual accountable for their AI approach. Practical implementation requires human review of all AI-generated advice before client delivery, qualified adviser sign-off on recommendations, automated quality assurance with human escalation, and clear intervention triggers.

**Data requirements** span client master data, financial position data, risk assessment data, product holdings data, transaction history, and vulnerability indicators. Product data includes fund factsheets and KIIDs, risk ratings, charges and costs, performance data, ESG ratings, and provider due diligence. External data sources may include Open Banking feeds, credit reference data, and state pension forecasts.

**Integration architecture** must connect to major back-office systems. Intelliflo Office processes 1.5 million API calls weekly with REST API supporting client data, fact-finds, recommendations storage, and audit trails. IRESS XPLAN offers OAuth 2.0 REST API with CRM data, portfolio data, document management, and workflow automation. Both have adopted open API strategies with 80-100+ fintech integrations available.

**Security and data protection** requirements include FCA SYSC Handbook obligations for adequate systems and controls, operational resilience compliance with full requirements by March 2025, UK GDPR compliance with 30-day response requirements for data subject requests, and ICO enforcement powers up to £17.5 million or 4% of global turnover. Cloud hosting is permitted but treated as "potentially material outsourcing" requiring due diligence, audit rights, and exit strategies.

**Audit trail requirements** under SYSC 9.1 and MiFID II mandate 5-7 year retention, durable medium storage allowing unchanged reproduction, and records sufficient for FCA to assess compliance. AI-specific documentation should include model version and training data description, input parameters and confidence scores, AI-generated content clearly marked, human reviewer identity and timestamp, and changes made during review.

---

## International markets share foundations but diverge significantly on documentation

**Australia's Statement of Advice (SOA) regime** under the Corporations Act requires detailed documentation including clear statement of advice and reasoning, client circumstances and objectives, remuneration and conflicts disclosure, costs and loss of benefits for switches, and alternative products considered. The Quality of Advice Review (ongoing implementation) is removing prescriptive safe harbour steps and replacing SOAs with simpler "Client Advice Records"—moving toward the UK's outcomes-focused approach. Australia represents the highest-priority expansion market given large size, similar regulatory philosophy, English language, and ongoing reforms creating opportunity.

**Canada's Client Focused Reforms (2021-2022)** introduced Know Your Client, Know Your Product, and suitability determination requirements including consideration of a "reasonable range of alternatives." The provincial regulatory system (OSC, BCSC, AMF, ASC) with CIRO as the merged self-regulatory organisation adds complexity compared to the UK's single-regulator model. Documentation requirements are less prescriptive than Australia but provincial variation and French language requirements (Quebec) increase adaptation costs.

**Singapore (MAS)** and **Hong Kong (SFC)** represent Asia-Pacific gateways with sophisticated markets and strong digital adoption. Singapore emphasises financial needs analysis and has specific digital adviser guidelines. Hong Kong distinguishes between complex and non-complex products with different suitability requirements and offers streamlined approaches for sophisticated professional investors (HK$8m+ portfolio).

**New Zealand and South Africa** offer smaller markets with Commonwealth heritage and English-language environments. New Zealand's Financial Advice Provider regime has strong alignment with UK/AU approaches with less prescriptive documentation. South Africa under FAIS focuses heavily on adviser qualifications with RE1/RE5 regulatory examinations.

**EU divergence from UK** is accelerating post-Brexit: the UK has abolished best execution reporting, relaxed research unbundling, and is reforming retail disclosure requirements. Consumer Duty sets a **higher standard** than EU MiFID II suitability—"deliver good outcomes" goes beyond process-focused compliance. Cross-border services require careful structuring given reverse solicitation limitations.

Common elements transferable across jurisdictions include KYC/client information gathering, suitability assessment frameworks, product due diligence, conflict management, and documentation requirements. Technology solutions should build a configurable core platform with jurisdiction-neutral suitability engine, then layer jurisdiction-specific modules for document templates, regulatory calculations, local compliance workflows, and reporting exports.

---

## Building an effective solution requires addressing validated pain points

The research validates several critical requirements for a successful technology solution:

- **Voice-to-report capability** eliminating manual transcription from meetings to documentation
- **True system integration** with functional data flow across Intelliflo, XPLAN, and platform APIs rather than mere API availability
- **Personalisation at scale** that moves beyond templates to generate genuinely client-specific rationale
- **Built-in compliance confidence** with FCA/Consumer Duty alignment that reduces rather than increases regulatory anxiety
- **Comprehensive audit trails** with traceable rationale, version control, and human oversight documentation
- **Vulnerability detection** with automatic human routing for complex or sensitive cases

The market opportunity is significant: existing market leader Intelliflo has lowest user satisfaction despite dominant share, 55% of advisers expect to change AI tools within 12 months, and AI adoption accelerated from 6% to 33% in a single year. Solutions that demonstrably reduce the 10-15 hour weekly burden while strengthening compliance defensibility can capture substantial market share.

The regulatory environment is favourable: the FCA's explicit refusal to introduce AI-specific regulations combined with outcomes-focused Consumer Duty creates space for innovation. The key constraint is maintaining human oversight, explainability, and accountability—AI cannot remove the adviser from the recommendation chain but can dramatically reduce administrative burden while improving documentation quality.

---

## Conclusion

The UK suitability report market presents a compelling opportunity for AI-assisted automation. The pain point is quantified (10-15 hours weekly, £30,000+ annual opportunity cost per adviser), existing solutions are inadequate (75% dissatisfaction, 55% planning to change AI tools), and the regulatory environment explicitly supports innovation while maintaining consumer protection through existing frameworks.

Success requires navigating the tension between personalisation (which the FCA demands) and automation (which advisers need). Template-based approaches have failed because they cannot generate genuinely client-specific rationale. AI solutions must capture meeting content, understand client circumstances, and produce documentation that reflects actual conversations while meeting all regulatory requirements for suitability, cost disclosure, and risk communication.

The international expansion opportunity is substantial, with Australia representing the highest-priority market given regulatory alignment, English language, large market size, and ongoing reforms moving toward outcomes-focused compliance. A configurable core platform with jurisdiction-specific modules can address the UK market while building toward Commonwealth expansion.

The window for market entry is optimal: adviser dissatisfaction with current tools is high, AI adoption is accelerating rapidly, and the FCA has signalled support for technology innovation that improves consumer outcomes. Solutions that demonstrably reduce administrative burden while strengthening compliance defensibility against FOS complaints and FCA enforcement will capture significant market share in a sector where the market leader has the lowest user satisfaction.
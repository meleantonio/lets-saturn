/**
 * Script to generate diverse sample documents for test clients
 * Run with: npx tsx scripts/generate-sample-documents.ts
 */

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from 'docx';
import * as XLSX from 'xlsx';
import { createCanvas } from 'canvas';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

// Base directory for sample documents
const SAMPLES_DIR = join(process.cwd(), 'sample-documents');

// ==================== PDF Generation ====================

async function createPDF(
  title: string,
  content: string[],
  filename: string
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  let page = pdfDoc.addPage([595, 842]); // A4 size
  const { width, height } = page.getSize();
  
  let y = height - 50;
  const margin = 50;
  const lineHeight = 16;
  
  // Title
  page.drawText(title, {
    x: margin,
    y,
    size: 18,
    font: boldFont,
    color: rgb(0, 0.2, 0.4),
  });
  y -= 40;
  
  // Content
  for (const line of content) {
    if (y < 50) {
      page = pdfDoc.addPage([595, 842]);
      y = height - 50;
    }
    
    const isHeading = line.startsWith('##');
    const text = isHeading ? line.replace('## ', '') : line;
    
    page.drawText(text, {
      x: margin,
      y,
      size: isHeading ? 14 : 11,
      font: isHeading ? boldFont : font,
      color: isHeading ? rgb(0.2, 0.2, 0.2) : rgb(0.1, 0.1, 0.1),
      maxWidth: width - margin * 2,
    });
    
    y -= isHeading ? lineHeight * 1.5 : lineHeight;
  }
  
  // Footer
  const pages = pdfDoc.getPages();
  pages.forEach((p, i) => {
    p.drawText(`Page ${i + 1} of ${pages.length}`, {
      x: width / 2 - 30,
      y: 20,
      size: 9,
      font,
      color: rgb(0.5, 0.5, 0.5),
    });
  });
  
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

// ==================== DOCX Generation ====================

async function createDOCX(
  title: string,
  sections: { heading: string; content: string[] }[],
  filename: string
): Promise<Buffer> {
  const children: Paragraph[] = [];
  
  // Title
  children.push(
    new Paragraph({
      text: title,
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 400 },
    })
  );
  
  // Date
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Date: ${new Date().toLocaleDateString('en-GB')}`,
          italics: true,
          size: 22,
        }),
      ],
      spacing: { after: 300 },
    })
  );
  
  // Sections
  for (const section of sections) {
    children.push(
      new Paragraph({
        text: section.heading,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 300, after: 200 },
      })
    );
    
    for (const para of section.content) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: para, size: 22 })],
          spacing: { after: 150 },
        })
      );
    }
  }
  
  const doc = new Document({
    sections: [{ children }],
  });
  
  return await Packer.toBuffer(doc);
}

// ==================== XLSX Generation ====================

function createXLSX(
  sheetName: string,
  headers: string[],
  data: (string | number)[][],
  filename: string
): Buffer {
  const wb = XLSX.utils.book_new();
  const wsData = [headers, ...data];
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  // Set column widths
  ws['!cols'] = headers.map(() => ({ wch: 20 }));
  
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ==================== PNG Generation ====================

function createChartPNG(
  title: string,
  labels: string[],
  values: number[],
  filename: string
): Buffer {
  const width = 800;
  const height = 500;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  
  // Title
  ctx.fillStyle = '#1a1a2e';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, 40);
  
  // Chart area
  const chartX = 100;
  const chartY = 80;
  const chartWidth = width - 150;
  const chartHeight = height - 150;
  
  // Draw bars
  const maxValue = Math.max(...values);
  const barWidth = chartWidth / labels.length - 20;
  const colors = ['#4f46e5', '#7c3aed', '#2563eb', '#0891b2', '#059669', '#d97706'];
  
  values.forEach((value, i) => {
    const barHeight = (value / maxValue) * chartHeight;
    const x = chartX + i * (barWidth + 20) + 10;
    const y = chartY + chartHeight - barHeight;
    
    // Bar
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(x, y, barWidth, barHeight);
    
    // Value label
    ctx.fillStyle = '#1a1a2e';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(value.toLocaleString(), x + barWidth / 2, y - 10);
    
    // X-axis label
    ctx.font = '12px Arial';
    ctx.fillText(labels[i], x + barWidth / 2, chartY + chartHeight + 20, barWidth);
  });
  
  // Y-axis
  ctx.strokeStyle = '#e5e7eb';
  ctx.beginPath();
  ctx.moveTo(chartX, chartY);
  ctx.lineTo(chartX, chartY + chartHeight);
  ctx.stroke();
  
  return canvas.toBuffer('image/png');
}

function createPieChartPNG(
  title: string,
  labels: string[],
  values: number[],
  filename: string
): Buffer {
  const width = 800;
  const height = 600;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  
  // Title
  ctx.fillStyle = '#1a1a2e';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, 40);
  
  // Pie chart
  const centerX = width / 2 - 100;
  const centerY = height / 2 + 20;
  const radius = 180;
  const total = values.reduce((a, b) => a + b, 0);
  const colors = ['#4f46e5', '#7c3aed', '#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#9333ea'];
  
  let startAngle = -Math.PI / 2;
  
  values.forEach((value, i) => {
    const sliceAngle = (value / total) * Math.PI * 2;
    
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
    ctx.closePath();
    ctx.fill();
    
    startAngle += sliceAngle;
  });
  
  // Legend
  const legendX = width - 200;
  let legendY = 100;
  
  labels.forEach((label, i) => {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(legendX, legendY, 20, 20);
    
    ctx.fillStyle = '#1a1a2e';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    const percentage = ((values[i] / total) * 100).toFixed(1);
    ctx.fillText(`${label} (${percentage}%)`, legendX + 30, legendY + 15);
    
    legendY += 30;
  });
  
  return canvas.toBuffer('image/png');
}

// ==================== Markdown Generation ====================

function createMarkdown(title: string, sections: { heading: string; content: string[] }[]): string {
  let md = `# ${title}\n\n`;
  md += `*Generated: ${new Date().toLocaleDateString('en-GB')}*\n\n`;
  
  for (const section of sections) {
    md += `## ${section.heading}\n\n`;
    for (const para of section.content) {
      md += `${para}\n\n`;
    }
  }
  
  return md;
}

// ==================== Client-specific Document Generators ====================

interface GeneratedDocument {
  filename: string;
  category: string;
  content: Buffer | string;
  description: string;
}

async function generateMitchellDocuments(): Promise<GeneratedDocument[]> {
  const docs: GeneratedDocument[] = [];
  
  // PDF - Financial Statement
  docs.push({
    filename: 'Mitchell_Financial_Statement_2026.pdf',
    category: 'statement',
    content: await createPDF(
      'Combined Financial Statement - Sarah & James Mitchell',
      [
        '## Account Summary',
        '',
        'Client: Sarah and James Mitchell',
        'Statement Date: January 2026',
        'Prepared by: Financial Planning Ltd',
        '',
        '## Pension Holdings',
        '',
        'Scottish Widows (Sarah): £62,400',
        '  - Fund: With-Profits',
        '  - Annual Charge: 1.4% + £60 fee',
        '',
        'Standard Life (James): £78,300',
        '  - Fund: Managed',
        '  - Annual Charge: 0.95%',
        '',
        'Aviva (James Current): £46,800',
        '  - Fund: Balanced',
        '  - Annual Charge: 0.65%',
        '',
        '## Total Pension Assets: £187,500',
        '',
        '## Other Savings',
        '',
        'ISA Savings: £45,000',
        'Cash Savings: £22,000',
        '',
        '## Liabilities',
        '',
        'Mortgage Outstanding: £48,000',
        '  - Expected payoff: 2031',
        '',
        '## Net Worth Summary',
        '',
        'Total Assets: £254,500',
        'Total Liabilities: £48,000',
        'Net Worth: £206,500',
      ],
      'Mitchell_Financial_Statement_2026.pdf'
    ),
    description: 'Combined financial statement showing all pension and savings holdings',
  });
  
  // DOCX - Advice Letter
  docs.push({
    filename: 'Mitchell_Advice_Letter.docx',
    category: 'research',
    content: await createDOCX(
      'Pension Consolidation - Initial Advice Letter',
      [
        {
          heading: 'Dear Sarah and James',
          content: [
            'Thank you for meeting with me on 15th January 2026 to discuss your retirement planning objectives.',
            'Following our detailed discussion, I am writing to confirm my understanding of your situation and the options we discussed.',
          ],
        },
        {
          heading: 'Your Objectives',
          content: [
            'You have confirmed that your primary objective is to build a combined retirement fund providing £28,000 per year from age 62.',
            'As you mentioned: "We want to be able to go part-time in our early 60s and know we won\'t run out of money."',
            'Additionally, you wish to consolidate your multiple pensions into a single arrangement for simplicity.',
          ],
        },
        {
          heading: 'Current Pension Holdings',
          content: [
            'We identified three existing pension arrangements with a combined value of approximately £187,500.',
            'The current total charges across these pensions average 1.0% per annum.',
          ],
        },
        {
          heading: 'Next Steps',
          content: [
            'I will now conduct detailed research into consolidation options.',
            'A full suitability report will follow once this research is complete.',
            'Please do not hesitate to contact me if you have any questions.',
          ],
        },
      ],
      'Mitchell_Advice_Letter.docx'
    ),
    description: 'Initial advice letter confirming client objectives and next steps',
  });
  
  // XLSX - Pension Comparison
  docs.push({
    filename: 'Mitchell_Pension_Comparison.xlsx',
    category: 'research',
    content: createXLSX(
      'Pension Comparison',
      ['Provider', 'Value (£)', 'Fund Type', 'Annual Charge (%)', 'Transfer Penalty', 'Features'],
      [
        ['Scottish Widows', 62400, 'With-Profits', 1.4, 'None', 'Guaranteed annuity rate'],
        ['Standard Life', 78300, 'Managed', 0.95, 'None', 'Wide fund choice'],
        ['Aviva', 46800, 'Balanced', 0.65, 'None', 'Online access'],
        ['TOTAL', 187500, '-', 1.0, '-', '-'],
      ],
      'Mitchell_Pension_Comparison.xlsx'
    ),
    description: 'Comparison spreadsheet of existing pension providers and charges',
  });
  
  // PNG - Risk Profile Chart
  docs.push({
    filename: 'Mitchell_Risk_Profile.png',
    category: 'risk_assessment',
    content: createPieChartPNG(
      'Mitchell Risk Profile - Asset Allocation',
      ['UK Equities', 'Global Equities', 'Bonds', 'Property', 'Cash'],
      [35, 25, 25, 10, 5],
      'Mitchell_Risk_Profile.png'
    ),
    description: 'Recommended asset allocation based on Balanced risk profile',
  });
  
  return docs;
}

async function generateSalmanDocuments(): Promise<GeneratedDocument[]> {
  const docs: GeneratedDocument[] = [];
  
  // PDF - Crypto Portfolio
  docs.push({
    filename: 'Salman_Crypto_Portfolio_Summary.pdf',
    category: 'statement',
    content: await createPDF(
      'Cryptocurrency & Digital Assets Portfolio - Alt Salman',
      [
        '## Portfolio Overview',
        '',
        'As of: January 2026',
        'Total Crypto Holdings: £450,000',
        '',
        '## Holdings Breakdown',
        '',
        'Bitcoin (BTC): £200,000 (44%)',
        '  - Acquired: 2019-2024',
        '  - Cold storage: Ledger',
        '',
        'Ethereum (ETH): £150,000 (33%)',
        '  - Staked: 60%',
        '  - Liquid: 40%',
        '',
        'AI Tokens: £100,000 (23%)',
        '  - Various early-stage AI projects',
        '  - High volatility, high conviction',
        '',
        '## Security Notes',
        '',
        'Primary holdings in cold storage',
        'Multi-sig setup for amounts over £50k',
        'Regular security audits completed',
        '',
        '## Tax Considerations',
        '',
        'Unrealised gains: ~£280,000',
        'Annual CGT allowance utilised',
        'Consider bed-and-ISA strategy',
      ],
      'Salman_Crypto_Portfolio_Summary.pdf'
    ),
    description: 'Summary of cryptocurrency and digital asset holdings',
  });
  
  // XLSX - Tech Holdings
  docs.push({
    filename: 'Salman_Tech_Holdings.xlsx',
    category: 'statement',
    content: createXLSX(
      'Tech Holdings',
      ['Company/Asset', 'Type', 'Value (£)', 'Vesting Status', 'Liquidity', 'Notes'],
      [
        ['AI Startup A', 'Private Equity', 800000, 'Fully vested', 'Low', 'Series B company'],
        ['AI Startup B', 'Private Equity', 600000, 'Fully vested', 'Low', 'Pre-IPO'],
        ['AI Startup C', 'Options', 400000, '75% vested', 'None', '1 year cliff remaining'],
        ['Public Tech ETF', 'Listed', 200000, 'N/A', 'High', 'Diversified exposure'],
        ['AI/ML Fund', 'VC Fund LP', 500000, 'Committed', 'Low', 'J-curve expected'],
        ['TOTAL', '', 2500000, '', '', ''],
      ],
      'Salman_Tech_Holdings.xlsx'
    ),
    description: 'Detailed breakdown of technology equity holdings',
  });
  
  // Markdown - Investment Thesis
  docs.push({
    filename: 'Salman_Investment_Thesis.md',
    category: 'meeting_notes',
    content: createMarkdown(
      'Investment Thesis & AGI Preparation Strategy',
      [
        {
          heading: 'Core Investment Philosophy',
          content: [
            'Traditional financial planning assumes the world remains roughly constant. My strategy assumes potential fundamental disruption within 5-15 years.',
            '"If AGI arrives in 3-5 years, I need my wealth to survive the transition regardless of what happens to tech valuations."',
          ],
        },
        {
          heading: 'Key Principles',
          content: [
            '**Liquidity Premium**: Maintain 20%+ in liquid assets at all times',
            '**Optionality**: Favour investments with asymmetric upside',
            '**Inflation Hedging**: Real assets, commodities, and inflation-linked securities',
            '**Diversification by Scenario**: Portfolio must work in both "AGI soon" and "AGI later" worlds',
          ],
        },
        {
          heading: 'What I Avoid',
          content: [
            '- Long-term locked investments (40-year pension assumptions)',
            '- Fossil fuel exposure',
            '- Companies working against AI safety',
            '- Illiquid assets without clear exit path',
          ],
        },
        {
          heading: 'Current Allocation Strategy',
          content: [
            '- 40% Tech equity (diversifying down from 70%)',
            '- 15% Crypto (BTC/ETH as digital gold)',
            '- 15% Traditional investments (SIPP, ISA)',
            '- 20% Cash and cash equivalents (multi-currency)',
            '- 10% Real assets and commodities',
          ],
        },
      ]
    ),
    description: 'Personal investment thesis document outlining AGI preparation strategy',
  });
  
  // PNG - Allocation Chart
  docs.push({
    filename: 'Salman_Current_Allocation.png',
    category: 'financial_model',
    content: createPieChartPNG(
      'Current Asset Allocation - Alt Salman',
      ['Tech Equity', 'Crypto', 'SIPP', 'ISA', 'Cash'],
      [2500000, 450000, 180000, 120000, 300000],
      'Salman_Current_Allocation.png'
    ),
    description: 'Visual representation of current asset allocation',
  });
  
  return docs;
}

async function generateChenDocuments(): Promise<GeneratedDocument[]> {
  const docs: GeneratedDocument[] = [];
  
  // PDF - Bereavement Checklist
  docs.push({
    filename: 'Chen_Bereavement_Financial_Checklist.pdf',
    category: 'fact_find',
    content: await createPDF(
      'Financial Matters Following Bereavement - Margaret Chen',
      [
        '## Immediate Actions Completed',
        '',
        '[X] Death certificate obtained',
        '[X] Banks and building societies notified',
        '[X] Pension providers contacted',
        '[X] State pension and benefits updated',
        '',
        '## Pensions Inherited from Peter',
        '',
        'Standard Life SIPP: GBP 520,000',
        '  - Death benefit option: Flexi-access drawdown',
        '  - Tax status: Tax-free (died before 75)',
        '',
        'Peters Employer Pension:',
        '  - Widows pension: GBP 8,500 per annum',
        '  - Guaranteed for life',
        '',
        '## Outstanding Matters',
        '',
        '[ ] Consolidate multiple bank accounts',
        '[ ] Review investment strategy',
        '[ ] Update will and power of attorney',
        '[ ] Consider long-term care planning',
        '',
        '## Support Contacts',
        '',
        'Financial Adviser: Sarah Johnson',
        'Solicitor: Thompson and Partners',
        'Bereavement Support: Cruse 0808 808 1677',
      ],
      'Chen_Bereavement_Financial_Checklist.pdf'
    ),
    description: 'Checklist tracking financial matters following bereavement',
  });
  
  // DOCX - Widow Pension Form
  docs.push({
    filename: 'Chen_Widow_Pension_Confirmation.docx',
    category: 'statement',
    content: await createDOCX(
      'Widow\'s Pension Confirmation',
      [
        {
          heading: 'Pension Details',
          content: [
            'This letter confirms that Margaret Chen is entitled to receive a widow\'s pension following the death of Peter Chen on 15th July 2025.',
          ],
        },
        {
          heading: 'Annual Pension Amount',
          content: [
            'Gross annual pension: £8,500',
            'Payable monthly: £708.33',
            'First payment date: 1st August 2025',
            'This pension is guaranteed for life and will increase annually in line with CPI.',
          ],
        },
        {
          heading: 'Tax Information',
          content: [
            'This pension is subject to income tax and will be taxed through PAYE.',
            'Your tax code will be adjusted to reflect this additional income.',
          ],
        },
        {
          heading: 'Contact Information',
          content: [
            'For any queries regarding your pension, please contact our bereavement team on 0800 123 4567.',
            'Reference number: WP-2025-MC-4521',
          ],
        },
      ],
      'Chen_Widow_Pension_Confirmation.docx'
    ),
    description: 'Official confirmation of widow\'s pension entitlement',
  });
  
  // XLSX - Income Needs Analysis
  docs.push({
    filename: 'Chen_Income_Needs_Analysis.xlsx',
    category: 'financial_model',
    content: createXLSX(
      'Income Analysis',
      ['Category', 'Monthly (£)', 'Annual (£)', 'Notes'],
      [
        ['INCOME', '', '', ''],
        ['State Pension', 958, 11500, 'Guaranteed'],
        ['Widow\'s Pension', 708, 8500, 'Guaranteed, CPI-linked'],
        ['Total Guaranteed', 1666, 20000, ''],
        ['', '', '', ''],
        ['REQUIRED INCOME', '', '', ''],
        ['Target Income', 2667, 32000, 'To maintain lifestyle'],
        ['', '', '', ''],
        ['SHORTFALL', '', '', ''],
        ['Monthly Shortfall', 1001, 12000, 'From investments'],
        ['', '', '', ''],
        ['SUSTAINABLE WITHDRAWAL', '', '', ''],
        ['Portfolio Value', '', 700000, 'Combined pensions + ISA'],
        ['3.5% Withdrawal', 2042, 24500, 'Conservative rate'],
        ['Available Headroom', 1041, 12500, 'Comfortable margin'],
      ],
      'Chen_Income_Needs_Analysis.xlsx'
    ),
    description: 'Analysis of income needs and sustainable withdrawal rates',
  });
  
  // PNG - Cashflow Projection
  docs.push({
    filename: 'Chen_Cashflow_Projection.png',
    category: 'financial_model',
    content: createChartPNG(
      'Projected Portfolio Value (Age 68-95)',
      ['70', '75', '80', '85', '90', '95'],
      [700000, 680000, 620000, 530000, 420000, 290000],
      'Chen_Cashflow_Projection.png'
    ),
    description: 'Cashflow projection showing portfolio sustainability',
  });
  
  return docs;
}

async function generatePatelDocuments(): Promise<GeneratedDocument[]> {
  const docs: GeneratedDocument[] = [];
  
  // PDF - NHS Pension Summary
  docs.push({
    filename: 'Patel_NHS_Pension_Summary.pdf',
    category: 'statement',
    content: await createPDF(
      'NHS Pension Scheme - Annual Benefit Statement',
      [
        '## Raj Patel - NHS Pension Summary 2025/26',
        '',
        'Scheme: 2015 CARE Scheme',
        'Employee Contribution: 12.5%',
        '',
        'Pensionable Earnings: £65,000',
        'Annual Pension Accrual: £1,456',
        'Total Accrued Pension: £4,200 p.a. (at NPA 67)',
        '',
        'Projected Pension at NPA:',
        '  - If contributions continue: £35,000 p.a.',
        '',
        '---',
        '',
        '## Priya Patel - NHS Pension Summary 2025/26',
        '',
        'Scheme: 2015 CARE Scheme',
        'Employee Contribution: 12.5%',
        '',
        'Pensionable Earnings: £55,000',
        'Annual Pension Accrual: £1,232',
        'Total Accrued Pension: £3,100 p.a. (at NPA 67)',
        '',
        'Projected Pension at NPA:',
        '  - If contributions continue: £28,000 p.a.',
        '',
        '## Combined DB Pension Projection: £63,000 p.a.',
      ],
      'Patel_NHS_Pension_Summary.pdf'
    ),
    description: 'Combined NHS pension benefit statements for Raj and Priya',
  });
  
  // XLSX - Family Budget Planner
  docs.push({
    filename: 'Patel_Family_Budget.xlsx',
    category: 'fact_find',
    content: createXLSX(
      'Monthly Budget',
      ['Category', 'Amount (£)', 'Annual (£)', 'Notes'],
      [
        ['INCOME', '', '', ''],
        ['Raj Net Salary', 4100, 49200, 'After pension'],
        ['Priya Net Salary', 3500, 42000, 'After pension'],
        ['Total Income', 7600, 91200, ''],
        ['', '', '', ''],
        ['ESSENTIAL EXPENSES', '', '', ''],
        ['Mortgage', 1400, 16800, '4.5% fixed'],
        ['Childcare', 1200, 14400, 'Reducing 2027'],
        ['Council Tax', 200, 2400, ''],
        ['Utilities', 250, 3000, ''],
        ['Food & Groceries', 600, 7200, ''],
        ['Transport', 400, 4800, 'Two cars'],
        ['Insurance', 150, 1800, 'Home, life, car'],
        ['Total Essential', 4200, 50400, ''],
        ['', '', '', ''],
        ['DISCRETIONARY', '', '', ''],
        ['Entertainment', 300, 3600, ''],
        ['Holidays', 400, 4800, ''],
        ['Clothing', 150, 1800, ''],
        ['Total Discretionary', 850, 10200, ''],
        ['', '', '', ''],
        ['SAVINGS', '', '', ''],
        ['JISA (Anika)', 100, 1200, ''],
        ['Emergency Fund', 200, 2400, ''],
        ['Available for Investment', 2250, 27000, 'Potential additional pension'],
      ],
      'Patel_Family_Budget.xlsx'
    ),
    description: 'Detailed family budget showing income, expenses, and savings capacity',
  });
  
  // DOCX - Mortgage Statement
  docs.push({
    filename: 'Patel_Mortgage_Statement.docx',
    category: 'statement',
    content: await createDOCX(
      'Mortgage Annual Statement 2025',
      [
        {
          heading: 'Property Details',
          content: [
            'Property: 23 Maple Drive, Birmingham, B15 2TT',
            'Borrowers: Raj Patel and Priya Patel',
            'Account Number: 12345678',
          ],
        },
        {
          heading: 'Current Balance',
          content: [
            'Outstanding Balance: £280,000',
            'Original Loan Amount: £320,000',
            'Amount Repaid to Date: £40,000',
          ],
        },
        {
          heading: 'Interest Rate',
          content: [
            'Current Rate: 4.50% fixed',
            'Fixed Period End: March 2027',
            'Monthly Payment: £1,400',
          ],
        },
        {
          heading: 'Remaining Term',
          content: [
            'Term Remaining: 23 years',
            'Estimated Completion: January 2048',
          ],
        },
        {
          heading: 'Overpayment Allowance',
          content: [
            'You may overpay up to 10% of your balance (£28,000) each year without penalty.',
            'Overpayments made this year: £0',
          ],
        },
      ],
      'Patel_Mortgage_Statement.docx'
    ),
    description: 'Annual mortgage statement showing current balance and terms',
  });
  
  // PNG - Compound Growth Chart
  docs.push({
    filename: 'Patel_Compound_Growth.png',
    category: 'financial_model',
    content: createChartPNG(
      'Projected Pension Value to Age 60',
      ['Now', '+5yr', '+10yr', '+15yr', '+20yr', '+25yr'],
      [15000, 45000, 95000, 180000, 320000, 520000],
      'Patel_Compound_Growth.png'
    ),
    description: 'Projected growth of additional pension contributions to age 60',
  });
  
  return docs;
}

async function generateWilliamsDocuments(): Promise<GeneratedDocument[]> {
  const docs: GeneratedDocument[] = [];
  
  // PDF - Tax Planning Summary
  docs.push({
    filename: 'Williams_Tax_Planning_2026.pdf',
    category: 'research',
    content: await createPDF(
      'Tax Planning Strategy - Dr. Robert Williams',
      [
        '## Executive Summary',
        '',
        'Dr. Williams faces significant pension tax challenges due to high income and existing pension wealth.',
        'This document outlines strategies to optimize tax efficiency.',
        '',
        '## Current Tax Position',
        '',
        'Total Income: £198,000',
        '  - NHS Salary: £140,000',
        '  - Private Practice: £40,000',
        '  - BTL Rental: £18,000',
        '',
        'Marginal Tax Rate: 45%',
        'Effective Rate on Pension: 60% (taper + charge recovery)',
        '',
        '## Annual Allowance Status',
        '',
        'Threshold Income: £198,000 (exceeds £200k adj)',
        'Tapered Annual Allowance: £10,000',
        'NHS Pension Input: ~£45,000',
        'Excess: £35,000',
        'Tax Charge (Scheme Pays): £21,000',
        '',
        '## Lifetime Allowance Position',
        '',
        'Protection: Fixed Protection 2016 (£1.25m)',
        'Current Pension Value: ~£1,575,000',
        'Excess: £325,000',
        'Potential LTA Charge: £81,250 (at 25%)',
        '',
        '## Recommended Strategies',
        '',
        '1. Continue NHS Scheme Pays for AA charges',
        '2. Review need for further LTA crystallisation',
        '3. Consider ISA and VCT for tax-efficient growth',
        '4. Maximize spouse exemptions via gift',
        '5. Review BTL mortgage interest relief',
      ],
      'Williams_Tax_Planning_2026.pdf'
    ),
    description: 'Comprehensive tax planning summary for complex high-earner situation',
  });
  
  // XLSX - Annual Allowance Calculation
  docs.push({
    filename: 'Williams_AA_Taper_Calculation.xlsx',
    category: 'financial_model',
    content: createXLSX(
      'AA Calculation',
      ['Component', 'Amount (£)', 'Notes'],
      [
        ['INCOME CALCULATION', '', ''],
        ['NHS Salary', 140000, 'Including CEA'],
        ['Private Practice', 40000, 'Variable'],
        ['BTL Rental (net)', 12000, 'After expenses'],
        ['Total Net Income', 192000, ''],
        ['', '', ''],
        ['THRESHOLD INCOME', '', ''],
        ['Net Income', 192000, ''],
        ['Less: Personal Pension Relief', 0, 'None claimed'],
        ['Threshold Income', 192000, 'Under £200k = full AA'],
        ['', '', ''],
        ['ADJUSTED INCOME', '', ''],
        ['Threshold Income', 192000, ''],
        ['Add: Employer NHS Contribution', 30000, 'Approx 23%'],
        ['Add: Employee NHS Contribution', 15000, 'Approx 12%'],
        ['Adjusted Income', 237000, ''],
        ['', '', ''],
        ['AA TAPER CALCULATION', '', ''],
        ['Standard AA', 60000, '2025/26'],
        ['Excess over £260k', 0, 'N/A - under threshold'],
        ['Reduction', 0, '£1 per £2'],
        ['Tapered AA', 60000, 'No taper applies'],
        ['', '', ''],
        ['Note: Recalculate if income changes', '', ''],
      ],
      'Williams_AA_Taper_Calculation.xlsx'
    ),
    description: 'Detailed annual allowance taper calculation worksheet',
  });
  
  // DOCX - LTA Protection Letter
  docs.push({
    filename: 'Williams_LTA_Protection_Confirmation.docx',
    category: 'statement',
    content: await createDOCX(
      'Lifetime Allowance Protection Confirmation',
      [
        {
          heading: 'Protection Details',
          content: [
            'HMRC Reference: IP16-XXXXX-XXXXX',
            'Protection Type: Fixed Protection 2016',
            'Protected Amount: £1,250,000',
            'Application Date: 5th April 2016',
          ],
        },
        {
          heading: 'Conditions for Maintaining Protection',
          content: [
            '1. No new pension contributions may be made to any arrangement',
            '2. No new pension arrangements may be opened',
            '3. Any breach will result in loss of protection',
            '',
            'Note: NHS Scheme accrual does NOT count as a contribution for FP2016 purposes.',
          ],
        },
        {
          heading: 'Important Considerations',
          content: [
            'Your current pension value exceeds the protected amount.',
            'The excess will be subject to LTA charges on crystallisation.',
            'Consider phased crystallisation to manage the tax impact.',
            '',
            'Charges on excess:',
            '- 25% if taken as income',
            '- 55% if taken as lump sum',
          ],
        },
        {
          heading: 'Next Steps',
          content: [
            'Review crystallisation strategy before age 58',
            'Consider partial UFPLS to utilise protection',
            'Model different retirement income scenarios',
          ],
        },
      ],
      'Williams_LTA_Protection_Confirmation.docx'
    ),
    description: 'Confirmation of Lifetime Allowance Fixed Protection 2016',
  });
  
  // PNG - Retirement Income Sources
  docs.push({
    filename: 'Williams_Retirement_Income_Sources.png',
    category: 'financial_model',
    content: createPieChartPNG(
      'Projected Retirement Income Sources (Age 58)',
      ['NHS Pension', 'SIPP/Personal', 'ISA Drawdown', 'BTL Rental', 'Investment Bond'],
      [65000, 28000, 18000, 18000, 8000],
      'Williams_Retirement_Income_Sources.png'
    ),
    description: 'Visual breakdown of projected retirement income by source',
  });
  
  // Additional XLSX for complex situation
  docs.push({
    filename: 'Williams_Full_Asset_Summary.xlsx',
    category: 'statement',
    content: createXLSX(
      'Complete Assets',
      ['Asset Type', 'Provider', 'Value (£)', 'Liquidity', 'Tax Wrapper'],
      [
        ['NHS Pension (DB)', 'NHS Pensions', 1200000, 'Illiquid', 'Pension'],
        ['SIPP', 'AJ Bell', 280000, 'Illiquid (until 55)', 'Pension'],
        ['Personal Pension', 'Scottish Widows', 95000, 'Illiquid (until 55)', 'Pension'],
        ['ISA Portfolio', 'Charles Stanley', 450000, 'Liquid', 'ISA'],
        ['Investment Bond', 'Prudential', 200000, 'Liquid', 'Offshore Bond'],
        ['GIA', 'Charles Stanley', 180000, 'Liquid', 'None (taxable)'],
        ['Cash', 'Various', 75000, 'Liquid', 'None'],
        ['BTL Property', 'Direct', 380000, 'Illiquid', 'None'],
        ['BTL Mortgage', 'Lender', -120000, 'N/A', 'N/A'],
        ['', '', '', '', ''],
        ['TOTAL NET WORTH', '', 2740000, '', ''],
      ],
      'Williams_Full_Asset_Summary.xlsx'
    ),
    description: 'Complete summary of all assets across different tax wrappers',
  });
  
  return docs;
}

// ==================== Main Execution ====================

async function generateAllDocuments() {
  console.log('Generating sample documents for all clients...\n');
  
  // Create base directory
  await mkdir(SAMPLES_DIR, { recursive: true });
  
  const clients = [
    { name: 'Mitchell', generator: generateMitchellDocuments },
    { name: 'Salman', generator: generateSalmanDocuments },
    { name: 'Chen', generator: generateChenDocuments },
    { name: 'Patel', generator: generatePatelDocuments },
    { name: 'Williams', generator: generateWilliamsDocuments },
  ];
  
  for (const client of clients) {
    console.log(`\nGenerating documents for ${client.name}...`);
    const clientDir = join(SAMPLES_DIR, client.name);
    await mkdir(clientDir, { recursive: true });
    
    const docs = await client.generator();
    
    for (const doc of docs) {
      const filePath = join(clientDir, doc.filename);
      if (typeof doc.content === 'string') {
        await writeFile(filePath, doc.content, 'utf-8');
      } else {
        await writeFile(filePath, doc.content);
      }
      console.log(`  ✓ ${doc.filename} (${doc.category})`);
    }
  }
  
  console.log('\n✅ All sample documents generated successfully!');
  console.log(`📁 Location: ${SAMPLES_DIR}`);
}

// Export for use in seed script
export {
  generateMitchellDocuments,
  generateSalmanDocuments,
  generateChenDocuments,
  generatePatelDocuments,
  generateWilliamsDocuments,
  SAMPLES_DIR,
};

export type { GeneratedDocument };

// Run if executed directly
generateAllDocuments().catch(console.error);

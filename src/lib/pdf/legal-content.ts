/**
 * Legal content for suitability reports
 * Based on FCA COBS 9.4.7, Consumer Duty 2023, and MiFID II requirements
 */

export interface FirmDetails {
  firmName: string;
  fcaNumber: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
}

// Default firm details - should be configured via environment variables or database
export const DEFAULT_FIRM_DETAILS: FirmDetails = {
  firmName: process.env.NEXT_PUBLIC_FIRM_NAME || '[Firm Name]',
  fcaNumber: process.env.NEXT_PUBLIC_FCA_NUMBER || '[FCA Number]',
  address: process.env.NEXT_PUBLIC_FIRM_ADDRESS || '[Firm Address]',
  phone: process.env.NEXT_PUBLIC_FIRM_PHONE || '[Phone Number]',
  email: process.env.NEXT_PUBLIC_FIRM_EMAIL || '[Email Address]',
  website: process.env.NEXT_PUBLIC_FIRM_WEBSITE || '[Website]',
};

export const LEGAL_CONTENT = {
  /**
   * Regulatory status statement - required under FCA rules
   */
  regulatoryStatus: (firm: FirmDetails) =>
    `${firm.firmName} is authorised and regulated by the Financial Conduct Authority (FCA). Our FCA registration number is ${firm.fcaNumber}. You can verify our registration at https://register.fca.org.uk/`,

  /**
   * Complaints procedure - required under FCA DISP rules
   */
  complaintsProcess: (firm: FirmDetails) =>
    `If you wish to make a complaint about our services, please contact us in writing at ${firm.address || firm.email}. We will acknowledge your complaint within 5 business days and aim to provide a final response within 8 weeks.

If you are not satisfied with our response, or if we have not responded within 8 weeks, you may be entitled to refer your complaint to the Financial Ombudsman Service (FOS):

Financial Ombudsman Service
Exchange Tower
London E14 9SR
Phone: 0800 023 4567
Website: www.financial-ombudsman.org.uk

The FOS can award compensation up to £415,000 for complaints about acts or omissions on or after 1 April 2024.`,

  /**
   * FSCS compensation statement - required for investment advice
   */
  fscsCompensation: `Your investments may be protected by the Financial Services Compensation Scheme (FSCS). The FSCS can pay compensation if an authorised financial services firm is unable to pay claims against it.

For investment business, the FSCS covers claims up to £85,000 per eligible person, per firm. This protection relates to the firm providing the advice, not the value of your investments.

Please note that investments are not protected against market losses - only against a firm's failure.

For more information, visit www.fscs.org.uk`,

  /**
   * Document retention notice
   */
  documentRetention: `We will retain a copy of this suitability report and all supporting documentation for a minimum of 10 years in accordance with FCA requirements. This documentation may be required for regulatory purposes or in the event of a future complaint or query about this advice.`,

  /**
   * Basis of advice statement template
   */
  basisOfAdvice: (factFindDate: string) =>
    `This advice is based on the information you provided during our fact-finding process, which was completed on ${factFindDate}. If your circumstances change, or if any of the information provided was incomplete or inaccurate, please notify us immediately as this may affect the suitability of our recommendations.`,

  /**
   * Risk warning for investments
   */
  investmentRiskWarning: `Important Risk Warning: The value of investments and the income from them can go down as well as up, and you may not get back the original amount invested. Past performance is not a reliable indicator of future performance. Tax treatment depends on individual circumstances and may be subject to change.`,

  /**
   * Pension transfer warning (if applicable)
   */
  pensionTransferWarning: `Warning - Pension Transfer: Transferring pension benefits may not be in your best interest. You may lose valuable guarantees, such as a guaranteed annuity rate or defined benefit promises. Please ensure you fully understand the implications before proceeding.`,

  /**
   * Cancellation rights notice
   */
  cancellationRights: `Cancellation Rights: For most investment products, you have a right to cancel within 30 days of receiving the contract documents (14 days for some products). If you cancel within this period, you will receive a full refund of any charges paid, less any fall in the value of the investment. Please refer to the product documentation for specific cancellation terms.`,

  /**
   * Fee disclosure statement template
   */
  feeDisclosure: (adviserFee: string) =>
    `Our charges for this advice are ${adviserFee}. This has been disclosed to you separately in our Terms of Business. Additional charges will apply from the product provider and/or platform, as detailed in the Costs and Charges section of this report.`,

  /**
   * Data protection notice (GDPR compliant)
   */
  dataProtection: (firm: FirmDetails) =>
    `Data Protection: We process your personal data in accordance with the UK General Data Protection Regulation (UK GDPR) and Data Protection Act 2018. Your data is used to provide financial advice and meet our regulatory obligations. For full details of how we handle your data, please refer to our Privacy Policy, available on request or at ${firm.website}.`,
};

/**
 * Important Information section combining all legal requirements
 */
export function generateImportantInformationSection(
  firm: FirmDetails,
  options?: {
    factFindDate?: string;
    adviserFee?: string;
    includePensionWarning?: boolean;
  }
): string {
  const sections = [
    '## Regulatory Status',
    LEGAL_CONTENT.regulatoryStatus(firm),
    '',
    '## Complaints Procedure',
    LEGAL_CONTENT.complaintsProcess(firm),
    '',
    '## Financial Services Compensation Scheme',
    LEGAL_CONTENT.fscsCompensation,
    '',
    '## Important Risk Warning',
    LEGAL_CONTENT.investmentRiskWarning,
    '',
  ];

  if (options?.includePensionWarning) {
    sections.push('## Pension Transfer Warning');
    sections.push(LEGAL_CONTENT.pensionTransferWarning);
    sections.push('');
  }

  sections.push('## Cancellation Rights');
  sections.push(LEGAL_CONTENT.cancellationRights);
  sections.push('');

  if (options?.adviserFee) {
    sections.push('## Our Charges');
    sections.push(LEGAL_CONTENT.feeDisclosure(options.adviserFee));
    sections.push('');
  }

  sections.push('## Basis of Advice');
  sections.push(
    LEGAL_CONTENT.basisOfAdvice(options?.factFindDate || new Date().toLocaleDateString('en-GB'))
  );
  sections.push('');

  sections.push('## Document Retention');
  sections.push(LEGAL_CONTENT.documentRetention);
  sections.push('');

  sections.push('## Data Protection');
  sections.push(LEGAL_CONTENT.dataProtection(firm));

  return sections.join('\n');
}

/**
 * Signature section for the end of the report
 */
export interface SignatureSection {
  clientName: string;
  adviserName: string;
  adviserQualifications?: string;
  date: string;
  qualityCheckedBy?: string;
}

export function generateSignatureSection(sig: SignatureSection): string {
  const sections = [
    '---',
    '',
    '## Acknowledgement',
    '',
    'I/We confirm that:',
    '- I/We have received and read this suitability report',
    '- I/We understand the recommendations made and the associated risks',
    '- The information provided during the advice process was complete and accurate to the best of my/our knowledge',
    '',
    '**Client Signature(s):**',
    '',
    `Name: ${sig.clientName}`,
    '',
    'Signature: _______________________________     Date: _______________',
    '',
    '---',
    '',
    '**Adviser Declaration:**',
    '',
    'I confirm that I have assessed the client\'s demands and needs and that this recommendation is suitable based on the information provided.',
    '',
    `Prepared by: ${sig.adviserName}${sig.adviserQualifications ? ` (${sig.adviserQualifications})` : ''}`,
    '',
    `Date: ${sig.date}`,
    '',
    'Signature: _______________________________',
    '',
  ];

  if (sig.qualityCheckedBy) {
    sections.push('**Quality Assurance:**');
    sections.push('');
    sections.push(`Reviewed by: ${sig.qualityCheckedBy}`);
    sections.push('');
    sections.push('Signature: _______________________________     Date: _______________');
    sections.push('');
  }

  return sections.join('\n');
}

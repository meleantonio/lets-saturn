import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import { ReportContent, ReportSection } from '@/types';
import {
  FirmDetails,
  DEFAULT_FIRM_DETAILS,
  LEGAL_CONTENT,
} from './legal-content';

// Register fonts (using system fonts as fallback)
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'Helvetica' },
    { src: 'Helvetica-Bold', fontWeight: 'bold' },
    { src: 'Helvetica-Oblique', fontStyle: 'italic' },
  ],
});

// PDF Styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    lineHeight: 1.5,
  },
  header: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#1e40af',
    borderBottomStyle: 'solid',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#4b5563',
    marginBottom: 4,
  },
  headerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  headerMetaItem: {
    fontSize: 9,
    color: '#6b7280',
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    borderBottomStyle: 'solid',
  },
  sectionContent: {
    fontSize: 10,
    color: '#374151',
    textAlign: 'justify',
  },
  paragraph: {
    marginBottom: 8,
  },
  bulletList: {
    marginLeft: 15,
    marginBottom: 8,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  bullet: {
    width: 15,
    color: '#6b7280',
  },
  bulletText: {
    flex: 1,
  },
  legalSection: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    borderTopStyle: 'solid',
  },
  legalTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  legalSubtitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4b5563',
    marginTop: 10,
    marginBottom: 5,
  },
  legalText: {
    fontSize: 9,
    color: '#6b7280',
    textAlign: 'justify',
    marginBottom: 8,
  },
  warningBox: {
    backgroundColor: '#fef3c7',
    padding: 10,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#f59e0b',
    borderStyle: 'solid',
  },
  warningText: {
    fontSize: 9,
    color: '#92400e',
  },
  signatureSection: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 2,
    borderTopColor: '#1e40af',
    borderTopStyle: 'solid',
  },
  signatureTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  signatureBlock: {
    marginBottom: 20,
  },
  signatureLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4b5563',
    marginBottom: 5,
  },
  signatureLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#9ca3af',
    borderBottomStyle: 'solid',
    height: 25,
    marginBottom: 5,
  },
  signatureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  signatureColumn: {
    width: '48%',
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    borderTopStyle: 'solid',
  },
  footerText: {
    fontSize: 8,
    color: '#9ca3af',
  },
  pageNumber: {
    fontSize: 8,
    color: '#9ca3af',
  },
  table: {
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderStyle: 'solid',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    borderBottomStyle: 'solid',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    borderBottomStyle: 'solid',
  },
  tableCell: {
    flex: 1,
    padding: 6,
    fontSize: 9,
  },
  tableHeaderCell: {
    flex: 1,
    padding: 6,
    fontSize: 9,
    fontWeight: 'bold',
  },
});

// Helper to parse markdown-like content to PDF elements
function parseContent(content: string): React.ReactNode[] {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let currentParagraph: string[] = [];
  let inList = false;
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      const text = currentParagraph.join(' ').trim();
      if (text) {
        elements.push(
          <Text key={`p-${elements.length}`} style={styles.paragraph}>
            {text}
          </Text>
        );
      }
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <View key={`list-${elements.length}`} style={styles.bulletList}>
          {listItems.map((item, i) => (
            <View key={i} style={styles.bulletItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>
      );
      listItems = [];
      inList = false;
    }
  };

  lines.forEach((line) => {
    const trimmedLine = line.trim();

    // Skip empty lines
    if (!trimmedLine) {
      flushParagraph();
      flushList();
      return;
    }

    // Handle headers (convert to bold text)
    if (trimmedLine.startsWith('##')) {
      flushParagraph();
      flushList();
      const headerText = trimmedLine.replace(/^#+\s*/, '');
      elements.push(
        <Text key={`h-${elements.length}`} style={[styles.paragraph, { fontWeight: 'bold' }]}>
          {headerText}
        </Text>
      );
      return;
    }

    // Handle bullet points
    if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
      flushParagraph();
      inList = true;
      const itemText = trimmedLine.replace(/^[-*]\s*/, '').replace(/\*\*/g, '');
      listItems.push(itemText);
      return;
    }

    // Handle numbered lists
    if (/^\d+\./.test(trimmedLine)) {
      flushParagraph();
      inList = true;
      const itemText = trimmedLine.replace(/^\d+\.\s*/, '').replace(/\*\*/g, '');
      listItems.push(itemText);
      return;
    }

    // Regular paragraph text - strip markdown formatting
    flushList();
    const cleanText = trimmedLine
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markers
      .replace(/\*(.*?)\*/g, '$1') // Remove italic markers
      .replace(/\[(.*?)\]\(.*?\)/g, '$1'); // Convert links to just text
    currentParagraph.push(cleanText);
  });

  flushParagraph();
  flushList();

  return elements;
}

// Section component
function ReportSectionView({ section }: { section: ReportSection }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.sectionContent}>{parseContent(section.content)}</View>
    </View>
  );
}

// Legal section component
function LegalSectionView({ firm }: { firm: FirmDetails }) {
  return (
    <View style={styles.legalSection}>
      <Text style={styles.legalTitle}>Important Information</Text>

      <Text style={styles.legalSubtitle}>Regulatory Status</Text>
      <Text style={styles.legalText}>{LEGAL_CONTENT.regulatoryStatus(firm)}</Text>

      <Text style={styles.legalSubtitle}>Financial Services Compensation Scheme</Text>
      <Text style={styles.legalText}>{LEGAL_CONTENT.fscsCompensation}</Text>

      <View style={styles.warningBox}>
        <Text style={styles.warningText}>{LEGAL_CONTENT.investmentRiskWarning}</Text>
      </View>

      <Text style={styles.legalSubtitle}>Complaints Procedure</Text>
      <Text style={styles.legalText}>{LEGAL_CONTENT.complaintsProcess(firm)}</Text>

      <Text style={styles.legalSubtitle}>Cancellation Rights</Text>
      <Text style={styles.legalText}>{LEGAL_CONTENT.cancellationRights}</Text>

      <Text style={styles.legalSubtitle}>Document Retention</Text>
      <Text style={styles.legalText}>{LEGAL_CONTENT.documentRetention}</Text>

      <Text style={styles.legalSubtitle}>Data Protection</Text>
      <Text style={styles.legalText}>{LEGAL_CONTENT.dataProtection(firm)}</Text>
    </View>
  );
}

// Signature section component
function SignatureSectionView({
  clientName,
  adviserName,
  adviserQualifications,
  date,
}: {
  clientName: string;
  adviserName: string;
  adviserQualifications?: string;
  date: string;
}) {
  return (
    <View style={styles.signatureSection}>
      <Text style={styles.signatureTitle}>Acknowledgement & Signatures</Text>

      <Text style={[styles.legalText, { marginBottom: 15 }]}>
        I/We confirm that I/we have received and read this suitability report, understand the
        recommendations made and the associated risks, and that the information provided during the
        advice process was complete and accurate to the best of my/our knowledge.
      </Text>

      <View style={styles.signatureBlock}>
        <Text style={styles.signatureLabel}>Client: {clientName}</Text>
        <View style={styles.signatureRow}>
          <View style={styles.signatureColumn}>
            <Text style={styles.legalText}>Signature:</Text>
            <View style={styles.signatureLine} />
          </View>
          <View style={styles.signatureColumn}>
            <Text style={styles.legalText}>Date:</Text>
            <View style={styles.signatureLine} />
          </View>
        </View>
      </View>

      <View style={styles.signatureBlock}>
        <Text style={styles.signatureLabel}>
          Adviser: {adviserName}
          {adviserQualifications ? ` (${adviserQualifications})` : ''}
        </Text>
        <View style={styles.signatureRow}>
          <View style={styles.signatureColumn}>
            <Text style={styles.legalText}>Signature:</Text>
            <View style={styles.signatureLine} />
          </View>
          <View style={styles.signatureColumn}>
            <Text style={styles.legalText}>Date: {date}</Text>
            <View style={styles.signatureLine} />
          </View>
        </View>
      </View>
    </View>
  );
}

// Props interface
export interface ReportPDFProps {
  title: string;
  clientName: string;
  adviserName?: string;
  adviserQualifications?: string;
  reportDate: string;
  content: ReportContent;
  firm?: FirmDetails;
}

// Main PDF Document component
export function ReportPDF({
  title,
  clientName,
  adviserName = 'Financial Adviser',
  adviserQualifications,
  reportDate,
  content,
  firm = DEFAULT_FIRM_DETAILS,
}: ReportPDFProps) {
  // Collect all sections in order
  const sections: ReportSection[] = [
    content.executiveSummary,
    content.clientObjectives,
    content.relevantCircumstances,
    content.riskProfile,
    content.recommendation,
    content.costsAndCharges,
    content.risksAndDisadvantages,
    content.nextSteps,
  ].filter(Boolean);

  return (
    <Document title={title} author={firm.firmName} subject="Suitability Report">
      {/* Main Content Pages */}
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSubtitle}>Suitability Report</Text>
          <View style={styles.headerMeta}>
            <View>
              <Text style={styles.headerMetaItem}>Prepared for: {clientName}</Text>
              <Text style={styles.headerMetaItem}>Date: {reportDate}</Text>
            </View>
            <View>
              <Text style={styles.headerMetaItem}>{firm.firmName}</Text>
              <Text style={styles.headerMetaItem}>FCA Reg: {firm.fcaNumber}</Text>
            </View>
          </View>
        </View>

        {/* Report Sections */}
        {sections.map((section, index) => (
          <ReportSectionView key={section.id || index} section={section} />
        ))}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            {firm.firmName} | Authorised and regulated by the FCA ({firm.fcaNumber})
          </Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>

      {/* Legal Information Page */}
      <Page size="A4" style={styles.page}>
        <LegalSectionView firm={firm} />

        {/* Signature Section */}
        <SignatureSectionView
          clientName={clientName}
          adviserName={adviserName}
          adviserQualifications={adviserQualifications}
          date={reportDate}
        />

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            {firm.firmName} | Authorised and regulated by the FCA ({firm.fcaNumber})
          </Text>
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}

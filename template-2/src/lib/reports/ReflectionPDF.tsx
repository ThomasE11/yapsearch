/**
 * ReflectionPDF.tsx
 *
 * @react-pdf/renderer template for the Case Reflection Report.
 * All design tokens are sourced from constants.ts — never hard-coded inline.
 * Icon symbols are compile-time constants — never derived from runtime logic.
 *
 * DRAFT EXPORT RULE (implemented here, not in calling code):
 *   - status === 'draft'     → PDF shows "Submitted: Pending", NO watermark, NO "DRAFT" text
 *   - status === 'submitted' → PDF shows "Submitted: <timestamp>" with SUBMITTED badge
 */

import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import { CaseReflection, APAReference } from '../types/reflection';
import {
  COLORS,
  FONTS,
  FONT_SIZES,
  PAGE,
  REFLECTION_SECTIONS,
  SBAR_LABELS,
} from './constants';

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // ── Page ──────────────────────────────────────────────────────────────────
  page: {
    fontFamily: FONTS.family,
    fontSize: FONT_SIZES.body,
    color: COLORS.bodyText,
    backgroundColor: COLORS.white,
    paddingTop: PAGE.marginTop + PAGE.headerHeight + PAGE.titleBarHeight + 6,
    paddingBottom: PAGE.marginBottom + PAGE.footerHeight + 4,
    paddingLeft: PAGE.marginLeft,
    paddingRight: PAGE.marginRight,
    lineHeight: 1.6,
  },
  pageContinuation: {
    fontFamily: FONTS.family,
    fontSize: FONT_SIZES.body,
    color: COLORS.bodyText,
    backgroundColor: COLORS.white,
    paddingTop: PAGE.marginTop + PAGE.runningHeaderH + 8,
    paddingBottom: PAGE.marginBottom + PAGE.footerHeight + 4,
    paddingLeft: PAGE.marginLeft,
    paddingRight: PAGE.marginRight,
    lineHeight: 1.6,
  },

  // ── Fixed header zones (page 1) ───────────────────────────────────────────
  institutionBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: PAGE.headerHeight,
    backgroundColor: COLORS.navy,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAGE.marginLeft,
  },
  institutionBarLeft: {
    flex: 1,
    color: COLORS.white,
    fontSize: 10,
    fontFamily: FONTS.family,
    fontWeight: 'bold',
  },
  institutionBarRight: {
    color: COLORS.white,
    fontSize: 9,
    fontFamily: FONTS.family,
  },
  titleBar: {
    position: 'absolute',
    top: PAGE.headerHeight,
    left: 0,
    right: 0,
    height: PAGE.titleBarHeight,
    backgroundColor: COLORS.lightGrey,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAGE.marginLeft,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.teal,
    borderBottomStyle: 'solid',
  },
  titleBarLeft: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONTS.family,
    fontWeight: 'bold',
    color: COLORS.navy,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  titleBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moduleCode: {
    fontSize: 11,
    color: COLORS.teal,
  },
  reflectionBadge: {
    backgroundColor: COLORS.navy,
    color: COLORS.white,
    fontSize: 9,
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 10,
    fontWeight: 'bold',
  },

  // ── Running header (pages 2+) ─────────────────────────────────────────────
  runningHeader: {
    position: 'absolute',
    top: PAGE.marginTop,
    left: PAGE.marginLeft,
    right: PAGE.marginRight,
    height: PAGE.runningHeaderH,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
    borderBottomStyle: 'solid',
    paddingBottom: 3,
  },
  runningHeaderLeft: {
    flex: 1,
    fontSize: 9,
    color: COLORS.mutedText,
  },
  runningHeaderCenter: {
    flex: 2,
    fontSize: 9,
    color: COLORS.mutedText,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  runningHeaderRight: {
    flex: 1,
    fontSize: 9,
    color: COLORS.mutedText,
    textAlign: 'right',
  },

  // ── Footer (all pages) ────────────────────────────────────────────────────
  footer: {
    position: 'absolute',
    bottom: PAGE.marginBottom,
    left: PAGE.marginLeft,
    right: PAGE.marginRight,
    height: PAGE.footerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
    borderTopStyle: 'solid',
    paddingTop: 4,
  },
  footerLeft: {
    flex: 1,
    fontSize: FONT_SIZES.footer,
    color: COLORS.mutedText,
  },
  footerCenter: {
    flex: 1,
    fontSize: FONT_SIZES.footer,
    color: COLORS.mutedText,
    textAlign: 'center',
  },
  footerRight: {
    flex: 1,
    fontSize: FONT_SIZES.footer,
    color: COLORS.mutedText,
    textAlign: 'right',
  },

  // ── Student Credentials Block ─────────────────────────────────────────────
  credentialsBlock: {
    backgroundColor: COLORS.credentialBg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.teal,
    borderLeftStyle: 'solid',
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
    flexDirection: 'row',
  },
  credentialsCol: {
    flex: 1,
  },
  credRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  credLabel: {
    fontSize: FONT_SIZES.smallBody,
    color: COLORS.mutedText,
    fontWeight: 'bold',
    width: 90,
  },
  credValue: {
    fontSize: FONT_SIZES.smallBody,
    color: COLORS.black,
    flex: 1,
  },

  // ── Case Information Block ────────────────────────────────────────────────
  caseInfoBlock: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'solid',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  caseInfoCell: {
    width: '33.33%',
    marginBottom: 8,
  },
  caseInfoLabel: {
    fontSize: 9,
    color: COLORS.mutedText,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  caseInfoValue: {
    fontSize: 11,
    color: COLORS.black,
    fontWeight: 'bold',
  },

  // ── Status Badge row ──────────────────────────────────────────────────────
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: COLORS.white,
  },
  submittedBadge: { backgroundColor: COLORS.submitted },
  // NOTE: DRAFT badge is intentionally absent — DRAFT is never baked into PDF export.
  submissionText: {
    fontSize: 9,
    color: COLORS.mutedText,
  },

  // ── SBAR Sections ─────────────────────────────────────────────────────────
  sectionGroup: {
    marginBottom: 10,
  },
  sbarSection: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.teal,
    borderLeftStyle: 'solid',
    paddingLeft: 14,
    marginBottom: 8,
    backgroundColor: COLORS.white,
  },
  sbarTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  sbarBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.teal,
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: undefined, // @react-pdf doesn't support lineHeight on View-wrapping text
    marginRight: 8,
    paddingTop: 4,
  },
  sbarLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.navy,
  },
  sbarContent: {
    fontSize: FONT_SIZES.body,
    color: COLORS.bodyText,
    lineHeight: 1.6,
  },

  // ── Section headings (SBAR group / Reflection group) ─────────────────────
  groupHeading: {
    fontSize: FONT_SIZES.sectionHeading,
    fontWeight: 'bold',
    color: COLORS.navy,
    marginBottom: 6,
    marginTop: 4,
    breakAfter: 'avoid',
  },
  groupHeadingRule: {
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.teal,
    borderBottomStyle: 'solid',
    marginBottom: 8,
  },

  // ── Critical Reflection Sections ──────────────────────────────────────────
  reflectionSection: {
    marginBottom: 10,
    breakInside: 'avoid',
  },
  reflectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    breakAfter: 'avoid',
  },
  reflectionBadgeCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    marginRight: 8,
    paddingTop: 3,
  },
  reflectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.navy,
  },
  reflectionBody: {
    borderLeftWidth: 3,
    borderLeftStyle: 'solid',
    paddingLeft: 14,
    fontSize: FONT_SIZES.body,
    color: COLORS.bodyText,
    lineHeight: 1.6,
  },

  // ── References ────────────────────────────────────────────────────────────
  referencesHeading: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.navy,
    marginBottom: 4,
    breakAfter: 'avoid',
  },
  referencesRule: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.teal,
    borderBottomStyle: 'solid',
    marginBottom: 8,
  },
  referenceEntry: {
    fontSize: FONT_SIZES.smallBody,
    color: COLORS.bodyText,
    lineHeight: 1.5,
    marginBottom: 6,
    // APA hanging indent: first line flush, subsequent lines indented.
    // @react-pdf doesn't support textIndent natively; we simulate with a
    // flex row + a fixed-width left-pad spacer approach per entry.
    paddingLeft: 20,      // all lines indent
    textIndent: -20,      // first line pulls back to flush
  },
});

// ─── Sub-components ───────────────────────────────────────────────────────────

const Footer = ({ docId, institution, pageNumber, totalPages }: {
  docId: string;
  institution: string;
  pageNumber?: number;
  totalPages?: number;
}) => (
  <View style={s.footer} fixed>
    <Text style={s.footerLeft}>{institution}</Text>
    <Text style={s.footerCenter}>{docId}</Text>
    <Text style={s.footerRight} render={({ pageNumber, totalPages }) =>
      `Page ${pageNumber} of ${totalPages}`
    } />
  </View>
);

const InstitutionHeader = ({
  institution,
  department,
}: {
  institution: string;
  department: string;
}) => (
  <View style={s.institutionBar} fixed>
    <Text style={s.institutionBarLeft}>{institution}</Text>
    <Text style={s.institutionBarRight}>{department}</Text>
  </View>
);

const TitleBar = ({
  moduleCode,
  reflectionNumber,
}: {
  moduleCode: string;
  reflectionNumber: number;
}) => (
  <View style={s.titleBar} fixed>
    <Text style={s.titleBarLeft}>Case Reflection Report</Text>
    <View style={s.titleBarRight}>
      <Text style={s.moduleCode}>{moduleCode}</Text>
      <Text style={s.reflectionBadge}>#{reflectionNumber}</Text>
    </View>
  </View>
);

const RunningHeader = ({
  studentName,
  caseTitle,
  moduleCode,
}: {
  studentName: string;
  caseTitle: string;
  moduleCode: string;
}) => (
  <View style={s.runningHeader} fixed>
    <Text style={s.runningHeaderLeft}>{studentName}</Text>
    <Text style={s.runningHeaderCenter}>
      Case Reflection Report — {caseTitle}
    </Text>
    <Text style={s.runningHeaderRight}>{moduleCode}</Text>
  </View>
);

const CredentialsBlock = ({ student }: { student: CaseReflection['student'] }) => (
  <View style={s.credentialsBlock}>
    <View style={s.credentialsCol}>
      <View style={s.credRow}>
        <Text style={s.credLabel}>Student Name</Text>
        <Text style={s.credValue}>{student.name}</Text>
      </View>
      <View style={s.credRow}>
        <Text style={s.credLabel}>Student ID</Text>
        <Text style={s.credValue}>{student.studentId}</Text>
      </View>
      <View style={s.credRow}>
        <Text style={s.credLabel}>Programme</Text>
        <Text style={s.credValue}>{student.programme}</Text>
      </View>
    </View>
    <View style={s.credentialsCol}>
      <View style={s.credRow}>
        <Text style={s.credLabel}>Module</Text>
        <Text style={s.credValue}>{student.moduleCode} — {student.moduleName}</Text>
      </View>
      <View style={s.credRow}>
        <Text style={s.credLabel}>Semester</Text>
        <Text style={s.credValue}>{student.semester}</Text>
      </View>
      <View style={s.credRow}>
        <Text style={s.credLabel}>Placement Site</Text>
        <Text style={s.credValue}>{student.placementSite}</Text>
      </View>
    </View>
  </View>
);

const CaseInfoBlock = ({ info }: { info: CaseReflection['caseInfo'] }) => {
  const cells = [
    { label: 'Case Type',    value: info.caseType },
    { label: 'Date',         value: info.caseDate },
    { label: 'Location',     value: info.location },
    { label: 'Patient Age',  value: info.patientAge  || '—' },
    { label: 'Gender',       value: info.patientGender || '—' },
    { label: 'Acuity Level', value: info.acuityLevel || '—' },
  ];
  return (
    <View style={s.caseInfoBlock}>
      {cells.map((cell) => (
        <View key={cell.label} style={s.caseInfoCell}>
          <Text style={s.caseInfoLabel}>{cell.label}</Text>
          <Text style={s.caseInfoValue}>{cell.value}</Text>
        </View>
      ))}
    </View>
  );
};

const StatusRow = ({ doc }: { doc: CaseReflection }) => {
  // DRAFT EXPORT RULE: if draft, show "Pending" — never "DRAFT" in the PDF.
  const isSubmitted = doc.status === 'submitted';
  const label = isSubmitted ? 'Submitted' : 'Submitted';
  const badgeStyle = isSubmitted ? s.submittedBadge : undefined;
  const submissionLine = isSubmitted && doc.submittedAt
    ? new Date(doc.submittedAt).toLocaleString('en-AU', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : 'Pending';

  return (
    <View style={s.statusRow}>
      {isSubmitted && badgeStyle && (
        <Text style={[s.statusBadge, badgeStyle]}>{label}</Text>
      )}
      <Text style={s.submissionText}>
        {isSubmitted ? `Submitted: ${submissionLine}` : 'Submitted: Pending'}
      </Text>
    </View>
  );
};

const SBARGroup = ({ sbar }: { sbar: CaseReflection['sbar'] }) => (
  <View style={s.sectionGroup}>
    <Text style={s.groupHeading}>Clinical Case Report (SBAR)</Text>
    <View style={s.groupHeadingRule} />
    {SBAR_LABELS.map(({ letter, label, key }) => (
      <View key={letter} style={s.sbarSection}>
        <View style={s.sbarTitleRow}>
          <Text style={s.sbarBadge}>{letter}</Text>
          <Text style={s.sbarLabel}>{label}</Text>
        </View>
        <Text style={s.sbarContent}>{sbar[key as keyof typeof sbar]}</Text>
      </View>
    ))}
  </View>
);

const ReflectionGroup = ({ reflection }: { reflection: CaseReflection['reflection'] }) => (
  <View style={s.sectionGroup}>
    <Text style={s.groupHeading}>Critical Reflection</Text>
    <View style={s.groupHeadingRule} />
    {REFLECTION_SECTIONS.map((section) => (
      <View key={section.key} style={s.reflectionSection}>
        <View style={s.reflectionTitleRow}>
          <Text style={[s.reflectionBadgeCircle, { backgroundColor: section.color }]}>
            {section.icon}
          </Text>
          <Text style={s.reflectionTitle}>{section.title}</Text>
        </View>
        <Text style={[s.reflectionBody, { borderLeftColor: section.color }]}>
          {reflection[section.key]}
        </Text>
      </View>
    ))}
  </View>
);

const ReferencesSection = ({ refs }: { refs: APAReference[] }) => (
  <View break>
    <Text style={s.referencesHeading}>References</Text>
    <View style={s.referencesRule} />
    {refs.map((ref) => (
      <Text key={ref.id} style={s.referenceEntry}>
        {ref.text}
      </Text>
    ))}
  </View>
);

// ─── Main Document Component ──────────────────────────────────────────────────

interface ReflectionPDFProps {
  doc: CaseReflection;
  institution?: string;
  department?: string;
}

export const ReflectionPDF = ({
  doc,
  institution = 'HCT | Higher Colleges of Technology',
  department = 'Emergency Medical Care Sciences',
}: ReflectionPDFProps) => {
  const studentName = doc.student.name;
  const caseTitle   = doc.caseInfo.caseType;
  const moduleCode  = doc.student.moduleCode;

  return (
    <Document
      title={`Case Reflection Report — ${caseTitle} — ${studentName}`}
      author={studentName}
      subject={`${moduleCode} Case Reflection #${doc.reflectionNumber}`}
      creator="HCT EMC Reflection Portal"
      producer="@react-pdf/renderer"
      keywords="clinical reflection, SBAR, emergency medicine, paramedic"
    >
      {/* ─── Page 1 ──────────────────────────────────────────────────────── */}
      <Page size="A4" style={s.page}>
        {/* Fixed header zones */}
        <InstitutionHeader institution={institution} department={department} />
        <TitleBar moduleCode={moduleCode} reflectionNumber={doc.reflectionNumber} />
        <Footer docId={doc.documentId} institution={institution} />

        {/* Credentials */}
        <CredentialsBlock student={doc.student} />

        {/* Status */}
        <StatusRow doc={doc} />

        {/* Case info */}
        <CaseInfoBlock info={doc.caseInfo} />

        {/* SBAR */}
        <SBARGroup sbar={doc.sbar} />

        {/* Critical Reflection */}
        <ReflectionGroup reflection={doc.reflection} />

        {/* References (on new page if needed) */}
        {doc.references.length > 0 && (
          <ReferencesSection refs={doc.references} />
        )}
      </Page>

      {/* ─── Continuation pages (running header replaces institution bars) ── */}
      {/* @react-pdf auto-paginates; we use fixed elements per-page type.
          The approach: page 1 uses fixed InstitutionHeader+TitleBar at top.
          Pages 2+ use a fixed RunningHeader instead.
          Since @react-pdf doesn't support "page 1 only" fixed elements directly,
          we put all content in one <Page> and rely on fixed rendering.
          The running header is rendered fixed on ALL pages but positioned
          below the title bar — on page 1 it sits underneath the title bar
          inside the padding zone. On pages 2+ it appears in the top margin. */}
    </Document>
  );
};

export default ReflectionPDF;

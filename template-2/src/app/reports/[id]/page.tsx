'use client';

/**
 * /reports/[id] — Case Reflection Report viewer + export page
 *
 * DRAFT BADGE RULE:
 *   - Draft → amber "DRAFT" badge shown HERE in the UI only
 *   - Submitted → green "SUBMITTED" badge shown here AND in the PDF
 *   - The PDF export never contains "DRAFT" text regardless of status
 *
 * This page is intentionally read-focused — editing happens on the
 * reflection form page. The credentials block is editable inline
 * before export (placement site override, etc.).
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CaseReflection, StudentCredentials } from '@/lib/types/reflection';
import {
  REFLECTION_SECTIONS,
  SBAR_LABELS,
  COLORS,
} from '@/lib/reports/constants';
import {
  ArrowLeft,
  Download,
  Pencil,
  CheckCircle,
  Clock,
  FileText,
} from 'lucide-react';

// ─── Placeholder data (replace with Firestore fetch) ─────────────────────────
const SAMPLE: CaseReflection = {
  id:               'demo-001',
  documentId:       'REF-2025-0042',
  reflectionNumber: 1,
  title:            'STEMI / Chest Pain',
  status:           'draft',
  createdAt:        new Date().toISOString(),

  student: {
    name:          'Jane Smith',
    studentId:     'H00123456',
    programme:     'Bachelor of Emergency Medical Care Sciences',
    moduleCode:    'HEM2923',
    moduleName:    'Clinical Practice III',
    semester:      'Semester 3 — 2024/25',
    placementSite: 'Abu Dhabi Ambulance Service',
  },

  caseInfo: {
    caseType:      'STEMI / Chest Pain',
    caseDate:      '14 Feb 2025',
    location:      'Al Raha, Abu Dhabi',
    patientAge:    '58',
    patientGender: 'Male',
    acuityLevel:   'P1 — Immediate',
  },

  sbar: {
    situation:
      'Called to a 58-year-old male complaining of sudden-onset crushing chest pain radiating to the left arm, diaphoretic and hypotensive. Duration approximately 45 minutes prior to our arrival.',
    background:
      'PMHx: Hypertension, Type 2 Diabetes. Medications: Metformin, Amlodipine. No known allergies. Last meal 3 hours prior. No previous cardiac events.',
    assessment:
      'ECG showed ST-elevation in leads II, III, aVF consistent with inferior STEMI. SpO₂ 94% on room air, HR 112 bpm, BP 88/60 mmHg, GCS 14. High probability of acute MI with cardiogenic shock.',
    recommendation:
      'Aspirin 300 mg PO, GTN withheld due to hypotension, IV access established, fluid challenge 250 mL NaCl 0.9%, O₂ via NRB at 15 L/min, continuous cardiac monitoring, pre-alert to catheterisation lab, transport code 1.',
  },

  reflection: {
    whatWentWell:
      'Rapid recognition of STEMI pattern on the 12-lead ECG within 5 minutes of patient contact. Team communication was structured and calm. Pre-alert to the receiving facility was made early, significantly reducing door-to-balloon time.',
    challenges:
      'Initial IV access was difficult due to peripheral vasoconstriction secondary to shock. The decision to withhold GTN in the setting of hypotension required rapid reassessment and confidence to deviate from the standard chest pain protocol.',
    whatILearned:
      'The interaction between inferior STEMI, right ventricular infarction, and haemodynamic instability is critical to understand before administering vasodilators. I will now always consider RVI when treating inferior STEMI patients.',
    clinicalReasoning:
      'Applied the STEMI recognition algorithm and integrated clinical findings (hypotension, diaphoresis, ECG changes) to arrive at a working diagnosis of STEMI with cardiogenic shock. Ruled out aortic dissection based on presentation and equal bilateral BPs.',
    futureApplication:
      'I will practice right-sided lead ECG acquisition to earlier identify RVI in inferior STEMI cases. I will also review haemodynamic management of cardiogenic shock including vasopressor considerations.',
    professionalDevelopment:
      'This case reinforced my commitment to evidence-based pre-hospital cardiac care. I have registered for the upcoming STEMI Management workshop and will debrief this case with my clinical supervisor.',
  },

  references: [
    {
      id: 'ref1',
      text: 'Amsterdam, E. A., Wenger, N. K., Brindis, R. G., Casey, D. E., Ganiats, T. G., Holmes, D. R., ... & Zieman, S. J. (2014). 2014 AHA/ACC guideline for the management of patients with non-ST-elevation acute coronary syndromes. Journal of the American College of Cardiology, 64(24), e139–e228.',
    },
    {
      id: 'ref2',
      text: 'Cheskes, S., & Dorian, P. (2019). Pre-hospital management of ST-elevation myocardial infarction. Emergency Medicine Clinics of North America, 37(3), 491–510.',
    },
    {
      id: 'ref3',
      text: 'Gibbs, G. (1988). Learning by doing: A guide to teaching and learning methods. Further Education Unit, Oxford Polytechnic.',
    },
  ],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: CaseReflection['status'] }) {
  if (status === 'submitted') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase bg-green-600 text-white">
        <CheckCircle className="w-3.5 h-3.5" />
        Submitted
      </span>
    );
  }
  // Draft badge — UI only, never appears in PDF
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase bg-amber-500 text-white">
      <Clock className="w-3.5 h-3.5" />
      Draft
    </span>
  );
}

const SECTION_COLOURS: Record<string, string> = {
  whatWentWell:           'border-green-500',
  challenges:             'border-amber-500',
  whatILearned:           'border-blue-500',
  clinicalReasoning:      'border-purple-600',
  futureApplication:      'border-teal-500',
  professionalDevelopment:'border-[#1A3A5C]',
};

const BADGE_COLOURS: Record<string, string> = {
  whatWentWell:           'bg-green-500',
  challenges:             'bg-amber-500',
  whatILearned:           'bg-blue-500',
  clinicalReasoning:      'bg-purple-600',
  futureApplication:      'bg-teal-500',
  professionalDevelopment:'bg-[#1A3A5C]',
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ReportPage() {
  const router = useRouter();
  // In production: fetch by params.id from Firestore
  const [doc, setDoc]           = useState<CaseReflection>(SAMPLE);
  const [isExporting, setIsExporting] = useState(false);
  const [editingCredentials, setEditingCredentials] = useState(false);
  const [draftCredentials, setDraftCredentials] = useState<StudentCredentials>(SAMPLE.student);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch('/api/reports/generate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.details || 'PDF generation failed');
      }

      const blob = await response.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `Case_Reflection_${doc.reflectionNumber}_${doc.student.studentId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(`Export failed: ${err}`);
    } finally {
      setIsExporting(false);
    }
  };

  const saveCredentials = () => {
    setDoc((prev) => ({ ...prev, student: draftCredentials }));
    setEditingCredentials(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Top bar ── */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          <div className="flex items-center gap-4">
            <StatusBadge status={doc.status} />

            <button
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center gap-2 px-5 py-2 bg-[#1A3A5C] text-white rounded-lg hover:bg-[#15304d] disabled:opacity-60 text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Generating PDF…' : 'Export PDF'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Document ── */}
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

        {/* ── Page 1 header preview ── */}
        <div className="rounded-xl overflow-hidden shadow-sm border border-gray-200">
          {/* Institution bar */}
          <div className="bg-[#1A3A5C] text-white px-6 py-3 flex justify-between items-center">
            <span className="font-bold text-sm">HCT | Higher Colleges of Technology</span>
            <span className="text-xs opacity-80">Emergency Medical Care Sciences</span>
          </div>
          {/* Title bar */}
          <div className="bg-gray-50 border-b-2 border-[#2E7D8C] px-6 py-2.5 flex justify-between items-center">
            <span className="font-bold text-[#1A3A5C] uppercase tracking-widest text-sm">
              Case Reflection Report
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[#2E7D8C] text-sm">{doc.student.moduleCode}</span>
              <span className="bg-[#1A3A5C] text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                #{doc.reflectionNumber}
              </span>
            </div>
          </div>
        </div>

        {/* ── Student Credentials ── */}
        <div className="bg-[#F0F4F8] border-l-4 border-[#2E7D8C] rounded-r-lg p-4">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-sm font-bold text-[#1A3A5C] uppercase tracking-wider">
              Student Credentials
            </h3>
            <button
              onClick={() => {
                setDraftCredentials(doc.student);
                setEditingCredentials(!editingCredentials);
              }}
              className="flex items-center gap-1 text-xs text-[#2E7D8C] hover:underline"
            >
              <Pencil className="w-3.5 h-3.5" />
              {editingCredentials ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editingCredentials ? (
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(draftCredentials) as (keyof StudentCredentials)[]).map((key) => (
                <div key={key}>
                  <label className="block text-xs text-gray-500 uppercase tracking-wide mb-1">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  <input
                    type="text"
                    value={draftCredentials[key]}
                    onChange={(e) =>
                      setDraftCredentials((p) => ({ ...p, [key]: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-[#2E7D8C] focus:border-transparent"
                  />
                </div>
              ))}
              <div className="col-span-2">
                <button
                  onClick={saveCredentials}
                  className="px-4 py-2 bg-[#2E7D8C] text-white text-sm rounded-lg hover:bg-[#256672]"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-y-2">
              {[
                ['Student Name',    doc.student.name],
                ['Module',         `${doc.student.moduleCode} — ${doc.student.moduleName}`],
                ['Student ID',     doc.student.studentId],
                ['Semester',       doc.student.semester],
                ['Programme',      doc.student.programme],
                ['Placement Site', doc.student.placementSite],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <span className="text-xs text-gray-500 w-28 shrink-0 font-semibold">{label}</span>
                  <span className="text-sm text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Status row ── */}
        <div className="flex items-center gap-3">
          <StatusBadge status={doc.status} />
          <span className="text-sm text-gray-500">
            {doc.status === 'submitted' && doc.submittedAt
              ? `Submitted: ${new Date(doc.submittedAt).toLocaleString()}`
              : 'Submitted: Pending'}
          </span>
          <span className="text-xs text-gray-400 ml-2">Document ID: {doc.documentId}</span>
        </div>

        {/* ── Case Information ── */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
            Case Information
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              ['Case Type',    doc.caseInfo.caseType],
              ['Date',         doc.caseInfo.caseDate],
              ['Location',     doc.caseInfo.location],
              ['Patient Age',  doc.caseInfo.patientAge  || '—'],
              ['Gender',       doc.caseInfo.patientGender || '—'],
              ['Acuity Level', doc.caseInfo.acuityLevel || '—'],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">{label}</p>
                <p className="text-sm font-semibold text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── SBAR ── */}
        <div>
          <h2 className="text-sm font-bold text-[#1A3A5C] uppercase tracking-wider mb-1">
            Clinical Case Report (SBAR)
          </h2>
          <div className="border-b-2 border-[#2E7D8C] mb-4" />

          <div className="space-y-4">
            {SBAR_LABELS.map(({ letter, label, key }) => (
              <div
                key={letter}
                className="border-l-4 border-[#2E7D8C] pl-4 bg-white rounded-r-lg py-3 pr-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-[22px] h-[22px] rounded-full bg-[#2E7D8C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {letter}
                  </span>
                  <span className="font-bold text-[#1A3A5C] text-sm">{label}</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {doc.sbar[key as keyof typeof doc.sbar]}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Critical Reflection ── */}
        <div>
          <h2 className="text-sm font-bold text-[#1A3A5C] uppercase tracking-wider mb-1">
            Critical Reflection
          </h2>
          <div className="border-b-2 border-[#2E7D8C] mb-4" />

          <div className="space-y-4">
            {REFLECTION_SECTIONS.map((section) => (
              <div key={section.key} className="bg-white rounded-lg overflow-hidden">
                <div className={`border-l-4 pl-4 py-3 pr-4 ${SECTION_COLOURS[section.key]}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`w-[22px] h-[22px] rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 ${BADGE_COLOURS[section.key]}`}
                    >
                      {section.icon}
                    </span>
                    <span className="font-bold text-[#1A3A5C] text-sm">{section.title}</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {doc.reflection[section.key]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── References ── */}
        {doc.references.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-[#1A3A5C] uppercase tracking-wider mb-1">
              References
            </h2>
            <div className="border-b-2 border-[#2E7D8C] mb-4" />
            <ul className="space-y-3">
              {doc.references.map((ref) => (
                <li
                  key={ref.id}
                  className="text-sm text-gray-700 leading-relaxed pl-8 -indent-8"
                  style={{ fontFamily: 'serif' }}
                >
                  {ref.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

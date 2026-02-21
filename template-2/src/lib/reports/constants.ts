// ─── Design Tokens ───────────────────────────────────────────────────────────
export const COLORS = {
  navy:         '#1A3A5C',
  teal:         '#2E7D8C',
  lightGrey:    '#F5F7FA',
  credentialBg: '#F0F4F8',
  border:       '#E0E6ED',
  bodyText:     '#2D2D2D',
  mutedText:    '#888888',
  subtleText:   '#999999',
  white:        '#FFFFFF',
  black:        '#1A1A1A',

  // Section accent colours
  green:  '#27AE60',
  amber:  '#E67E22',
  blue:   '#2980B9',
  purple: '#8E44AD',
  tealAlt:'#16A085',

  // Status
  submitted: '#27AE60',
  draft:     '#E67E22',
} as const;

// ─── Icon / Symbol Constants ─────────────────────────────────────────────────
// These are HARD-CODED — never derive from runtime logic.
// @react-pdf/renderer does not embed emoji/unicode icons; we use text symbols.
export const ICONS = {
  whatWentWell:          '\u2713',  // ✓  CHECK MARK
  challenges:            '\u26A0',  // ⚠  WARNING SIGN
  whatILearned:          '\u2605',  // ★  BLACK STAR
  clinicalReasoning:     '\u2295',  // ⊕  CIRCLED PLUS
  futureApplication:     '\u2192',  // →  RIGHTWARDS ARROW
  professionalDev:       '\u25C6',  // ◆  BLACK DIAMOND
  sbarBadge:             '',        // letter injected per-section
} as const;

// ─── Typography ──────────────────────────────────────────────────────────────
export const FONTS = {
  family: 'Helvetica', // @react-pdf built-in; matches Arial/Helvetica fallback
} as const;

export const FONT_SIZES = {
  documentTitle:    16,
  sectionHeading:   12,
  subLabel:         11,
  body:             11,
  smallBody:        10,
  continuationLabel: 9,
  footer:           8.5,
} as const;

// ─── Section definitions (order + schema) ───────────────────────────────────
export interface SectionMeta {
  key: keyof import('../types/reflection').CriticalReflection;
  title: string;
  icon: string;
  color: string;
}

export const REFLECTION_SECTIONS: SectionMeta[] = [
  { key: 'whatWentWell',          title: 'What Went Well',          icon: ICONS.whatWentWell,       color: COLORS.green  },
  { key: 'challenges',            title: 'Challenges',              icon: ICONS.challenges,         color: COLORS.amber  },
  { key: 'whatILearned',          title: 'What I Learned',          icon: ICONS.whatILearned,       color: COLORS.blue   },
  { key: 'clinicalReasoning',     title: 'Clinical Reasoning',      icon: ICONS.clinicalReasoning,  color: COLORS.purple },
  { key: 'futureApplication',     title: 'Future Application',      icon: ICONS.futureApplication,  color: COLORS.tealAlt},
  { key: 'professionalDevelopment', title: 'Professional Development', icon: ICONS.professionalDev, color: COLORS.navy  },
] as const;

export const SBAR_LABELS = [
  { letter: 'S', label: 'Situation',      key: 'situation'      },
  { letter: 'B', label: 'Background',     key: 'background'     },
  { letter: 'A', label: 'Assessment',     key: 'assessment'     },
  { letter: 'R', label: 'Recommendation', key: 'recommendation' },
] as const;

// ─── Page geometry (points — 1pt = 1/72 inch) ───────────────────────────────
// A4: 595.28 x 841.89 pt
export const PAGE = {
  width:         595.28,
  height:        841.89,
  marginTop:     56,   // 22mm
  marginBottom:  50,   // 20mm
  marginLeft:    56,   // 22mm
  marginRight:   46,   // 18mm
  headerHeight:  36,   // 14mm institution bar
  titleBarHeight:30,   // 12mm title bar
  footerHeight:  24,   // 12mm footer zone
  runningHeaderH:22,   // 10mm continuation header
} as const;

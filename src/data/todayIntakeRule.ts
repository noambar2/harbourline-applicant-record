// Today's intake rule, as the admissions interview page needs it: the catalog of
// programs, each stream's published rule for today (course groups, main programs and their
// placement programs with conditions, quotas and notes), and how many were placed so far.
// A small read-only module — there is no backend, and every name and number is invented.
import { ref } from 'vue'

/** A date as YYYY-MM-DD, in local time. */
const isoLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const TODAY = isoLocal(new Date())
const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return isoLocal(new Date(y!, m! - 1, d! + n))
}

// ---------- Streams ----------
// Each study stream has its own rule for the day: undergraduate builds course groups,
// postgraduate and pathways list source programs with their placement programs.
export type Stream = 'ba' | 'grad' | 'prep'
export const STREAMS: Record<Stream, { label: string; desk: string; sourcesTitle: string }> = {
  ba: { label: 'Undergraduate stream', desk: 'Admissions desk Lakeside 0100', sourcesTitle: 'Other confirmed' },
  grad: { label: 'Postgraduate stream', desk: 'Admissions desk Northgate 0110', sourcesTitle: 'Source courses' },
  prep: { label: 'Pathways stream', desk: 'Admissions desk Highfield 0410', sourcesTitle: 'Source courses' },
}

/** Title, job and employee number of each desk lead, for the rule's signature. */
export const ownerCards: Record<string, { title: string; role: string; pn: string }> = {
  'Leah Lund': { title: 'Dr', role: 'Admissions Team Lead', pn: '7654321' },
  'Hannah Kim': { title: 'Ms', role: 'Desk lead', pn: '8123456' },
  'Aaron Shaw': { title: 'Dr', role: 'Admissions Manager', pn: '6012345' },
}

export const reasonOptions = [
  'Admissions interview',
  'Quota freeze',
  'Campus move hold',
  'Case review hold',
  'Quota code 596846',
  'Late documents hold',
  'Standard interview',
  'One more long example so it wraps to 2 lines',
  'Access plan review hold',
  'Rescheduled appointment',
]
export const forecastOptions = ['Likely to accept', 'Unhappy, may accept', 'Declined preference', 'Unlikely to accept', 'Undecided', 'Unknown']
export const cohortOptions = [
  'Jan 2024 intake',
  'Feb 2024 intake',
  'Mar 2024 intake',
  'Apr 2024 intake',
  'May 2024 intake',
  'Jun 2024 intake',
  'Jul 2024 intake',
  'Aug 2024 intake',
  'Nov 2024 intake',
  'Mar 2025 intake',
  'Aug 2025 intake',
  'Nov 2025 intake',
]

// ---------- Catalog ----------

export interface CatalogTarget {
  code: string
  name: string
  /** The faculty / discipline the program is grouped under. */
  profession: string
  professionCode: string
}

const BASE: CatalogTarget[] = [
  { code: '12345678', name: 'Bachelor of Oral Health - City', profession: 'Oral Health', professionCode: '454' },
  { code: '12345690', name: 'Bachelor of Oral Health - North', profession: 'Oral Health', professionCode: '454' },
  { code: '2384395', name: 'Bachelor of IT (Networks)', profession: 'IT', professionCode: '49672' },
  { code: '3301744', name: 'Bachelor of Hospitality Management', profession: 'Hospitality', professionCode: '82463' },
  { code: '3302190', name: 'Diploma of Community Services', profession: 'Community', professionCode: '532' },
  { code: '4410288', name: 'Bachelor of Paramedicine', profession: 'Health', professionCode: '7346' },
  { code: '5512006', name: 'Bachelor of Supply Chain & Logistics', profession: 'Logistics', professionCode: '776' },
  { code: '5512140', name: 'Social Work', profession: 'Social Work', professionCode: '34859' },
  { code: '6620031', name: 'Software Engineering', profession: 'Software', professionCode: '1234' },
  { code: '6620077', name: 'Bachelor of Cloud Computing', profession: 'Computing', professionCode: '1234' },
  { code: '7730412', name: 'Bachelor of Digital Product Management', profession: 'Product', professionCode: '2210' },
  { code: '7730590', name: 'Data Science', profession: 'Data Science', professionCode: '2215' },
  { code: '8840011', name: 'Bachelor of Human Resource Management', profession: 'HR', professionCode: '311' },
  { code: '8840033', name: 'Bachelor of Business (General)', profession: 'Business', professionCode: '289' },
  { code: '9950204', name: 'Bachelor of Laws (Honours)', profession: 'Law', professionCode: '755' },
  { code: '7750014', name: 'Bachelor of Engineering Management - City', profession: 'Engineering', professionCode: '2040' },
  { code: '7750022', name: 'Bachelor of Engineering Management - North', profession: 'Engineering', professionCode: '2040' },
  { code: '7750030', name: 'Bachelor of Engineering Management - Coast', profession: 'Engineering', professionCode: '2040' },
]
// More programs: each field of study at every campus and study mode.
const FIELDS: [string, string, string][] = [
  ['Economics', 'Commerce', '612'],
  ['Accounting', 'Business', '289'],
  ['Politics', 'Arts', '204'],
  ['Business IT', 'IT', '49672'],
  ['Teaching', 'Education', '330'],
  ['Psychology', 'Science', '901'],
  ['Mech. Engineering', 'Engineering', '415'],
  ['Logistics', 'Logistics', '776'],
  ['Media', 'Arts', '5120'],
]
const MODES = ['City', 'North', 'Coast', 'Highfield', 'Northgate', 'Evening', 'Accelerated', 'Blended']
const MORE: CatalogTarget[] = FIELDS.flatMap(([name, profession, professionCode], f) =>
  MODES.map((mode, m) => ({ code: String(2100000 + (f * MODES.length + m) * 1313), name: `${name} - ${mode}`, profession, professionCode })),
)
export const targetCatalog: CatalogTarget[] = [...BASE, ...MORE]

export function findTarget(code: string | null | undefined): CatalogTarget | undefined {
  return code ? targetCatalog.find((t) => t.code === code) : undefined
}
export const targetLabel = (t: CatalogTarget) => `${t.code} - ${t.name}`

// ---------- Conditions ----------

export type ConditionOp = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte'
/** One eligibility condition on an applicant field: field, operator and value. */
export interface Condition {
  id: string
  field: string
  op: ConditionOp
  value: string
}

/** The assessment day's 16 scores (1–5). In the graduate stream the conditions are on these. */
export const ASSESSMENT_FIELDS: { key: string; label: string }[] = [
  { key: 'asm_presentation', label: 'Communication' },
  { key: 'asm_leadership', label: 'Leadership' },
  { key: 'asm_people', label: 'Empathy' },
  { key: 'asm_teamwork', label: 'Teamwork' },
  { key: 'asm_processing', label: 'Info processing' },
  { key: 'asm_punctuality', label: 'Professionalism' },
  { key: 'asm_persistence', label: 'Persistence' },
  { key: 'asm_flexibility', label: 'Adaptability' },
  { key: 'asm_planning', label: 'Organisation' },
  { key: 'asm_quantitative', label: 'Technical' },
  { key: 'asm_spatial', label: 'Spatial reasoning' },
  { key: 'asm_verbal', label: 'Problem solving' },
  { key: 'asm_attention', label: 'Attention span' },
  { key: 'asm_focus', label: 'Selective focus' },
  { key: 'asm_maturity', label: 'Maturity' },
  { key: 'asm_response', label: 'Response speed' },
]
/** The sample applicant's scores, by field. */
export const applicantAssessment: Record<string, number> = {
  asm_presentation: 4,
  asm_leadership: 3,
  asm_people: 4,
  asm_teamwork: 5,
  asm_processing: 3,
  asm_punctuality: 5,
  asm_persistence: 5,
  asm_flexibility: 3,
  asm_planning: 4,
  asm_quantitative: 2,
  asm_spatial: 3,
  asm_verbal: 2,
  asm_attention: 4,
  asm_focus: 3,
  asm_maturity: 4,
  asm_response: 3,
}

const conditionFields: { key: string; label: string }[] = [
  { key: 'entryScore', label: 'Entry score' },
  { key: 'atar', label: 'ATAR' },
  ...ASSESSMENT_FIELDS,
]
const opShort: Record<ConditionOp, string> = { eq: 'is', ne: 'is not', gt: 'over', gte: 'at least', lt: 'under', lte: 'up to' }
export const conditionText = (c: Condition) =>
  `${conditionFields.find((f) => f.key === c.field)?.label ?? c.field} ${opShort[c.op]} ${c.value}`

// ---------- Model ----------

/** A program a main program's applicants can be placed into. */
export interface SubTarget {
  id: string
  targetCode: string
  quantity: number
  /** Who can be placed here: all conditions must hold (e.g. Entry score at least 60 and ATAR at least 72). */
  conditions: Condition[]
  notes: string
  /** Closed for placement for the day: shown grey, can't be picked. */
  disabled?: boolean
  // Postgraduate stream only: season, follow-up, session, who can place.
  season?: string
  followUp?: string
  base?: string
  whoCanPlace?: string
}
export interface MainTarget {
  id: string
  targetCode: string
  placementType: string
  transferTarget: string
  notes: string
  subTargets: SubTarget[]
}
export interface Basket {
  id: string
  name: string
  notes: string
  targets: MainTarget[]
}
export interface Guideline {
  id: string
  title: string
  text: string
}
export interface AnchorDate {
  id: string
  title: string
  /** ISO yyyy-mm-dd */
  from: string
  to: string
}
export interface IntakeRule {
  id: string
  stream: Stream
  name: string
  desk: string
  owner: string
  /** ISO yyyy-mm-dd */
  date: string
  baskets: Basket[]
  /** Main programs outside the course groups (the source programs, in a stream without groups). */
  rest: MainTarget[]
  anchors: AnchorDate[]
  guidelines: Guideline[]
  updatedBy: string
  updatedAt: string
  updatedTime: string
}

// ---------- Today's rules ----------

type Cond = [field: string, op: ConditionOp, value: string]
let seq = 0
const uid = (p: string) => `${p}${++seq}`
const conds = (list: Cond[]): Condition[] => list.map(([field, op, value]) => ({ id: uid('c'), field, op, value }))
const sub = (targetCode: string, quantity: number, list: Cond[], notes = '', disabled = false): SubTarget => ({
  id: uid('s'),
  targetCode,
  quantity,
  conditions: conds(list),
  notes,
  ...(disabled ? { disabled } : {}),
})

// A main program lists 8 placement programs: its own, then the next catalog programs (each once
// in the rule), with these conditions and notes in turn.
const SUBS_PER_TARGET = 8
const fillers: [quantity: number, list: Cond[], notes: string][] = [
  [3, [['entryScore', 'gte', '45']], ''],
  [2, [['entryScore', 'gte', '45']], 'Interview before offer'],
  [6, [['entryScore', 'gte', '40']], ''],
  [5, [['entryScore', 'gte', '60'], ['entryScore', 'lte', '90']], 'Coding test'],
  [2, [['entryScore', 'gte', '60'], ['atar', 'gte', '72']], ''],
  [4, [['atar', 'gte', '64']], 'No deferral'],
  [3, [['atar', 'gte', '64']], 'Priority for regional applicants'],
  [4, [['entryScore', 'gte', '50'], ['atar', 'gte', '72']], 'Bridging course'],
  [3, [['entryScore', 'gte', '45']], 'Late round offer'],
  [2, [['entryScore', 'gte', '60']], ''],
]
let nextMore = 0
let nextFiller = 0
function main(targetCode: string, transferTarget: string, notes: string, subs: SubTarget[], fill = true): MainTarget {
  const subTargets = [...subs]
  while (fill && subTargets.length < SUBS_PER_TARGET) {
    const [quantity, list, note] = fillers[nextFiller++ % fillers.length]!
    subTargets.push(sub(MORE[nextMore++ % MORE.length]!.code, quantity, list, note))
  }
  return { id: uid('t'), targetCode, placementType: '', transferTarget, notes, subTargets }
}
const basket = (name: string, notes: string, targets: MainTarget[]): Basket => ({ id: uid('b'), name, notes, targets })

function baRule(): IntakeRule {
  return {
    id: '1042',
    stream: 'ba',
    name: 'Oral Health and health courses intake',
    desk: STREAMS.ba.desk,
    owner: 'Leah Lund',
    date: TODAY,
    baskets: [
      basket('Oral Health - my first course group', 'Preferred group for the Oral Health courses. Check with the course lead before placing.', [
        main('12345678', 'Transfer pool', 'Main course notes: a long note that starts here, with the full main course note in the tooltip.', [
          sub('3301744', 3, [['entryScore', 'gte', '50'], ['atar', 'gte', '64']]),
          sub('3302190', 5, [['entryScore', 'gte', '60']], 'There really is a lot of text in these notes, plenty to say', true),
          sub('2384395', 5, [['atar', 'gte', '64']], 'No deferral'),
          sub('4410288', 5, [['atar', 'gte', '64']], 'No deferral'),
          sub('12345678', 2, [['entryScore', 'gte', '45']], 'Interview before offer'),
          sub('12345690', 6, [['entryScore', 'gte', '40']]),
          sub('7730590', 2, [['entryScore', 'gte', '60'], ['atar', 'gte', '72']]),
          sub('6620077', 3, [['atar', 'gte', '64']], 'Priority for regional applicants'),
        ]),
        main('12345690', 'Transfer pool', 'Second course for the North campus.', [
          sub('7730412', 3, [['atar', 'gte', '64']]),
          sub('9950204', 6, [['entryScore', 'gte', '50'], ['atar', 'gte', '72']], 'Evening classes at the North campus', true),
        ]),
      ]),
      basket('Business, HR and operations', '', [
        main('8840011', 'Business', 'Priority for applicants with work experience.', [
          sub('3301744', 3, [['entryScore', 'gte', '50'], ['atar', 'gte', '64']]),
          sub('8840033', 4, [['entryScore', 'gte', '45']]),
        ]),
        main('5512140', 'Arts', '', [], false),
        main('7750014', 'Engineering', 'Maths Methods is required.', [sub('5512006', 4, [['atar', 'gte', '64']], 'No deferral')]),
        main('7750022', 'Engineering', '', []),
        main('7750030', '', '', []),
      ]),
      basket('Software Engineering and Cloud Computing', '', [
        main('6620031', 'Computing', 'Online skills test only.', [sub('3301744', 4, [['atar', 'gte', '64']], 'No deferral')]),
        main('6620077', 'Computing', '', [
          sub(MORE[70]!.code, 3, [
            ['entryScore', 'gte', '65'],
            ['atar', 'eq', '82'],
            ['entryScore', 'lte', '90'],
            ['atar', 'gte', '64'],
            ['entryScore', 'gte', '45'],
            ['atar', 'ne', '21'],
          ], 'Evening classes at the North campus'),
        ]),
      ]),
    ],
    rest: [
      main('9950204', 'Transfer pool', 'Priority for pathway graduates, remember to fill in form 16A', [
        sub('8840011', 4, [['entryScore', 'gte', '70'], ['atar', 'gte', '64']], 'Priority for pathway graduates'),
        sub('5512140', 3, [['atar', 'gte', '64']], 'No deferral'),
      ]),
      main('8840033', 'Transfer pool', 'Priority for pathway graduates', []),
      main('5512006', 'Deferred', '', [sub('6620031', 2, [['entryScore', 'gte', '70']])]),
    ],
    anchors: (
      [
        ['Science', 3, 36],
        ['Business', 6, 29],
        ['Engineering', 13, 41],
        ['Health', 20, 43],
        ['Law', 27, 50],
        ['Arts', 34, 57],
        ['Education', 41, 64],
      ] as [string, number, number][]
    ).map(([title, from, to]) => ({ id: uid('a'), title, from: addDays(TODAY, from), to: addDays(TODAY, to) })),
    guidelines: [
      {
        id: uid('g'),
        title: 'Guidelines for intake day',
        text: 'Be at the desk by 07:30. Make sure every applicant in the first group has had an admissions interview before placing.\nAn applicant without a current Year 12 certificate will not be placed on the day.',
      },
      {
        id: uid('g'),
        title: 'Placement priorities',
        text: 'Priority goes to the health courses. Keep 10% of places free for top-ups after intake day.',
      },
      {
        id: uid('g'),
        title: 'Moves between courses',
        text: 'Moves between groups need the desk lead’s approval. Record the reason for the move in the applicant’s file.',
      },
      {
        id: uid('g'),
        title: 'End of intake day',
        text: 'Go over the unfilled quotas by 15:00 and update the admissions office.',
      },
    ],
    updatedBy: 'Aaron Shaw',
    updatedAt: addDays(TODAY, -5),
    updatedTime: '09:42',
  }
}

// Graduate stream: the source programs, their placement programs with the stream's own fields.
function gradRule(): IntakeRule {
  const ws = (
    code: string,
    quantity: number,
    season: string,
    list: Cond[],
    followUp: string,
    base: string,
    whoCanPlace: string,
    notes = '',
  ): SubTarget => ({ ...sub(code, quantity, list, notes), season, followUp, base, whoCanPlace })
  const w = (code: string, placementType: string, notes: string, subs: SubTarget[]): MainTarget => ({
    ...main(code, 'Transfer pool', notes, subs, false),
    placementType,
  })
  const usual: Cond[] = [['asm_leadership', 'gte', '3'], ['asm_people', 'gte', '4']]
  const plain = (code: string, quantity: number) => ws(code, quantity, 'Mar 2025', usual, 'None', 'Day', 'All officers')
  return {
    id: '2011',
    stream: 'grad',
    name: 'Postgraduate intake day – health and management',
    desk: STREAMS.grad.desk,
    owner: 'Hannah Kim',
    date: TODAY,
    baskets: [],
    rest: [
      w('4410288', 'Year 12', 'Priority for nursing graduates.', [
        plain('4410288', 12),
        ws('3301744', 8, 'Mar 2025', [['asm_punctuality', 'gte', '4']], 'Recall', 'Evening', 'Desk lead only', 'Check with the course lead'),
        ws('7730590', 5, 'Aug 2025', [['asm_spatial', 'gte', '3']], 'Second interview', 'Day / Evening', 'Team Lead only', 'Assessment test'),
        plain(MORE[32]!.code, 5),
        plain(MORE[33]!.code, 10),
        plain(MORE[40]!.code, 5),
        plain(MORE[41]!.code, 10),
      ]),
      w('8840011', 'Returning', '', [
        ws('8840011', 10, 'Mar 2025', [], 'None', 'Day', 'All officers'),
        ws('5512140', 6, 'Mar 2025', [['asm_processing', 'gte', '3']], 'Refer to Team Lead', 'Evening', 'Desk lead only'),
        ws(
          '3302190',
          4,
          'Mar 2025',
          [],
          'None',
          'Weekend',
          'All officers',
          'Place only applicants who finished the bridging course and hold a current access plan. Check with the course office before placing and make sure there is a free place in the next intake. If in doubt, refer to the Team Lead for approval.',
        ),
        plain(MORE[8]!.code, 6),
        plain(MORE[9]!.code, 4),
      ]),
      w('2384395', 'Year 12', 'Online skills test for all applicants.', [
        ws('2384395', 9, 'Aug 2025', [['asm_quantitative', 'gte', '4']], 'Second interview', 'Day', 'Team Lead only', 'Coding test'),
        ws('6620077', 6, 'Aug 2025', [['asm_quantitative', 'gte', '4']], 'Second interview', 'Day', 'Team Lead only'),
        plain(MORE[24]!.code, 7),
        plain(MORE[25]!.code, 3),
      ]),
      w('12345678', 'Year 12', 'Priority for nursing graduates.', [plain('12345678', 8), plain('12345690', 6), plain(MORE[48]!.code, 5)]),
      w('3302190', 'Returning', '', [plain(MORE[16]!.code, 9), plain(MORE[17]!.code, 4)]),
    ],
    anchors: [],
    guidelines: [],
    updatedBy: 'Hannah Kim',
    updatedAt: addDays(TODAY, -4),
    updatedTime: '12:10',
  }
}

// Pathways: the source programs, each with a few placement programs and a quota.
function prepRule(): IntakeRule {
  const b = (code: string, notes: string, subs: [string, number, string][]): MainTarget =>
    main(code, 'Transfer pool', notes, subs.map(([c, q, n]) => sub(c, q, [], n)), false)
  return {
    id: '3021',
    stream: 'prep',
    name: 'Pathways program – autumn intake',
    desk: STREAMS.prep.desk,
    owner: 'Aaron Shaw',
    date: TODAY,
    baskets: [],
    rest: [
      b('5512006', 'Blended mode – as recommended in the pathways file.', [
        ['5512006', 8, ''],
        ['8840033', 5, 'After the pathways lead approves'],
      ]),
      b('8840033', '', [
        ['12345678', 6, ''],
        ['3301744', 3, 'Evening classes only'],
      ]),
      b('9950204', 'Special instructions under the pathways rules.', [['9950204', 4, '']]),
    ],
    anchors: [],
    guidelines: [],
    updatedBy: 'Aaron Shaw',
    updatedAt: addDays(TODAY, -4),
    updatedTime: '11:05',
  }
}

const rules: IntakeRule[] = [baRule(), gradRule(), prepRule()]

/** Mockup only: "Preview: no intake rule today" — the page as on a day without an intake rule. */
export const previewNoToday = ref(false)
/** The stream's published intake rule for today, if there is one. */
export const todaysRule = (stream: Stream) => (previewNoToday.value ? undefined : rules.find((d) => d.stream === stream))

/** Every main program of the rule: the course groups' and the ones outside them. */
export const mainTargets = (d: IntakeRule): MainTarget[] => [...d.baskets.flatMap((b) => b.targets), ...d.rest]

// ---------- The day's numbers (mock) ----------

// Placed so far per placement program: most are partway, some full, one past its quota (placing
// past the quota isn't blocked — parallel interviews).
const hash = (key: string) => {
  let h = 2166136261
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619)
  return ((h >>> 0) % 1000) / 1000
}
const SET: Record<string, number> = { '2384395': 7, '3302190': 5, '9950204': 6, '8840011': 4, '6620031': 0 }
function placedOf(s: SubTarget, first: boolean) {
  if (s.targetCode in SET) return first ? SET[s.targetCode]! : 0
  const r = hash(s.id)
  if (s.disabled || r > 0.9) return s.quantity
  return Math.min(s.quantity - 1, Math.floor(r * s.quantity * 0.9))
}

/** A placement program's placed and quota summed over every place it appears in the rule (all
    the course groups and the programs outside them), by program code: a coordinator sees only the
    sums, not how the quota is split between the groups. */
export interface SubTotal {
  placed: number
  quota: number
}
export function subTotals(d: IntakeRule): Record<string, SubTotal> {
  const out: Record<string, SubTotal> = {}
  for (const s of mainTargets(d).flatMap((t) => t.subTargets)) {
    const first = !out[s.targetCode]
    const sum = (out[s.targetCode] ??= { placed: 0, quota: 0 })
    sum.placed += placedOf(s, first)
    sum.quota += s.quantity
  }
  return out
}

/** A quota's state: 'over' — placed more than the quota; 'behind' — none placed yet; 'full' —
    placed exactly the quota; 'ok' — everything else. */
export function quotaState(placed: number, quota: number): 'ok' | 'full' | 'behind' | 'over' {
  if (quota <= 0) return placed > 0 ? 'over' : 'ok'
  if (placed > quota) return 'over'
  if (placed === 0) return 'behind'
  if (placed === quota) return 'full'
  return 'ok'
}

// ---------- Formatting ----------

export function fmtDate(iso: string, sep = '/') {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}${sep}${m}${sep}${y}`
}
// The day of the week, beside every date shown: "Mon".
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export function weekday(iso: string) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y!, m! - 1, d!)
  return WEEKDAYS[dt.getDay()]!
}
/** A date with its day of the week: "Mon, 12/05/2025". */
export const fmtDateDay = (iso: string, sep = '/') => (iso ? `${weekday(iso)}, ${fmtDate(iso, sep)}` : '')

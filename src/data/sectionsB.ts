import { reactive } from 'vue'

export interface InfoField {
  label: string
  value?: string
  /** Column-header style: bold label. */
  strong?: boolean
  /** Tooltip shown next to the label. */
  info?: string
  /** Muted text shown after the value, e.g. "(2 previous)". */
  note?: string
  icon?: 'error' | 'warning'
  /** Renders the value as a red status pill. */
  pill?: string
}

export interface Opinion {
  title: string
  text: string
}

export interface Flag {
  label: string
  done: boolean
}

export const updatedAt = '12/08/2022'
const asOf = 'As of 24/11/2020'

/* Entry assessment, quality, indicators */
export const firstOrderColumns: InfoField[][] = [
  [
    { label: 'Interview', value: '-', strong: true },
    { label: 'Practical', value: '-' },
    { label: 'High-load', value: '-' },
  ],
  [
    { label: 'Entry assessment', value: '64', strong: true },
    { label: 'Cont. assessment', value: '-' },
    { label: 'Valid assessment', value: '-' },
  ],
  [
    { label: 'English', value: '8', strong: true, info: asOf },
    { label: 'Speaking', value: '5' },
    { label: 'Reading', value: '-' },
  ],
  [
    { label: 'School years', value: '12', strong: true },
    { label: 'Prior study', value: '-' },
  ],
  [
    { label: 'Prep units', value: '25', info: asOf },
    { label: 'Bridging', value: '0' },
  ],
]

export const placementRows: InfoField[][] = [
  [
    { label: 'Fee status', value: '-' },
    { label: 'Postcode index', value: '00', info: asOf },
    { label: 'Placement rank', value: '90' },
    { label: 'Honours fit', value: '00', info: asOf },
    { label: 'Leadership index', value: '36' },
  ],
  [
    { label: 'Aptitude raw', value: '148' },
    { label: 'Planning index', value: '2' },
    { label: 'SES band', value: '6' },
  ],
]

export const enrolmentOpinions: Opinion[] = [
  {
    title: 'Interviewer notes',
    text: 'Nathan arrived on time for the first interview, was well prepared and engaged respectfully with the panel. They showed a clear interest in engineering and strong motivation to take on a demanding course. They play club basketball and have volunteered with a local surf life saving club for the past two years. No concerns came up during the interview; recommend continuing to honours program assessment.',
  },
  {
    title: 'Psychometric assessor notes',
    text: 'Kept good focus across all tests and picked up instructions quickly. Strong results on quantitative reasoning tasks and average results on verbal tasks. No signs of test anxiety. Worth considering for technology-focused courses.',
  },
  {
    title: 'High-load course notes',
    text: 'Suited to a high-workload course. Describes adapting well to new settings and handling pressure during Year 12 and youth leadership activities. No barrier to a high-load placement; check in during the first semester.',
  },
  {
    title: 'Practical stream notes',
    text: 'Highly motivated for hands-on study and lab work. Recommend inviting to the honours info session and the engineering portfolio review.',
  },
]

/* Assessment centre */
export const assessmentGeneral: InfoField[] = [
  { label: 'Appointment date', value: '12/10/2022' },
  { label: 'Applicant status', pill: 'Incomplete' },
  { label: 'Questionnaire', value: '90' },
  { label: 'Appointment status', value: '-' },
  { label: 'Spatial reasoning', value: '6' },
  { label: 'Score records', value: '0' },
]

export const assessmentZoomScores: InfoField[] = [
  { label: 'Communication', value: '5', note: '(4 previous)' },
  { label: 'Empathy', value: '1' },
  { label: 'Leadership', value: '2' },
  { label: 'Professionalism', value: '6' },
  { label: 'Maturity', value: '5', note: '(2 previous)' },
  { label: 'Persistence', note: 'Make-up', icon: 'error' },
  { label: 'Teamwork', value: '5' },
]

export const assessmentComputerScores: InfoField[] = [
  { label: 'Info processing', value: '4' },
  { label: 'Organisation', value: '1', note: 'Appeal', icon: 'warning' },
  { label: 'Problem solving', value: '2' },
  { label: 'Technical', value: '4' },
  { label: 'Sustained attention', value: '5', note: '(3 previous)' },
]

export const assessmentNotes: Opinion[] = [
  {
    title: 'Notes',
    text: 'The applicant attended the assessment centre but could not complete every component because of a fault in the online testing system. A make-up session has been set for the Persistence component. An appeal has been lodged on the Organisation score and is awaiting a panel decision.',
  },
  {
    title: 'Activity notes',
    text: 'Make-up appointment sent by email and SMS. Confirm attendance before the end of the month.',
  },
]

/* Assessment centre questionnaire */
export const assessmentForm: InfoField[] = [
  { label: 'Issued on', value: '-' },
  { label: 'Motivation', value: '-' },
  { label: 'Referral source', value: '-' },
  { label: 'Outcome', value: '-' },
  { label: 'Returned on', value: '-' },
]

/* Education */
export const educationRows: InfoField[][] = [
  [
    { label: 'Verified on', value: '02/01/2023' },
    { label: 'School', value: 'Riverside College' },
    { label: 'School type', value: '-' },
    { label: 'Level', value: 'Year 12' },
    { label: 'Subject code', value: '00000008' },
    { label: 'Stream code', value: '00000024' },
  ],
  [
    { label: 'Subjects', value: 'Maths, Physics' },
    { label: 'Study score', value: '-' },
    { label: 'Completed', value: '30/11/2023' },
  ],
]

/* Scholarships */
export const scholarshipRows: InfoField[][] = [
  [
    { label: 'Scholarship round', value: '54' },
    { label: 'Results request', value: '0.652' },
    { label: 'Special pathways', value: '90' },
    { label: 'Regional status', value: '-' },
    { label: 'Aptitude test', value: '-' },
  ],
  [
    { label: 'Info pack sent', value: '-' },
    { label: 'Results consent', value: '-' },
    { label: 'Scholarship score', value: '12' },
    { label: 'Leadership tests', value: '5' },
    { label: 'Special aptitude', value: '-' },
  ],
]

export const scholarshipFlags = reactive<Flag[]>([
  { label: 'SAT completed', done: false },
  { label: 'Scholarship declined', done: false },
])

/* Placements */
export const positionRows: InfoField[][] = [
  [
    { label: 'General placement', value: '02/01/2023' },
    { label: 'Round', value: '-' },
    { label: 'Special pathways', value: '90' },
    { label: 'Regional status', value: '-' },
    { label: 'Aptitude test', value: '-' },
  ],
  [
    { label: 'Lapse notice', value: '27/08/2023' },
    { label: 'Status', value: 'Accepted/placed' },
    { label: 'Scholarship score', value: '12' },
    { label: 'Leadership tests', value: '5' },
    { label: 'Special aptitude', value: '-' },
  ],
]

export const positionFlags = reactive<Flag[]>([
  { label: 'SAT completed', done: false },
  { label: 'Scholarship declined', done: false },
])

/* Honours programs */
export const honoursFields: InfoField[] = [
  { label: 'WAM', value: '-' },
  { label: 'Withdrawn', value: '-' },
]

export const honoursFlags = reactive<Flag[]>([
  { label: 'Research taster day', done: true },
  { label: 'Summer research program', done: false },
])

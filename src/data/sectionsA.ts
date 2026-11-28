// Mock data for the access plan, course preferences, offers and enrolment status sections.

export interface Field {
  label: string
  value: string
}

export interface FieldGroup {
  title: string
  fields: Field[]
}

// Wellbeing & access plan. `profile` holds the plan status shown in the assistant.
export const medical = {
  profile: 'Active',
  general: {
    enteredAt: '24/08/2022',
    fields: [
      { label: 'Plan status', value: 'Active' },
      { label: 'Previous plan', value: '-' },
      { label: 'Review in (months)', value: '12' },
      { label: 'Wellbeing check-in', value: '-' },
      { label: 'Approved by', value: 'Accessibility & Inclusion' },
      { label: 'Adjustment codes', value: 'AP-12, AP-31, EX-04, EX-09, LT-02' },
    ] as Field[],
  },
  groups: [
    {
      title: 'Exam adjustments',
      fields: [
        { label: 'Extra time', value: '25%' },
        { label: 'Rest breaks', value: '10 min/hr' },
        { label: 'Separate room', value: 'No' },
      ],
    },
    {
      title: 'Learning support',
      fields: [
        { label: 'Lecture recordings', value: 'Yes' },
        { label: 'Note-taker', value: 'No' },
      ],
    },
    {
      title: 'Special consideration',
      fields: [
        { label: 'Special consideration', value: '-' },
        { label: 'Date lodged', value: '-' },
      ],
    },
  ] as FieldGroup[],
}

export type GoalStatus = 'Accepted/placed' | 'In assessment' | 'Not accepted' | 'Cancelled'

export interface Goal {
  id: number
  startDate: string
  endDate: string
  goal: string
  status: GoalStatus
  statusReason: string
  roofRule: string
  season: string
  closeReason: string
}

export const goalsMeta = {
  count: '03',
  updatedAt: '12/08/2022',
  inProcess: 24,
}

export const goalStatuses: GoalStatus[] = ['Accepted/placed', 'In assessment', 'Not accepted', 'Cancelled']

export const goals: Goal[] = [
  { id: 1, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Bachelor of Science', status: 'Accepted/placed', statusReason: '-', roofRule: 'Equity', season: '-', closeReason: '-' },
  { id: 2, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Bachelor of Engineering (Hons) – Software', status: 'Accepted/placed', statusReason: 'Assessment passed', roofRule: 'General', season: '-', closeReason: '-' },
  { id: 3, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Diploma of Languages', status: 'Accepted/placed', statusReason: '-', roofRule: 'Equity', season: '-', closeReason: '-' },
  { id: 4, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Bachelor of Biomedicine', status: 'In assessment', statusReason: 'Assessment booked', roofRule: 'Early entry', season: 'Round 1 2024', closeReason: '-' },
  { id: 5, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Bachelor of Computer Science', status: 'In assessment', statusReason: 'Assessment booked', roofRule: 'General', season: '-', closeReason: '-' },
  { id: 6, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Bachelor of Data Science', status: 'In assessment', statusReason: 'Assessment booked', roofRule: 'Early entry', season: 'Round 1 2024', closeReason: '-' },
  { id: 7, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Bachelor of Design', status: 'In assessment', statusReason: 'Assessment booked', roofRule: 'Early entry', season: 'Round 1 2024', closeReason: '-' },
  { id: 8, startDate: '17/12/2023', endDate: '17/01/2024', goal: 'Bachelor of Commerce', status: 'In assessment', statusReason: 'Assessment booked', roofRule: 'Early entry', season: 'Round 1 2024', closeReason: '-' },
]

export interface Allocation {
  index: string
  startDate: string
  endDate: string
  jobNumber: string
  activity: string
  status: string
}

export const allocationsMeta = {
  count: '01',
  label: 'Matches',
  updatedAt: '12/08/2022',
}

export const allocations: Allocation[] = [
  { index: '01', startDate: '17/01/2024', endDate: '17/01/2025', jobNumber: '27393840', activity: 'Bachelor of Engineering (Hons)', status: 'Accepted' },
  { index: '02', startDate: '12/01/2024', endDate: '17/01/2025', jobNumber: '27393840', activity: 'Bachelor of Engineering (Hons)', status: 'Declined / course changed' },
  { index: '02', startDate: '06/01/2024', endDate: '17/01/2025', jobNumber: '27393840', activity: 'Bachelor of Engineering (Hons)', status: 'Declined / course changed' },
]

export const enrolmentStatus = {
  status: '02',
  updatedAt: '12/08/2022',
  // Column-major: each inner array is one column of stacked fields, left to right.
  columns: [
    [
      { label: 'Study load', value: 'Full-time' },
      { label: 'Course length', value: '36 months' },
    ],
    [
      { label: 'Earliest start', value: '23/04/2024' },
      { label: 'Latest start', value: '23/08/2024' },
    ],
    [
      { label: 'Census date', value: '31/03/2024' },
      { label: 'Deferral expires', value: '30/05/2025' },
    ],
    [
      { label: 'Interview score', value: '-' },
      { label: 'Prior interview', value: '-' },
    ],
    [
      { label: 'Assessment (std)', value: '0.652' },
      { label: 'Assessment (cont.)', value: '-' },
    ],
  ] as Field[][],
  secondary: [
    [
      { label: 'Match no.', value: '-' },
      { label: 'Fee type', value: '-' },
    ],
    [
      { label: 'Police check', value: '-' },
      { label: 'Deferral reason', value: '-' },
    ],
    [{ label: 'Current intake', value: '00000066 Feb 2024 intake' }],
  ] as Field[][],
  flags: [
    { label: 'Base cohort', on: true },
    { label: 'Match flag / status on', on: false },
    { label: 'Equity flag', on: false },
  ],
}

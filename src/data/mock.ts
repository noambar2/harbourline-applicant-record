// All data in the mockup is static and lives here — there is no backend.
import { reactive } from 'vue'

export const applicant = {
  fullName: 'Nathan Bennett',
  personalNumber: '95684578',
  idNumber: '209842881',
  summary: {
    profile: '97',
    entryScore: '60',
    status: '1',
    statusReason: 'Standard',
    statusReasonCode: '01',
    track: 'Standard entry',
    offerDate: '19/02/2024',
  },
  personal: [
    { label: 'Date of birth', value: '29/05/05' },
    { label: 'Age', value: '18.4' },
    { label: 'Phone', value: '0412 345 678' },
    { label: 'Suburb / SES band', value: 'Brunswick / 7', info: true },
    { label: 'Preferred name', value: 'Nate' },
    { label: 'First in family', value: 'No' },
    { label: 'Parent / guardian 1', value: 'Mark Bennett' },
    { label: 'Parent / guardian 2', value: 'Claire Bennett' },
  ],
  origin: [
    { label: 'Country of birth', value: 'New Zealand' },
    { label: 'Residency status', value: 'Domestic' },
    { label: 'Arrived in Australia', value: '10/06/2015' },
    { label: 'Other citizenships', value: 'New Zealand' },
  ],
  campus: [
    { label: 'Campus', value: 'Lakeside campus', link: true },
    { label: 'Study location', value: 'Lakeside', link: true },
  ],
  address: [
    { label: 'Suburb', value: 'Brunswick' },
    { label: 'Street', value: 'Ellery Street' },
    { label: 'Street no.', value: '22' },
    { label: 'Apt', value: '15' },
    { label: 'Postcode', value: '3056' },
    { label: 'State', value: 'VIC' },
  ],
  mailingAddresses: ['Primary - 152 Kerrigan Street, Brunswick.', '5 Myrtle Lane, Geelong', '66 Hargreave Road, Brunswick'],
  process: {
    title: 'Offer lapse process',
    current: 1,
    steps: [
      { label: 'Missed 3 required appointments', date: '12/02/22' },
      { label: 'Reminder call' },
      { label: 'Lapse notice issued' },
      { label: 'Follow-up call' },
      { label: 'Missed enrolment day' },
      { label: 'Reminder call' },
      { label: 'Offer withdrawn' },
    ],
  },
}

export type AppointmentStatus = 'open' | 'required' | 'attended' | 'absent' | 'cancelled'

export const appointmentsStatusLabel: Record<AppointmentStatus, string> = {
  open: 'Open',
  required: 'Requested',
  attended: 'Attended',
  absent: 'Did not attend',
  cancelled: 'Cancelled',
}

export interface Appointment {
  date: string
  type: string
  name: string
  topic: string
  status: AppointmentStatus
  statusReason: string
  closeReason: string
}

// Reactive so an appointment added through the popup shows up in the table.
export const appointmentsState = reactive({
  updatedAt: '12/08/2022',
  hasBlocking: false,
  list: [
    { date: '17/12/2023', type: 'Initial', name: 'Interview day', topic: 'Engineering', status: 'open', statusReason: 'Open', closeReason: '-' },
    { date: '17/12/2023', type: 'Advanced', name: 'Computing aptitude test', topic: 'Computer Science', status: 'open', statusReason: 'Open', closeReason: '-' },
    { date: '17/12/2023', type: 'Advanced', name: 'General interview', topic: 'Nursing', status: 'required', statusReason: 'Awaiting slot', closeReason: '-' },
    { date: '17/12/2023', type: 'Initial', name: 'Info session', topic: 'Honours day', status: 'attended', statusReason: 'Attended', closeReason: '-' },
    { date: '17/12/2023', type: 'Initial', name: 'Portfolio review', topic: 'Software', status: 'absent', statusReason: 'No-show', closeReason: '-' },
    { date: '17/12/2023', type: 'Initial', name: 'Info session', topic: 'Honours day', status: 'required', statusReason: 'Pending docs', closeReason: '-' },
    { date: '17/12/2023', type: 'Advanced', name: 'Info session', topic: 'Honours day', status: 'cancelled', statusReason: 'Rescheduled', closeReason: '-' },
    { date: '17/12/2023', type: 'Initial', name: 'Info session', topic: 'Interview day', status: 'open', statusReason: 'Open', closeReason: '-' },
  ] as Appointment[],
})

export interface SortingOption {
  code: string
  name: string
  kind: 'Initial' | 'Advanced'
  blocking?: boolean
  shortName: string
}

export const sortingOptions: SortingOption[] = [
  { code: '26322200', name: 'Assessment centre day (online)', kind: 'Initial', shortName: 'Assessment day' },
  { code: '26322201', name: 'Assessment centre day (online)', kind: 'Initial', shortName: 'Assessment day' },
  { code: '00001122', name: 'Medicine interview (MMI)', kind: 'Advanced', blocking: true, shortName: 'Medicine' },
  { code: '66372890', name: 'Portfolio review', kind: 'Initial', shortName: 'Portfolio' },
  { code: '66372891', name: 'Honours info session', kind: 'Initial', shortName: 'Honours' },
  { code: '66372892', name: 'Interview day', kind: 'Initial', shortName: 'Interview' },
]

export const timeSlots = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
]

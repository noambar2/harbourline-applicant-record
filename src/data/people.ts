// A small directory of applicants for the top-bar search. The mockup has a single full
// profile (src/data/mock.ts), so every result opens that record page.
import { applicant } from './mock'

export interface Person {
  idNumber: string
  personalNumber: string
  fullName: string
  office: string
  profile: string
  status: string
}

export const people: Person[] = [
  { idNumber: applicant.idNumber, personalNumber: applicant.personalNumber, fullName: applicant.fullName, office: 'Lakeside', profile: '97', status: 'Reminder call' },
  { idNumber: '214567890', personalNumber: '96112045', fullName: 'Bella Carter', office: 'Northgate', profile: '82', status: 'Lapse notice issued' },
  { idNumber: '318245671', personalNumber: '96230118', fullName: 'Daniel Lee', office: 'Northgate', profile: '97', status: 'Standard entry' },
  { idNumber: '207731542', personalNumber: '95877310', fullName: 'Grace Lawson', office: 'Southbank', profile: '72', status: 'Address check' },
  { idNumber: '322190876', personalNumber: '96401552', fullName: 'Samuel Malik', office: 'Wattle Park', profile: '97', status: 'Standard entry' },
  { idNumber: '209415338', personalNumber: '95790461', fullName: 'Jack Harding', office: 'Lakeside', profile: '64', status: 'Before lapse notice' },
  { idNumber: '315678902', personalNumber: '96055873', fullName: 'Sienna Price', office: 'Southbank', profile: '82', status: 'After lapse notice' },
  { idNumber: '204889127', personalNumber: '95612398', fullName: 'Adam Collins', office: 'Northgate', profile: '97', status: 'Offer withdrawn' },
  { idNumber: '327004561', personalNumber: '96518820', fullName: 'Nora Abrams', office: 'Coral Bay', profile: '97', status: 'Standard entry' },
  { idNumber: '211356790', personalNumber: '95933107', fullName: 'Elliot Bloom', office: 'Highfield', profile: '45', status: 'Lapse notice' },
]

export function searchPeople(q: string, limit = 6): Person[] {
  const t = q.trim()
  if (!t) return []
  return people
    .filter((p) => p.idNumber.startsWith(t) || p.personalNumber.startsWith(t) || p.fullName.toLowerCase().includes(t.toLowerCase()))
    .slice(0, limit)
}

// The personal circumstances questionnaire of the admissions interview: its answers and options.

export type LivingWith = 'alone' | 'roommates' | 'dorms' | 'relative' | 'other'
export type Work = 'none' | 'part' | 'full' | 'self' | 'seeking'
export type Shift = 'evenings' | 'weekends' | 'breaks'

export interface Circumstances {
  /** 1. Lives in the applicant's registered city during the studies; if not, where. */
  livesInCity: boolean | null
  city: string
  /** 2. Lives at the parents' home; if not, where (with free text for "Other"). */
  atHome: boolean | null
  livingWith: LivingWith | ''
  livingOther: string
  /** 3. Employment; in a part-time job, when. */
  work: Work | ''
  shifts: Shift[]
  /** 4. Optional. */
  workDetails: string
  /** 5. Financial aid needed, with details when it is. */
  hardship: boolean | null
  hardshipDetails: string
}

export const emptyCircumstances = (): Circumstances => ({
  livesInCity: null,
  city: '',
  atHome: null,
  livingWith: '',
  livingOther: '',
  work: '',
  shifts: [],
  workDetails: '',
  hardship: null,
  hardshipDetails: '',
})

/** The "filled" example of the mockup. */
export const sampleCircumstances = (): Circumstances => ({
  livesInCity: false,
  city: 'Footscray',
  atHome: false,
  livingWith: 'roommates',
  livingOther: '',
  work: 'part',
  shifts: ['weekends'],
  workDetails: 'Waiter at a cafe, about 12 hours a week',
  hardship: true,
  hardshipDetails: 'Pays his own fees, asking for a bursary',
})

export const LIVING_WITH: { key: LivingWith; label: string }[] = [
  { key: 'alone', label: 'Lives alone' },
  { key: 'roommates', label: 'Share house' },
  { key: 'dorms', label: 'Student residence' },
  { key: 'relative', label: 'With a relative' },
  { key: 'other', label: 'Other' },
]

export const WORK: { key: Work; label: string }[] = [
  { key: 'none', label: 'Not working' },
  { key: 'part', label: 'Part-time' },
  { key: 'full', label: 'Full-time' },
  { key: 'self', label: 'Self-employed' },
  { key: 'seeking', label: 'Looking for work' },
]

export const SHIFTS: { key: Shift; label: string }[] = [
  { key: 'evenings', label: 'Evenings' },
  { key: 'weekends', label: 'Weekends' },
  { key: 'breaks', label: 'Semester breaks only' },
]

export const CITIES = [
  'Ballarat', 'Bendigo', 'Box Hill', 'Brunswick', 'Carlton', 'Clayton', 'Coburg', 'Collingwood',
  'Dandenong', 'Essendon', 'Fitzroy', 'Footscray', 'Frankston', 'Geelong', 'Glen Waverley',
  'Hawthorn', 'Heidelberg', 'Kew', 'Melton', 'Mildura', 'Moonee Ponds', 'Northcote', 'Pakenham',
  'Preston', 'Reservoir', 'Richmond', 'Ringwood', 'Shepparton', 'St Kilda', 'Sunbury', 'Sunshine',
  'Thornbury', 'Traralgon', 'Warrnambool', 'Werribee', 'Williamstown', 'Wodonga', 'Yarraville',
]

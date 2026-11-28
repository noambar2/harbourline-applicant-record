// The Smart Assistant answers from the mockup's own data — there is no model or backend.
// Each topic has trigger words; a question can hit several topics and gets one combined answer.
// Answers use a tiny markup: **bold** and lines starting with "- " for bullets.
import { applicant, appointmentsState, appointmentsStatusLabel } from '@/data/mock'
import { allocations, enrolmentStatus, goals, medical } from '@/data/sectionsA'
import {
  scholarshipFlags,
  educationRows,
  assessmentComputerScores,
  assessmentGeneral,
  assessmentNotes,
  assessmentZoomScores,
  honoursFlags,
} from '@/data/sectionsB'

const firstName = applicant.fullName.split(' ')[0]!
const field = (list: { label: string; value: string }[], label: string) =>
  list.find((f) => f.label === label)?.value ?? '-'

const s = applicant.summary
const process = applicant.process
const suburb = () => field(applicant.personal, 'Suburb / SES band').split(' /')[0]

function openAppointments() {
  return appointmentsState.list.filter((x) => x.status === 'open' || x.status === 'required')
}

export const QUICK_QUESTIONS = [
  'Give me a full summary of this applicant',
  'Which appointments are still open?',
  'What does their access plan include?',
  'Where are they in the offer lapse process?',
  'What are their assessment centre scores?',
  'Which courses are they being assessed for?',
  'How do I contact them?',
]

export interface SummaryFlag {
  tone: 'red' | 'amber' | 'blue'
  text: string
}

// The "smart summary" card at the top of the record: a short written read of the file,
// plus the few things that need attention right now.
export function smartSummary(): { text: string; flags: SummaryFlag[]; recommendation: string } {
  const open = openAppointments().length
  const stage = process.steps[process.current]!.label
  const trigger = process.steps[0]!
  const missing = assessmentZoomScores.find((f) => f.icon === 'error')
  const appeal = assessmentComputerScores.find((f) => f.icon === 'warning')
  const accepted = goals.filter((g) => g.status === 'Accepted/placed').length
  const inSorting = goals.filter((g) => g.status === 'In assessment').length

  const text = [
    `**${applicant.fullName}**, ${field(applicant.personal, 'Age')}, from ${suburb()}, is assigned to ${field(applicant.campus, 'Campus')}. `,
    `Their academic results are strong: ATAR **${s.profile}** and entry assessment **${s.entryScore}**, on the **${s.track}** pathway with an offer date of ${s.offerDate}. `,
    `They are in the offer lapse process at the **${stage}** stage, after they ${trigger.label.toLowerCase()} (${trigger.date}). `,
    `Right now they have **${open} open appointments**, ${accepted} accepted course preferences and ${inSorting} still in assessment. `,
    `At the assessment centre they are **incomplete**${missing ? `: the ${missing.label} component still needs a make-up session` : ''}${appeal ? ` and there is an open appeal on the ${appeal.label} score` : ''}.`,
  ].join('')

  const flags: SummaryFlag[] = [
    { tone: 'red', text: trigger.label },
    { tone: 'amber', text: 'Assessment incomplete' },
    { tone: 'blue', text: `${open} open appointments` },
  ]

  const recommendation = `Confirm they attend the next open appointment and book the assessment centre make-up before the ${(process.steps[process.current + 1]?.label ?? 'next stage').toLowerCase()} stage.`

  return { text, flags, recommendation }
}

export function greeting(): string[] {
  const open = openAppointments().length
  return [
    `Hi 👋 I'm the Harbourline Admissions Smart Assistant. Here's a quick snapshot of **${applicant.fullName}**:`,
    [
      `- ${field(applicant.personal, 'Age')} years old, lives in ${suburb()}, assigned to ${field(applicant.campus, 'Campus')}`,
      `- ATAR **${s.profile}**, entry assessment **${s.entryScore}**, pathway **${s.track}**`,
      `- Offer lapse process: the current stage is **${process.steps[process.current]!.label}**`,
      `- ${open ? `**${open} open appointments**` : 'No open appointments'} out of ${appointmentsState.list.length}`,
      `- Assessment centre: **incomplete**, waiting on a make-up session and an appeal`,
    ].join('\n'),
    'Ask me anything about this applicant: appointments, access plan, scores, course preferences, contact details and more.',
  ]
}

let lastQuestion = ''

interface Topic {
  match: RegExp
  answer: () => string
}

// Matching is case-insensitive, so "ATAR", "atar" and "Atar" all hit the same topic.
const topics: Topic[] = [
  {
    match: /summary|summarise|summarize|snapshot|overview|tell me about|everything|who is/i,
    answer: () =>
      [
        `**${applicant.fullName}** · Application no. ${applicant.personalNumber} · Student ID ${applicant.idNumber}`,
        `- **Personal:** ${field(applicant.personal, 'Age')} years old, preferred name ${field(applicant.personal, 'Preferred name')}, first in family: ${field(applicant.personal, 'First in family')}`,
        `- **Background:** born in ${field(applicant.origin, 'Country of birth')}, ${field(applicant.origin, 'Residency status').toLowerCase()} applicant, other citizenship ${field(applicant.origin, 'Other citizenships')}`,
        `- **Enrolment details:** ATAR ${s.profile}, entry assessment ${s.entryScore}, ${s.track}, offer date ${s.offerDate}`,
        `- **Offer lapse process:** ${process.steps[process.current]!.label}`,
        `- **Appointments:** ${openAppointments().length} open out of ${appointmentsState.list.length}`,
        `- **Course preferences:** ${goals.filter((g) => g.status === 'Accepted/placed').length} accepted/placed, ${goals.filter((g) => g.status === 'In assessment').length} in assessment`,
        `- **Assessment centre:** incomplete`,
      ].join('\n'),
  },
  {
    match: /appointment|interview|info session|portfolio|booked|invited|scheduled/i,
    answer: () => {
      const open = openAppointments()
      const onlyOpen = /open|pending|upcoming/i.test(lastQuestion)
      const lines = (onlyOpen ? open : appointmentsState.list).map(
        (x) => `- ${x.date} · **${x.name}** (${x.topic}) — ${appointmentsStatusLabel[x.status]}`,
      )
      return [
        `${firstName} has **${appointmentsState.list.length} appointments**, of which **${open.length} are open** (open / requested):`,
        ...lines,
        appointmentsState.hasBlocking ? '\nNote: there is a blocking appointment, so no new appointment can be added.' : '',
      ]
        .filter(Boolean)
        .join('\n')
    },
  },
  {
    match: /access|wellbeing|adjustment|disabilit|extra time|exam|special consideration|support|health/i,
    answer: () => {
      const g = medical.general.fields
      const groupLines = medical.groups.flatMap((grp) =>
        grp.fields.map((f) => `- ${f.label}: **${f.value}**`),
      )
      return [
        `${firstName}'s wellbeing & access plan is **${medical.profile}** (entered ${medical.general.enteredAt}).`,
        `- Approved by: **${field(g, 'Approved by')}**`,
        `- Adjustment codes: ${field(g, 'Adjustment codes')}`,
        ...groupLines,
      ].join('\n')
    },
  },
  {
    match: /lapse|process|withdraw|reminder|notice|stage/i,
    answer: () => {
      const lines = process.steps.map((step, i) => {
        const mark = i < process.current ? '✓' : i === process.current ? '→' : '○'
        return `- ${mark} ${i === process.current ? `**${step.label}**` : step.label}${step.date ? ` (${step.date})` : ''}`
      })
      return [
        `${firstName} is currently at the **${process.steps[process.current]!.label}** stage of the offer lapse process.`,
        ...lines,
        `Next stage: **${process.steps[process.current + 1]?.label ?? '-'}**.`,
      ].join('\n')
    },
  },
  {
    match: /assessment centre|assessment center|score|test|appeal|video/i,
    answer: () => {
      const zoom = assessmentZoomScores.map(
        (f) => `- ${f.label}: **${f.value ?? '-'}**${f.note ? ` ${f.note}` : ''}`,
      )
      const comp = assessmentComputerScores.map(
        (f) => `- ${f.label}: **${f.value ?? '-'}**${f.note ? ` ${f.note}` : ''}`,
      )
      return [
        `${firstName} attended the assessment centre on ${assessmentGeneral[0]!.value} and is **incomplete**.`,
        '**Video interview scores:**',
        ...zoom,
        '**Computer test scores:**',
        ...comp,
        assessmentNotes[0]!.text,
      ].join('\n')
    },
  },
  {
    match: /atar|entry assessment|rank|results|quality/i,
    answer: () =>
      `${firstName}'s ATAR is **${s.profile}**, with an entry assessment of **${s.entryScore}** (standardised **${enrolmentStatus.columns[4]![0]!.value}**).`,
  },
  {
    match: /course|preference|\boffers?\b(?!\s+(lapse|date))|placement|placed|accepted/i,
    answer: () => {
      const byStatus = goals.map((g) => `- **${g.goal}** — ${g.status}${g.season !== '-' ? ` (${g.season})` : ''}`)
      return [
        `${firstName} has **${goals.length} course preferences**:`,
        ...byStatus,
        `Current offer: **${allocations[0]!.activity}** (course code ${allocations[0]!.jobNumber}) — ${allocations[0]!.status}.`,
      ].join('\n')
    },
  },
  {
    match: /phone|contact|call|address|\blives?\b|suburb|street|postcode|parent|guardian|mother|father|mum|dad/i,
    answer: () => {
      const a = applicant.address
      return [
        `Contact details for ${firstName}:`,
        `- Phone: **${field(applicant.personal, 'Phone')}**`,
        `- Address: **${field(a, 'Apt')}/${field(a, 'Street no.')} ${field(a, 'Street')}, ${field(a, 'Suburb')} ${field(a, 'State')} ${field(a, 'Postcode')}**`,
        `- Parents / guardians: ${field(applicant.personal, 'Parent / guardian 1')} and ${field(applicant.personal, 'Parent / guardian 2')}`,
        `- Mailing addresses for appointment letters: ${applicant.mailingAddresses.length}`,
      ].join('\n')
    },
  },
  {
    match: /\bage\b|how old|born|birth|birthday/i,
    answer: () =>
      `${firstName} was born on **${field(applicant.personal, 'Date of birth')}** and is **${field(applicant.personal, 'Age')}** years old.`,
  },
  {
    match: /citizen|residen|domestic|international|country|arrived|background/i,
    answer: () =>
      `${firstName} was born in ${field(applicant.origin, 'Country of birth')}, is a **${field(applicant.origin, 'Residency status').toLowerCase()}** applicant with additional citizenship **${field(applicant.origin, 'Other citizenships')}** (arrived in Australia ${field(applicant.origin, 'Arrived in Australia')}).`,
  },
  {
    match: /enrol|campus|start|pathway|intake|offer date/i,
    answer: () =>
      `${firstName}'s offer date is **${s.offerDate}**, on the **${s.track}** pathway, through **${field(applicant.campus, 'Campus')}**.`,
  },
  {
    match: /education|school|year 12|subject|study score|vce|hsc/i,
    answer: () => {
      const all = educationRows.flat()
      const get = (l: string) => all.find((f) => f.label === l)?.value ?? '-'
      return `${firstName} studied at **${get('School')}** (${get('Level')}), taking **${get('Subjects')}**. Completion date: ${get('Completed')}.`
    },
  },
  {
    match: /scholarship|\bsat\b/i,
    answer: () =>
      `Scholarships: ${scholarshipFlags.map((f) => `${f.label} — **${f.done ? 'yes' : 'no'}**`).join(', ')}.`,
  },
  {
    match: /honours|research|summer|taster/i,
    answer: () =>
      `Honours programs: ${honoursFlags.map((f) => `${f.label} — **${f.done ? 'done' : 'not done'}**`).join(', ')}.`,
  },
]

export function answer(question: string): string {
  const q = question.trim()
  lastQuestion = q
  const hits = topics.filter((t) => t.match.test(q))
  if (hits.length) return hits.slice(0, 3).map((t) => t.answer()).join('\n\n')
  return [
    `I couldn't find anything in ${firstName}'s record that answers exactly that.`,
    'Try asking about appointments, the access plan, assessment centre scores, course preferences, the offer lapse process or contact details.',
  ].join('\n')
}

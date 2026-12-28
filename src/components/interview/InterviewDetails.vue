<script setup lang="ts">
// The applicant's details on the admissions interview page, under the band. Every row sits on one
// grid of 10 equal columns with the same gaps, so values line up down the page and it scans at a
// glance. Rows: the details (personal 4 | background 2 | registration 1 | more 2); indicators (2
// each); threshold scores 4 | the assessor's opinion 6; the assessment day (4 pairs of columns);
// access adjustments (the exam adjustments 4 | the adjustment codes — or "none" — 5, from column 5,
// under the background divider). Every item takes whole grid columns, never part of one.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import DvIcon from '@/components/forms/DvIcon.vue'
import { vFloatScroll } from '@/floatScroll'
import { applicant } from '@/data/mock'
import { ASSESSMENT_FIELDS, applicantAssessment } from '@/data/todayIntakeRule'

type Field = { label: string; value: string; info?: boolean; link?: boolean }
// The current program has the link to the ones in process beside it.
const CURRENT = 'Current course'
const groups: { title: string; cls: string; fields: Field[] }[] = [
  { title: 'Personal details', cls: 's-personal', fields: applicant.personal },
  { title: 'Background', cls: 's-origin', fields: applicant.origin },
  // Plain values here, not links.
  { title: 'Enrolment details', cls: 's-reg', fields: applicant.campus.map((f) => ({ ...f, link: false })) },
  {
    title: 'More details',
    cls: 's-more',
    fields: [
      { label: 'School', value: 'Merri Creek Secondary College' },
      { label: CURRENT, value: 'Science' },
    ],
  },
]


const quality = [
  { label: 'SES band', value: '7' },
  { label: 'Planning index', value: '3' },
  { label: 'Honours fit', value: 'Suitable' },
  { label: 'School years', value: '12' },
]
const assessor =
  'Presents himself clearly and explains his course choice well. Can struggle with time management under load, but persists and asks for help early. Average technical results'

// The assessment day: its scores (1–5); 16 of them, so 4 × 4.
const scores: [string, number][] = ASSESSMENT_FIELDS.map((f) => [f.label, applicantAssessment[f.key] ?? 0])

const exams = [
  { label: 'Extra time', value: '25%' },
  { label: 'Rest breaks', value: '10 min' },
  { label: 'Separate room', value: 'No' },
  { label: 'Lecture recordings', value: 'Yes' },
]
const props = defineProps<{ /** Show an applicant without adjustment codes. */ noCodes?: boolean }>()
const allCodes = ['AP-12', 'AP-31', 'EX-04', 'EX-09', 'LT-02', 'AP-17', 'EX-11', 'LT-05', 'AP-23', 'EX-02']
const codes = computed(() => (props.noCodes ? [] : allCodes))

// Indicators: the page shows the active ones (their end date not passed yet); "Full details" opens
// all of them in a table — name (a warning mark on the exceptional kinds), date (sortable, newest
// first), end date and status. Dates are kept relative to today, so the example stays current.
type IndStatus = 'approved' | 'rejected' | 'pending'
const STATUS: Record<IndStatus, string> = { approved: 'Approved', rejected: 'Not approved', pending: 'In progress' }
const TONE: Record<IndStatus, string> = { approved: 'green', rejected: 'red', pending: 'blue' }
// Exceptional is by the indicator's kind: e.g. a disciplinary inquiry.
const EXCEPTIONAL = new Set(['Academic integrity'])
const day = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const TODAY = day(0)
const allIndicators: { name: string; date: string; end: string; status: IndStatus; reason?: string }[] = [
  { name: 'Residence priority', date: day(-20), end: day(40), status: 'approved', reason: 'Access' },
  { name: 'International transfer', date: day(-6), end: day(120), status: 'pending' },
  { name: 'Academic integrity', date: day(-13), end: day(-1), status: 'rejected' },
  { name: 'Academic integrity', date: day(-363), end: day(365), status: 'approved' },
  { name: 'Missing documents', date: day(-363), end: day(180), status: 'approved' },
  { name: 'International transfer', date: day(-363), end: day(-30), status: 'approved' },
  { name: 'Residence priority', date: day(-363), end: day(-300), status: 'rejected' },
  { name: 'International transfer', date: day(-514), end: day(-400), status: 'pending' },
  { name: 'Fast track', date: day(-1033), end: day(-700), status: 'approved' },
]
const ended = (r: { end: string }) => r.end < TODAY
// The status as written on the page and in the table: with its reason when there is one ("Approved - Access").
const statusText = (r: { status: IndStatus; reason?: string }) => (r.reason ? `${STATUS[r.status]} - ${r.reason}` : STATUS[r.status])
// On the page: the active ones (not ended, not rejected) — approved and in process — newest first.
const indicators = computed(() =>
  allIndicators
    .filter((r) => !ended(r) && r.status !== 'rejected')
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((r) => ({ name: r.name, tag: statusText(r), tone: TONE[r.status] })),
)
const newestFirst = ref(true)
const sortedInds = computed(() =>
  [...allIndicators].sort((a, b) => (newestFirst.value ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))),
)
// The assessment day and the access adjustments fold (closed at first).
const open = ref({ scores: false, access: false })
const fmt = (iso: string) => iso.split('-').reverse().join('/')
const indsOpen = ref(false)
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') indsOpen.value = false
}

// Responsive: the most columns (10, 8, 6, 4, 2) at which no value is cut; checked again on every resize
// and when a section opens.
const root = ref<HTMLElement | null>(null)
const cut = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('dd, dt, .scores li, .ind')].some((e) => e.scrollWidth > e.clientWidth + 1)
function fit() {
  const el = root.value
  if (!el) return
  el.classList.remove('wrap')
  for (const c of [10, 8, 6, 4, 2]) {
    el.dataset.cols = String(c)
    if (!cut(el)) break
    // Even 2 columns cut something (a very narrow window): let the values wrap.
    if (c === 2) el.classList.add('wrap')
  }
  markLines(el)
}
// A group that wrapped to a new line: no vertical divider before it (it starts the line) and a
// horizontal one above it, across the row, as between the sections.
function markLines(el: HTMLElement) {
  el.style.setProperty('--row-w', `${el.querySelector('.row')?.clientWidth ?? 0}px`)
  for (const row of el.querySelectorAll<HTMLElement>('.row')) {
    const grps = [...row.querySelectorAll<HTMLElement>(':scope > .grp')]
    grps.forEach((g) => g.classList.remove('row-start', 'new-line', 'lower'))
    const tops = grps.map((g) => g.offsetTop)
    const firstTop = tops[0] ?? 0
    grps.forEach((g, i) => {
      // Every group on a lower line gets the space above; the one starting the line, the line too.
      if (tops[i]! > firstTop + 2) g.classList.add('lower')
      if (i > 0 && tops[i]! > tops[i - 1]! + 2) {
        g.classList.add('row-start')
        if (tops[i]! > firstTop + 2) g.classList.add('new-line')
      }
    })
  }
}
let ro: ResizeObserver | undefined
watch(open, () => nextTick(fit), { deep: true })
onMounted(() => {
  document.addEventListener('keydown', onKey)
  fit()
  ro = new ResizeObserver(() => fit())
  if (root.value) ro.observe(root.value)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  ro?.disconnect()
})
</script>

<template>
  <section ref="root" class="adet" data-cols="10" aria-label="Applicant details">
    <!-- Personal details 4 | background 2 | registration 1 | more 2 -->
    <div class="row">
      <div v-for="g in groups" :key="g.title" class="grp" :class="g.cls">
        <h4>{{ g.title }}</h4>
        <dl class="dc">
          <div v-for="f in g.fields" :key="f.label" class="f" :class="{ wide: f.label === CURRENT }">
            <dt>{{ f.label }}</dt>
            <div class="vrow">
              <dd :class="{ link: f.link }">
                {{ f.value }}
                <AppIcon v-if="f.info" name="info" :size="12" class="info" />
              </dd>
              <!-- Right beside the current program. -->
              <button v-if="f.label === CURRENT" type="button" class="more-link in-proc">
                Courses in selection
                <AppIcon name="arrow-right" :size="14" />
              </button>
            </div>
          </div>
        </dl>
      </div>
    </div>

    <!-- Indicators (the active ones) -->
    <div class="block">
      <header class="bh">
        <h3>Indicators</h3>
        <button type="button" class="more-link" @click="indsOpen = true">
          Full details
          <AppIcon name="arrow-right" :size="14" />
        </button>
      </header>
      <!-- On its own line under the title, so it never crowds it. -->
      <p class="bh-note">Only active indicators and ones awaiting approval are shown. Ended or unapproved indicators are in the full details.</p>
      <ul class="inds row">
        <li v-for="i in indicators" :key="i.name + i.tag" class="ind">
          <b>
            {{ i.name }}
            <DvIcon v-if="EXCEPTIONAL.has(i.name)" name="warning" :size="15" class="exc" data-hover-tip="Exceptional indicator" />
          </b>
          <span class="tag" :class="i.tone">{{ i.tag }}</span>
        </li>
      </ul>
    </div>

    <!-- Threshold scores 4 | the assessor's opinion 6 -->
    <div class="block row">
      <div class="grp s-qual">
        <h3>Quality data</h3>
        <dl class="dc">
<div v-for="q in quality" :key="q.label" class="f">
          <dt>{{ q.label }}</dt>
          <dd>{{ q.value }}</dd>
        </div>
</dl>
      </div>
      <div class="grp text s-op">
        <h3>Assessor notes</h3>
        <p>{{ assessor }}</p>
      </div>
    </div>

    <!-- The assessment day: 4 columns, each 2 grid columns wide -->
    <div class="block row">
      <button type="button" class="full fold" :aria-expanded="open.scores" @click="open.scores = !open.scores">
        <h3>Assessment centre</h3>
        <AppIcon name="chevron-down" :size="16" class="chev" :class="{ up: open.scores }" />
      </button>
      <ul v-if="open.scores" class="scores">
        <li v-for="[m, score] in scores" :key="m">
          <span>{{ m }}</span>
          <b>{{ score }}</b>
        </li>
      </ul>
    </div>

    <!-- Access adjustments: exam adjustments 4 | adjustment codes 5 (5 × 2), one value per grid column -->
    <div class="block row">
      <button type="button" class="full fold" :aria-expanded="open.access" @click="open.access = !open.access">
        <h3>Wellbeing & access plan</h3>
        <AppIcon name="chevron-down" :size="16" class="chev" :class="{ up: open.access }" />
      </button>
      <template v-if="open.access">
      <div class="grp s-body">
        <dl class="dc">
          <div v-for="b in exams" :key="b.label" class="f">
            <dt>{{ b.label }}</dt>
            <dd>{{ b.value }}</dd>
          </div>
        </dl>
      </div>
      <div class="grp s-secs">
        <dl v-if="codes.length" class="dc">
          <div v-for="(code, i) in codes" :key="i" class="f sec">
            <dt>Code {{ i + 1 }}</dt>
            <dd>{{ code }}</dd>
          </div>
        </dl>
        <div v-else class="f none">
          <dt>Adjustment codes</dt>
          <dd>No adjustment codes</dd>
        </div>
      </div>
      </template>
    </div>
  </section>

  <Teleport to="body">
    <div v-if="indsOpen" class="im-overlay ai-theme" @click.self="indsOpen = false">
      <div class="im-box" role="dialog" aria-modal="true" aria-labelledby="im-title">
        <header class="im-head">
          <h2 id="im-title">Indicators</h2>
          <button type="button" class="im-close" aria-label="Close" @click="indsOpen = false">
            <AppIcon name="close" :size="22" />
          </button>
        </header>
        <div v-float-scroll class="im-table">
          <table>
            <thead>
              <tr>
                <th>Indicator</th>
                <th :aria-sort="newestFirst ? 'descending' : 'ascending'">
                  <button type="button" class="sort" @click="newestFirst = !newestFirst">
                    Date
                    <AppIcon name="chevron-down" :size="16" class="chev" :class="{ up: !newestFirst }" />
                  </button>
                </th>
                <th>End date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in sortedInds" :key="i" :class="{ ended: ended(r) }">
                <td class="nm">
                  {{ r.name }}
                  <DvIcon v-if="EXCEPTIONAL.has(r.name)" name="warning" :size="16" class="exc" data-hover-tip="Exceptional indicator" />
                </td>
                <td>{{ fmt(r.date) }}</td>
                <td class="end">
                  {{ fmt(r.end) }}<span v-if="ended(r)" class="ended-tag">Ended</span>
                </td>
                <td><span class="st" :class="r.status">{{ statusText(r) }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* One grid for the whole section: 10 equal columns, one column gap, one row gap; each row's
   blocks take whole columns (subgrid), so every label and value starts on a shared line. */
.adet {
  --gap-x: 36px;
  --gap-y: 14px;
  display: flex;
  flex-direction: column;
  padding: 20px 30px 22px;
  background: var(--c-surface);
}
.row {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  column-gap: var(--gap-x);
  row-gap: var(--gap-y);
}
.grp {
  position: relative;
  display: grid;
  grid-template-columns: subgrid;
  align-content: start;
  row-gap: var(--gap-y);
  min-width: 0;
}
.grp > h3,
.grp > h4 {
  grid-column: 1 / -1;
}
/* A vertical divider in the gap before every group that doesn't start its line. */
.grp + .grp:not(.row-start)::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  inset-inline-start: calc(var(--gap-x) / -2);
  border-inline-start: 1px solid var(--c-divider);
}
.full {
  grid-column: 1 / -1;
}
.fold {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 4px;
}
.chev {
  color: var(--c-muted);
  transition: transform 0.15s;
}
.chev.up {
  transform: rotate(180deg);
}
/* Spans on the 10-column grid; when something would be cut, the grid drops to 8, 6 and 4 columns
   (data-cols, set by the script; 2 on a phone), the spans fit in and what doesn't fit wraps — a group that wrapped
   loses its vertical divider and gets a horizontal one above it, across the row (also set by the script). */
.row .grp.row-start::before {
  display: none;
}
.adet.wrap dd,
.adet.wrap dt,
.adet.wrap .ind b,
.adet.wrap .scores li span {
  white-space: normal;
}
.grp.lower {
  padding-top: var(--gap-y);
}
.grp.new-line::after {
  content: '';
  position: absolute;
  top: 0;
  inset-inline-start: 0;
  width: var(--row-w);
  border-top: 1px solid var(--c-divider);
}
.s-personal,
.s-qual,
.s-body {
  grid-column: span 4;
}
.s-origin {
  grid-column: span 2;
}
/* More details: 2 columns — its fields, and the link. */
.s-more {
  grid-column: span 2;
}
/* Registration: its two fields one above the other, in one column. */
.s-reg {
  grid-column: span 1;
}
/* More details: its fields one above the other; the current program across both columns, with the link beside it. */
.s-more .f {
  grid-column: 1;
}
.s-more .f.wide {
  grid-column: 1 / -1;
}
.vrow {
  display: flex;
  align-items: baseline;
  gap: 16px;
}
.vrow .in-proc {
  margin: 0;
}
.s-op {
  grid-column: span 6;
}
.s-secs {
  grid-column: 5 / span 5;
}
.adet:is([data-cols="8"], [data-cols="6"], [data-cols="4"]) .row {
  grid-template-columns: repeat(8, minmax(0, 1fr));
}
.adet:is([data-cols="8"], [data-cols="6"], [data-cols="4"]) .s-op {
  grid-column: span 4;
}
.adet:is([data-cols="8"], [data-cols="6"], [data-cols="4"]) .s-secs {
  grid-column: 1 / span 5;
}
.adet:is([data-cols="6"], [data-cols="4"]) .row {
  grid-template-columns: repeat(6, minmax(0, 1fr));
}
.adet:is([data-cols="6"], [data-cols="4"]) .s-op {
  grid-column: span 6;
}
.adet[data-cols="4"] .row {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.adet[data-cols="4"] .s-op {
  grid-column: span 4;
}
.adet[data-cols="4"] .s-secs {
  grid-column: 1 / span 4;
}
/* 2 columns (a phone-wide window): every group takes the full width, its values two to a line. */
.adet[data-cols="2"] .row {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.adet[data-cols="2"] :is(.s-personal, .s-origin, .s-more, .s-qual, .s-op, .s-body) {
  grid-column: span 2;
}
.adet[data-cols="2"] .s-secs {
  grid-column: 1 / span 2;
}
.adet[data-cols="2"] .grp.text p {
  grid-column: 1 / -1;
}
.adet[data-cols="2"] .scores li:nth-child(odd) {
  grid-column: 1;
}
.adet[data-cols="2"] .scores li:nth-child(even) {
  grid-column: 2;
}
/* A list's items sit straight on the group's grid. */
.dc {
  display: contents;
}
/* Each row after the first: a line, and the same space above and below. */
.block {
  padding-top: 18px;
  margin-top: 18px;
  border-top: 1px solid var(--c-divider);
}
.bh {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: var(--gap-y);
}

h3,
h4 {
  margin: 0;
  line-height: 20px;
}
/* Group / section titles: a step above the labels, bold, in the band's teal (not the status green) — three
   clear levels: title (teal, bold), label (grey), value (dark, bold, larger). */
h3,
h4 {
  font-size: 14px;
  font-weight: 700;
  color: #2f565c;
}
dl {
  margin: 0;
}
/* Labels: a size up from tiny and darker grey, so they read at a glance (the values stay the lead). */
dt {
  white-space: nowrap;
  margin-bottom: 2px;
  font-size: 13px;
  line-height: 18px;
  color: var(--c-muted-2);
}
dd {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
  color: var(--c-text);
  white-space: nowrap;
}
dd.link {
  color: var(--c-brand);
  cursor: pointer;
}
.f {
  min-width: 0;
}
.f.none dd {
  font-weight: 500;
  color: var(--c-muted-2);
}
.info {
  color: var(--c-primary);
}
.more-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--c-primary);
}
.bh-note {
  margin: calc(var(--gap-y) * -1 + 4px) 0 var(--gap-y);
  font-size: 12px;
  line-height: 18px;
  color: var(--c-muted);
}
.bh .more-link {
  margin-top: 0;
}

/* Indicators */
.inds {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ind {
  grid-column: span 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  height: 44px;
  padding: 0 14px;
  border-radius: 8px;
  background: #f3f6fb;
  font-size: 14px;
}
.ind b {
  font-weight: 600;
  white-space: nowrap;
}
.tag {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}
.tag.green {
  background: #e3f4e6;
  color: #2b7a3a;
}
.tag.red {
  background: #fde4e6;
  color: #c0293a;
}
.tag.blue {
  background: #e3f1ff;
  color: #1f63c7;
}
.tag.purple {
  background: #f0e4fb;
  color: #6b2a9a;
}
.ind .exc {
  display: inline-block;
  margin-inline-start: 6px;
  vertical-align: -3px;
  color: #e5383b;
}

/* The opinion: 4 whole columns of its 6 — a comfortable reading line that still ends on the grid. */
.grp.text p {
  grid-column: 1 / span 4;
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--c-text);
}

/* The assessment day: 4 × 4 (none alone), each item one grid column wide — the name and, at its far end, the
   score — on columns 1, 3, 5 and 7 (narrower: 1 and 4 at 6 columns, 1 and 3 at 4). */
.scores {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
  row-gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.scores li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--c-text);
}
.scores li:nth-child(4n + 1) {
  grid-column: 1;
}
.scores li:nth-child(4n + 2) {
  grid-column: 3;
}
.scores li:nth-child(4n + 3) {
  grid-column: 5;
}
.scores li:nth-child(4n + 4) {
  grid-column: 7;
}
.adet:is([data-cols="6"], [data-cols="4"]) .scores li:nth-child(odd) {
  grid-column: 1;
}
.adet:is([data-cols="6"], [data-cols="4"]) .scores li:nth-child(even) {
  grid-column: 4;
}
.adet[data-cols="4"] .scores li:nth-child(even) {
  grid-column: 3;
}
.scores li span {
  white-space: nowrap;
}
.scores b {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* The adjustment codes: one per grid column, 5 × 2. */
.sec dd {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.f.none {
  grid-column: 1 / -1;
}

/* The indicators' full list; the ones that ended are muted, with "Ended" by the end date. */
.im-table tr.ended td.nm,
.im-table tr.ended td.end {
  color: var(--c-muted-2);
}
.ended-tag {
  margin-inline-start: 8px;
  font-size: 12px;
  color: var(--c-muted);
}
.im-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(7, 25, 56, 0.35);
}
.im-box {
  width: 760px;
  max-width: calc(100vw - 40px);
  max-height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
  padding: 22px 26px 26px;
  border-radius: 14px;
  background: #fff;
  box-shadow: var(--shadow-popup);
}
.im-head {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}
.im-head h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--c-primary-dark);
}
.im-close {
  margin-inline-start: auto;
  color: var(--c-muted-2);
}
.im-table {
  min-height: 0;
  overflow: auto;
  border: 1px solid var(--c-divider);
  border-radius: 10px;
}
.im-table table {
  width: 100%;
  border-collapse: collapse;
}
.im-table th {
  position: sticky;
  top: 0;
  height: 44px;
  padding: 0 16px;
  background: #f5f7fb;
  border-bottom: 1px solid var(--c-divider);
  font-size: 13px;
  font-weight: 500;
  color: var(--c-muted-2);
  text-align: start;
}
.im-table td {
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid var(--c-divider);
  font-size: 14px;
  color: var(--c-text);
}
.im-table tr:last-child td {
  border-bottom: 0;
}
.im-table td.nm {
  font-weight: 600;
  white-space: nowrap;
}
.nm .exc,
.ind .exc {
  display: inline-block;
  margin-inline-start: 6px;
  vertical-align: -3px;
  color: #e5383b;
}
.sort {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--c-primary);
}
.st {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}
.st.approved {
  background: #e3f4e6;
  color: #2b7a3a;
}
.st.rejected {
  background: #fde4e6;
  color: #c0293a;
}
.st.pending {
  background: #e3f1ff;
  color: #1f63c7;
}
</style>

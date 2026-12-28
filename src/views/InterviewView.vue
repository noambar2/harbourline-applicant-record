<script setup lang="ts">
// "Admissions interview": the admissions interview screen. The applicant's band (as on the applicant
// page, in dark teal), then "Placement data" — one card:
//   left  — the interview notes (up to 6,000 characters), the record's date and time, and paging
//           between the applicant's interview records ("Record 10 of 10");
//   right — the placement fields in three columns: placement type, faculty, course ID (code / name
//           copy buttons on the last two) · approving body, intake, desk · offer round, forecast,
//           reason · placement status and the interviewer; "Run more matches" above, "Finish
//           interview" below.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import CircumstancesQuestionnaire from '@/components/interview/CircumstancesQuestionnaire.vue'
import TodayIntakeRule from '@/components/interview/TodayIntakeRule.vue'
import { sampleCircumstances, type Circumstances } from '@/components/interview/circumstances'
import { circumstancesFilled, hasAdjustmentCodes } from '@/stores/interviewDemo'
import AppIcon from '@/components/AppIcon.vue'
import DvIcon from '@/components/forms/DvIcon.vue'
import SearchSelect from '@/components/forms/SearchSelect.vue'
import ApplicantHeader from '@/components/applicant/ApplicantHeader.vue'
import InterviewDetails from '@/components/interview/InterviewDetails.vue'
import { applicant } from '@/data/mock'
import '@/components/forms/forms.css'
import {
  STREAMS,
  applicantAssessment,
  cohortOptions,
  conditionText,
  findTarget,
  forecastOptions,
  mainTargets,
  reasonOptions,
  subTotals,
  targetCatalog,
  targetLabel,
  todaysRule,
  type Condition,
  type Stream,
  type SubTarget,
} from '@/data/todayIntakeRule'

// The interview records (mock): the last one is open.
const records = [
  { date: '12/08/2026', time: '10:12:44', text: 'First interview. The applicant is interested in health courses; the Oral Health pathway was presented.' },
  { date: '14/10/2026', time: '09:41:10', text: '' },
]
const TOTAL = 10
const at = ref(records.length - 1)
const record = computed(() => records[at.value]!)
const recordNo = computed(() => TOTAL - (records.length - 1 - at.value))
const text = ref(record.value.text)
const MAX = 6000
function go(step: number) {
  const next = at.value + step
  if (next < 0 || next >= records.length) return
  at.value = next
  text.value = records[next]!.text
}

// Placement fields (mock values).
const placementTypeOptions = ['01 - Undergraduate placements', '02 - Pathways placements', '03 - Postgraduate placements']
const placementType = ref(placementTypeOptions[0]!)
const profession = { code: '789', name: 'Provisional study area' }
const target = ref('4410288')
const targetName = computed(() => findTarget(target.value)?.name ?? '')

// The selected program in today's intake rule of the stream (by placement type): where it appears —
// under a course group's main program (undergraduate) or a source program (postgraduate / pathways) —
// with its conditions and notes.
const streamOfType = (t: string): Stream => (t.startsWith('03') ? 'grad' : t.startsWith('02') ? 'prep' : 'ba')
const todays = computed(() => todaysRule(streamOfType(placementType.value)))
const subsOf = (d: NonNullable<typeof todays.value>) => mainTargets(d).flatMap((m) => m.subTargets)
// Picked from the rule's window: that very row (its conditions and notes).
const pickedId = ref('')
// Under several main programs: one still open for placement comes first.
const hit = computed(() => {
  const all = todays.value && target.value ? subsOf(todays.value).filter((x) => x.targetCode === target.value) : []
  return all.find((x) => x.id === pickedId.value) ?? all.find((x) => !x.disabled) ?? all[0]
})
// "Today's intake rule": a window with what a coordinator sees; a click on a placement program there
// comes back here with the program filled in.
const ruleOpen = ref(false)
function pickFromRule(s: SubTarget) {
  target.value = s.targetCode
  pickedId.value = s.id
  ruleOpen.value = false
}
// Closed for placement everywhere it appears today: grey at the bottom of the list, can't be
// picked; if it was already chosen, the interview can't be finished with it.
const closedCodes = computed(() => {
  const subs = todays.value ? subsOf(todays.value) : []
  const opened = new Set(subs.filter((x) => !x.disabled).map((x) => x.targetCode))
  return new Set(subs.filter((x) => x.disabled && !opened.has(x.targetCode)).map((x) => x.targetCode))
})
const targetOptions = computed(() => {
  const all = targetCatalog.map((t) => {
    const closed = closedCodes.value.has(t.code)
    return { value: t.code, label: targetLabel(t), disabled: closed, note: closed ? 'Closed for placement' : undefined }
  })
  return [...all.filter((o) => !o.disabled), ...all.filter((o) => o.disabled)]
})
// What the interviewer sees: only whether the program is in today's intake rule, and if so its
// conditions and notes. The conditions are checked against the applicant's entry score / ATAR
// (undergraduate) or assessment day scores (postgraduate), with a warning for the ones they don't
// meet (those first), so the interviewer doesn't have to check by hand.
const have: Record<string, number> = {
  entryScore: Number(applicant.summary.entryScore),
  atar: Number(applicant.summary.profile),
  ...applicantAssessment,
}
const meets = (c: Condition) => {
  const got = have[c.field]
  const want = Number(c.value)
  if (got == null || Number.isNaN(want)) return true
  switch (c.op) {
    case 'eq': return got === want
    case 'ne': return got !== want
    case 'gt': return got > want
    case 'gte': return got >= want
    case 'lt': return got < want
    case 'lte': return got <= want
    default: return true
  }
}
const conds = computed(() => hit.value?.conditions ?? [])
const unmet = computed(() => conds.value.filter((c) => !meets(c)))
const shownConds = computed(() => [...unmet.value, ...conds.value.filter((c) => meets(c))])
// Undergraduate: the program's quota (its total over the whole rule) is already used up, so placing here goes
// over it. Like an unmet condition it's only a warning — "Finish interview" isn't blocked.
const totals = computed(() => (todays.value && todays.value.stream === 'ba' ? subTotals(todays.value) : {}))
const isFull = (code: string) => {
  const t = totals.value[code]
  return !!t && t.quota > 0 && t.placed >= t.quota
}
const total = computed(() => totals.value[target.value])
const full = computed(() => isFull(target.value))
const warned = computed(() => full.value || unmet.value.length > 0)
// A note longer than two lines opens with "More".
const noteOpen = ref(false)
const LONG_NOTE = 110
watch(target, () => (noteOpen.value = false))

// "Run more matches" — in the mockup it moves the course ID to the next program, so every state of the
// message can be seen quickly: a program the applicant doesn't fit, one whose quota is full, one with both, one with a long note, one that isn't
// in today's intake rule, one that fits — then the rest of today's rule.
const matchCodes = computed(() => {
  const subs = todays.value ? subsOf(todays.value).filter((x) => !x.disabled) : []
  const unfit = (x: SubTarget) => x.conditions.some((c) => !meets(c))
  const bad = subs.find((x) => unfit(x) && !isFull(x.targetCode))
  const both = subs.find((x) => unfit(x) && isFull(x.targetCode))
  const filled = subs.find((x) => x !== bad && isFull(x.targetCode) && !unfit(x))
  const long = subs.find((x) => x.notes.length > LONG_NOTE)
  const outside = targetCatalog.find((t) => !closedCodes.value.has(t.code) && !subs.some((x) => x.targetCode === t.code))
  const good = subs.find((x) => x !== bad && x !== long && !isFull(x.targetCode) && x.conditions.length && !unfit(x))
  const first = [bad?.targetCode, filled?.targetCode, both?.targetCode, long?.targetCode, outside?.code, good?.targetCode].filter((c): c is string => !!c)
  return [...new Set([...first, ...subs.map((x) => x.targetCode)])]
})

const authorityOptions = ['311 - Course selection panel', '312 - Enrolments office', '401 - Dean of Students']
const authority = ref(authorityOptions[0]!)
const season = ref('')
const deskOptions = Object.values(STREAMS).map((d) => d.desk)
const desk = ref('')
const roundOptions = ['Round 1', 'Round 2', 'Round 3']
const round = ref('')
const forecast = ref('')
const reason = ref('')
type Status = 'planned' | 'waiting' | 'approved'
const status = ref<Status>('planned')
const STATUSES: { key: Status; label: string }[] = [
  { key: 'planned', label: 'Planned' },
  { key: 'waiting', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
]
const staff = ref('ADM_TST024')
const staffName = 'Sam Reid'

// "Finish interview" once the required fields are filled.
const tried = ref(false)
const missing = computed(() => ({
  placementType: !placementType.value,
  target: !target.value || !!hit.value?.disabled,
  reason: !reason.value,
  staff: !staff.value.trim(),
}))
const canFinish = computed(() => !Object.values(missing.value).some(Boolean))
const done = ref(false)
function finish() {
  tried.value = true
  if (canFinish.value) done.value = true
}

// Copy a code or a name, with a short "Copied" on the button.
const copied = ref('')
async function copy(key: string, value: string) {
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    /* clipboard unavailable in the mockup: still show the feedback */
  }
  copied.value = key
  setTimeout(() => (copied.value = ''), 1200)
}
// The personal circumstances questionnaire: filled (the answers) or not (a "Fill in" button). The mockup
// settings (the gear in the nav bar) choose which state to show; filling it in the drawer also makes
// it "filled".
const answers = ref<Circumstances | null>(circumstancesFilled.value ? sampleCircumstances() : null)
const city = applicant.address.find((a) => a.label === 'Suburb')?.value ?? ''
watch(circumstancesFilled, (v) => (answers.value = v ? sampleCircumstances() : null))
watch(answers, (f) => (circumstancesFilled.value = !!f))
onMounted(() => document.body.classList.add('ai-page'))
onBeforeUnmount(() => document.body.classList.remove('ai-page'))

// Each placement type starts the run from the top.
const cycle = ref(0)
watch(placementType, () => (cycle.value = 0))
const reran = ref(false)
function rerun() {
  const list = matchCodes.value
  if (list.length) target.value = list[cycle.value++ % list.length]!
  reran.value = true
  setTimeout(() => (reran.value = false), 1200)
}
</script>

<template>
  <ApplicantHeader dark />
  <InterviewDetails class="ai-theme" :no-codes="!hasAdjustmentCodes" />

  <main class="data ai-theme">
    <div class="data-head">
      <h2>Placement data</h2>
    </div>

    <section class="card" aria-label="Placement data">
      <!-- Left: the interview -->
      <div class="interview">
        <CircumstancesQuestionnaire v-model="answers" :city="city" />
        <label class="dv-field">
          <span class="dv-label">Interview notes</span>
          <textarea v-model="text" class="dv-input talk" :maxlength="MAX" rows="9" placeholder="Write up the interview here..." />
        </label>
        <div class="talk-meta">
          <span>Date: <b>{{ record.date }}</b></span>
          <span>Time: <b>{{ record.time }}</b></span>
          <span class="counter">{{ text.length }} / {{ MAX }}</span>
        </div>
        <div class="pager">
          <button type="button" class="pg" aria-label="Previous record" :disabled="at === 0" @click="go(-1)">
            <AppIcon name="chevron-left" :size="18" />
          </button>
          <span>Record <b>{{ recordNo }}</b> of {{ TOTAL }}</span>
          <button type="button" class="pg" aria-label="Next record" :disabled="at === records.length - 1" @click="go(1)">
            <AppIcon name="chevron-right" :size="18" />
          </button>
          <button type="button" class="link prev">Previous placements</button>
        </div>
      </div>

      <!-- Right: the placement -->
      <div class="placement">
        <div class="pl-head">
          <button v-if="todays" type="button" class="btn btn-soft sm today" @click="ruleOpen = true">
            <DvIcon name="calendar" :size="15" />
            View today's intake rule
          </button>
          <span v-else class="today-none"><DvIcon name="calendar" :size="15" />No intake rule today</span>
          <button type="button" class="link rerun" :class="{ spin: reran }" @click="rerun">
            <AppIcon name="refresh" :size="16" />
            Run more matches
          </button>
        </div>

        <div class="grid">
          <div class="dv-field">
            <span class="dv-label"><span class="req">Placement type</span></span>
            <SearchSelect v-model="placementType" :options="placementTypeOptions" :invalid="tried && missing.placementType" />
          </div>

          <div class="dv-field">
            <span class="dv-label">
              <span class="req">Faculty</span>
              <span class="copies">
                <button type="button" class="copy" @click="copy('pc', profession.code)">
                  <DvIcon name="copy" :size="12" />{{ copied === 'pc' ? 'Copied' : 'Code' }}
                </button>
                <button type="button" class="copy" @click="copy('pn', profession.name)">
                  <DvIcon name="copy" :size="12" />{{ copied === 'pn' ? 'Copied' : 'Name' }}
                </button>
              </span>
            </span>
            <span class="dv-input readonly ro">{{ profession.code }} - {{ profession.name }}</span>
          </div>

          <div class="dv-field">
            <span class="dv-label">
              <span class="req">Course ID</span>
              <span class="copies">
                <button type="button" class="copy" @click="copy('tc', target)">
                  <DvIcon name="copy" :size="12" />{{ copied === 'tc' ? 'Copied' : 'Code' }}
                </button>
                <button type="button" class="copy" @click="copy('tn', targetName)">
                  <DvIcon name="copy" :size="12" />{{ copied === 'tn' ? 'Copied' : 'Name' }}
                </button>
              </span>
            </span>
            <SearchSelect v-model="target" :options="targetOptions" placeholder="Choose a course..." :invalid="tried && missing.target" />
          </div>

          <!-- About the selected program, as a banner coloured by its state: green — in today's intake rule
               and the applicant fits; red — a condition isn't met (those first, in red, with the applicant's
               value) or the quota is full, a warning only; grey — not in today's rule. Then the conditions and the notes. -->
          <div v-if="todays && !hit" class="ban none" role="status">
            <AppIcon name="info" :size="16" class="ban-ico" />
            <b>This course isn't in today's intake rule</b>
          </div>
          <div v-else-if="hit?.disabled" class="ban none" role="status">
            <DvIcon name="block" :size="16" class="ban-ico" />
            <b>This course is closed for placement. Choose another course</b>
          </div>
          <div v-else-if="hit" class="ban" :class="warned ? 'bad' : 'good'" role="status">
            <DvIcon v-if="warned" name="warning" :size="16" class="ban-ico" />
            <AppIcon v-else name="check" :size="16" class="ban-ico" />
            <div class="ban-body">
              <b v-if="full" class="ban-line">The course quota is full - another placement will go over it</b>
              <b v-if="unmet.length" class="ban-line">The applicant doesn't meet {{ unmet.length }} of the course's {{ conds.length }} conditions in today's intake rule</b>
              <b v-if="!warned">The course is in today's intake rule{{ conds.length ? ', and the applicant is eligible' : '' }}</b>
              <span v-else class="ban-sub">Warning only, placement is still possible</span>
              <dl class="ban-d">
                <template v-if="full && total">
                  <dt>Placed / quota</dt>
                  <dd><span class="cchip x"><DvIcon name="warning" :size="11" />{{ total.placed }} / {{ total.quota }}</span></dd>
                </template>
                <dt>Eligibility</dt>
                <dd class="chips">
                  <span v-for="c in shownConds" :key="c.id" class="cchip" :class="{ x: unmet.includes(c) }">
                    <DvIcon v-if="unmet.includes(c)" name="warning" :size="11" />
                    {{ conditionText(c) }}<span v-if="unmet.includes(c)"> · applicant has {{ have[c.field] }}</span>
                  </span>
                  <span v-if="!shownConds.length" class="none-txt">None</span>
                </dd>
                <dt>Notes</dt>
                <dd>
                  <span v-if="!hit.notes" class="none-txt">None</span>
                  <span v-else class="note" :class="{ clamp: hit.notes.length > LONG_NOTE && !noteOpen }">{{ hit.notes }}</span>
                  <button v-if="hit.notes.length > LONG_NOTE" type="button" class="more" @click="noteOpen = !noteOpen">
                    {{ noteOpen ? 'Less' : 'More' }}
                  </button>
                </dd>
              </dl>
            </div>
          </div>

          <div class="dv-field">
            <span class="dv-label">Approving body</span>
            <SearchSelect v-model="authority" :options="authorityOptions" />
          </div>
          <div class="dv-field">
            <span class="dv-label">Intake</span>
            <SearchSelect v-model="season" :options="cohortOptions" placeholder="Click to choose" />
          </div>
          <div class="dv-field">
            <span class="dv-label">Desk</span>
            <SearchSelect v-model="desk" :options="deskOptions" placeholder="Click to choose" />
          </div>

          <div class="dv-field">
            <span class="dv-label">Offer round</span>
            <SearchSelect v-model="round" :options="roundOptions" placeholder="Click to choose" />
          </div>
          <div class="dv-field">
            <span class="dv-label">Forecast</span>
            <SearchSelect v-model="forecast" :options="forecastOptions" placeholder="Click to choose" />
          </div>
          <div class="dv-field">
            <span class="dv-label"><span class="req">Reason</span></span>
            <SearchSelect v-model="reason" :options="reasonOptions" placeholder="Click to choose" :invalid="tried && missing.reason" />
          </div>

          <div class="dv-field">
            <span id="st-lbl" class="dv-label"><span class="req">Placement status</span></span>
            <div class="seg" role="radiogroup" aria-labelledby="st-lbl">
              <button
                v-for="s in STATUSES"
                :key="s.key"
                type="button"
                role="radio"
                :aria-checked="status === s.key"
                :class="{ on: status === s.key }"
                @click="status = s.key"
              >
                {{ s.label }}
              </button>
            </div>
          </div>
          <div class="dv-field staff">
            <span class="dv-label"><span class="req">Interviewer</span></span>
            <div class="staff-row">
              <input v-model="staff" class="dv-input" :class="{ invalid: tried && missing.staff }" />
              <span class="staff-name">{{ staffName }}</span>
            </div>
          </div>
        </div>

        <div class="pl-foot">
          <p v-if="done" class="ok-msg"><AppIcon name="check" :size="15" />Interview finished and the placement was saved</p>
          <p v-else-if="tried && !canFinish" class="err">Fill in the marked required fields</p>
          <button type="button" class="btn btn-primary finish" :class="{ blocked: !canFinish }" :aria-disabled="!canFinish" @click="finish">
            Finish interview
          </button>
        </div>
      </div>
    </section>
    <TodayIntakeRule v-if="ruleOpen && todays" :d="todays" @close="ruleOpen = false" @pick="pickFromRule" />
  </main>
</template>

<style scoped>
/* As the data area of the applicant page. */
.data {
  padding: 30px;
}
.data-head {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}
/* A page title. */
h2 {
  font-size: 24px;
  font-weight: 500;
  letter-spacing: -0.48px;
  color: var(--c-primary-dark);
}
/* The card: the interview on the left, the placement on the right. */
.card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.9fr);
  gap: 32px;
  padding: 22px 24px;
  border-radius: 10px;
  background: #fff;
}
.interview {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-inline-end: 32px;
  border-inline-end: 1px solid var(--c-divider);
}
.talk {
  min-height: 210px;
  resize: vertical;
  line-height: 1.6;
}
.talk-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: var(--c-muted-2);
}
.talk-meta b {
  font-weight: 600;
  color: var(--c-text);
}
.counter {
  margin-inline-start: auto;
  font-variant-numeric: tabular-nums;
}
.pager {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--c-muted-2);
}
.pager b {
  color: var(--c-text);
}
.pg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: var(--c-primary);
}
.pg:hover:not(:disabled) {
  background: var(--c-primary-soft);
}
.pg:disabled {
  color: #c4c9d6;
  cursor: default;
}
.link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--c-primary);
}
.link:hover {
  text-decoration: underline;
}
.prev {
  margin-inline-start: auto;
}

.placement {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.pl-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.today {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
}
/* No intake rule today: the same place and size, but plainly not a button. */
.today-none {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border: 1px dashed #c9d0e0;
  border-radius: 16px;
  font-size: 13px;
  color: var(--c-muted-2);
}
.rerun.spin :deep(svg) {
  animation: spin 0.8s linear;
}
@keyframes spin {
  to {
    transform: rotate(-360deg);
  }
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px 18px;
  align-items: start;
}
.dv-label {
  display: flex;
  align-items: center;
}
/* The banner about the selected target, across the grid under its row, coloured by its state. */
.ban {
  grid-column: 1 / -1;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: -4px;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 13px;
}
.ban b {
  font-weight: 600;
}
.ban-line {
  display: block;
}
.ban-sub {
  font-size: 12px;
}
.ban.good {
  background: #e3f6ec;
  color: #0a6b0a;
}
.ban.bad {
  background: #ffe8e3;
  color: #b3301a;
}
.ban.none {
  align-items: center;
  background: #f0f3f9;
  color: var(--c-muted-2);
}
.ban-ico {
  flex-shrink: 0;
  margin-top: 1px;
}
.ban-body {
  flex: 1;
  min-width: 0;
}
/* Eligibility / notes: a label column and the values; sets of conditions one under the other. */
.ban-d {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 6px 12px;
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--c-text);
}
.ban-d + .ban-d {
  padding-top: 8px;
  border-top: 1px solid rgba(7, 25, 56, 0.08);
}
.ban-d dt {
  padding-top: 2px;
  color: var(--c-muted-2);
}
.ban-d dd {
  margin: 0;
  min-width: 0;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.cchip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 8px;
  border: 1px solid #d6deef;
  border-radius: 10px;
  background: #fff;
  font-size: 12px;
  line-height: 20px;
  color: var(--c-text);
}
.cchip.x {
  border-color: #f0a898;
  color: #b3301a;
  font-weight: 600;
}
.note {
  line-height: 1.6;
}
.note.clamp {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.more {
  margin-top: 2px;
  font-size: 12px;
  font-weight: 600;
  color: var(--c-primary);
}
.none-txt {
  color: var(--c-muted);
}
.copies {
  display: inline-flex;
  gap: 8px;
  margin-inline-start: auto;
}
.copy {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: var(--c-primary);
}
.copy:hover {
  text-decoration: underline;
}
.ro {
  display: flex;
  align-items: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* Placement status: a segmented toggle — the chosen one is a raised white pill. */
.seg {
  display: flex;
  align-self: flex-start;
  padding: 2px;
  border-radius: 16px;
  background: #e9eef7;
}
.seg button {
  height: 28px;
  padding: 0 16px;
  border-radius: 14px;
  font-size: 13px;
  color: var(--c-muted-2);
}
.seg button.on {
  background: #fff;
  color: var(--c-primary);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(7, 25, 56, 0.12);
}
.staff {
  grid-column: span 2;
}
.staff-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.staff-row .dv-input {
  flex: 0 1 50%;
}
.staff-name {
  font-size: 14px;
  color: var(--c-muted-2);
}
.pl-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 22px;
}
.finish {
  margin-inline-start: auto;
  min-width: 130px;
}
.finish.blocked {
  background: #c9d3ec;
  box-shadow: none;
  cursor: not-allowed;
}
.err {
  font-size: 13px;
  color: var(--c-danger);
}
.ok-msg {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #0a7d0a;
}
</style>

<style>
/* This page's action blue. The side drawer opens on the body, so it takes it from the page's mark. */
.ai-theme,
body.ai-page .dr-overlay {
  --c-primary: #2f6eff;
  --c-primary-soft: #eaf0ff;
}
.ai-theme .btn-primary:hover,
body.ai-page .dr-overlay .btn-primary:hover {
  background: #1f58e0;
}
.ai-theme .btn-soft:hover,
body.ai-page .dr-overlay .btn-soft:hover {
  background: #dbe6ff;
}
</style>

<script setup lang="ts">
// Today's intake rule as an admissions coordinator reads it: the desk and its lead, the course
// groups (each opening to its main programs) and the programs outside them, every main program
// opening to its placement programs — with the conditions and, in the bachelor's stream, placed /
// quota as the program's total over the whole rule — then the anchor dates, the notes and the
// lead's signature. A click on a placement program picks it (the interview page fills it in).
import { computed, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import DvIcon from '@/components/forms/DvIcon.vue'
import NoteLine from '@/components/forms/NoteLine.vue'
import { vFloatScroll } from '@/floatScroll'
import {
  STREAMS,
  conditionText,
  findTarget,
  fmtDate,
  fmtDateDay,
  mainTargets,
  ownerCards,
  quotaState,
  subTotals,
  weekday,
  type AnchorDate,
  type IntakeRule,
  type MainTarget,
  type SubTarget,
} from '@/data/todayIntakeRule'

const props = defineProps<{ d: IntakeRule }>()
const emit = defineEmits<{ pick: [s: SubTarget] }>()

const stream = computed(() => props.d.stream)
const owner = computed(() => ownerCards[props.d.owner])

// Opening a group (or a program) on its own closes the others, and a group opens with its first
// program showing; closing one leaves the rest as they are. "Expand all" / "Collapse all" open or
// close every group with all its programs (and separately, every program outside the groups).
const firstTarget = (id: string) => props.d.baskets.find((b) => b.id === id)?.targets[0]?.id
const openBaskets = ref<string[]>(props.d.baskets[0] ? [props.d.baskets[0].id] : [])
const openTargets = ref<string[]>(openBaskets.value.map(firstTarget).filter((x): x is string => !!x))
const openRests = ref<string[]>(props.d.rest[0] ? [props.d.rest[0].id] : [])
// The one program outside the groups the reader opened (highlighted in blue). Opening all
// highlights none, so the page doesn't turn all blue.
const focusedRest = ref<string | null>(openRests.value[0] ?? null)

function toggleBasket(id: string) {
  if (openBaskets.value.includes(id)) {
    openBaskets.value = openBaskets.value.filter((x) => x !== id)
    return
  }
  openBaskets.value = [id]
  const first = firstTarget(id)
  openTargets.value = first ? [first] : []
}
function toggleTarget(id: string) {
  openTargets.value = openTargets.value.includes(id) ? openTargets.value.filter((x) => x !== id) : [id]
}
function toggleRest(id: string) {
  const closing = openRests.value.includes(id)
  openRests.value = closing ? openRests.value.filter((x) => x !== id) : [id]
  focusedRest.value = closing ? (focusedRest.value === id ? null : focusedRest.value) : id
}
function expandBaskets(open: boolean) {
  openBaskets.value = open ? props.d.baskets.map((b) => b.id) : []
  openTargets.value = open ? props.d.baskets.flatMap((b) => b.targets.map((t) => t.id)) : []
}
function expandRest(open: boolean) {
  openRests.value = open ? props.d.rest.map((t) => t.id) : []
  focusedRest.value = null
}
// The open / close all buttons show a green check for a moment: what they opened may be off screen,
// or open already, so without it nothing seems to have happened.
type Bulk = 'baskets-open' | 'baskets-close' | 'rest-open' | 'rest-close'
const done = ref<Bulk | null>(null)
let doneTimer = 0
function bulk(b: Bulk) {
  if (b.startsWith('baskets')) expandBaskets(b === 'baskets-open')
  else expandRest(b === 'rest-open')
  done.value = b
  clearTimeout(doneTimer)
  doneTimer = window.setTimeout(() => (done.value = null), 1800)
}

// The lists: the groups' programs open by `openTargets`, the ones outside by `openRests`.
const isOpen = (t: MainTarget, rest: boolean) => (rest ? openRests.value : openTargets.value).includes(t.id)
const toggle = (t: MainTarget, rest: boolean) => (rest ? toggleRest(t.id) : toggleTarget(t.id))

// The placement programs' columns, by stream: bachelor's — placed / quota and the conditions;
// graduate — every placement detail, only not the quota; pathways — the quota (the number alone).
type Col = { key: 'target' | 'quantity' | 'season' | 'conditions' | 'followUp' | 'base' | 'whoCanPlace'; label: string; width: string }
const cols = computed<Col[]>(() =>
  stream.value === 'grad'
    ? [
        { key: 'target', label: 'Placement course · Faculty', width: '23%' },
        { key: 'season', label: 'Season', width: '9%' },
        { key: 'conditions', label: 'Eligibility', width: '25%' },
        { key: 'followUp', label: 'Follow-up', width: '12%' },
        { key: 'base', label: 'Session', width: '11%' },
        { key: 'whoCanPlace', label: 'Who can place', width: '14%' },
      ]
    : stream.value === 'prep'
      ? [
          { key: 'target', label: 'Placement course · Faculty', width: '54%' },
          { key: 'quantity', label: 'Quota', width: '12%' },
        ]
      : [
          { key: 'target', label: 'Placement course · Faculty', width: '40%' },
          { key: 'quantity', label: 'Placed / quota', width: '10%' },
          { key: 'conditions', label: 'Eligibility', width: '28%' },
        ],
)
// A closed one is grey, at the bottom of its list.
const rows = (t: MainTarget) => [...t.subTargets].sort((a, b) => Number(!!a.disabled) - Number(!!b.disabled))
// Bachelor's: the sums of the program over the whole rule, the same in each row of it.
const sums = computed(() => (stream.value === 'ba' ? subTotals(props.d) : undefined))
const placed = (s: SubTarget) => sums.value?.[s.targetCode]?.placed ?? 0
const quota = (s: SubTarget) => sums.value?.[s.targetCode]?.quota ?? 0
const state = (s: SubTarget) => quotaState(placed(s), quota(s))

// The anchor dates: a row per faculty with its first and last day and how many days it is, by the
// first day. dd/mm/yy, the only place with a short year: the dates stand out more.
const shortDate = (iso: string) => (iso ? fmtDate(iso, '/').replace(/\d\d(\d\d)$/, '$1') : '')
const length = (a: AnchorDate) => {
  const n = (Date.parse(a.to) - Date.parse(a.from)) / 86400000 + 1
  return n === 1 ? '1 day' : `${n} days`
}
const anchors = computed(() => [...props.d.anchors].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to)))
</script>

<template>
  <div class="dv-page regular-page">
    <div class="dv-title-row head">
      <h3 class="dv-title">{{ d.name }}</h3>
      <!-- No actions for a coordinator, so the desk and its lead take the far end of the row. -->
      <div class="dv-meta">
        <span>{{ d.desk }}</span>
        <span>Lead {{ d.owner }}</span>
      </div>
    </div>

    <div class="summary">
      <!-- The section title and the open / close all buttons, on one line -->
      <div class="summary-head">
        <div class="section-title">
          <h2>{{ stream === 'ba' ? 'Course groups and courses' : 'Courses' }}</h2>
          <span v-if="stream === 'ba'" class="kpis">{{ d.baskets.length }} groups · {{ mainTargets(d).length - d.rest.length }} main courses</span>
          <span v-else class="kpis">{{ d.rest.length }} source courses</span>
        </div>
        <div v-if="d.baskets.length" class="bulk">
          <button type="button" class="dv-link bulk-btn" :class="{ done: done === 'baskets-open' }" @click="bulk('baskets-open')">
            <AppIcon :key="`baskets-open-${done === 'baskets-open'}`" :name="done === 'baskets-open' ? 'check' : 'unfold-more'" :size="16" />
            Expand all groups
          </button>
          <button type="button" class="dv-link bulk-btn" :class="{ done: done === 'baskets-close' }" @click="bulk('baskets-close')">
            <AppIcon :key="`baskets-close-${done === 'baskets-close'}`" :name="done === 'baskets-close' ? 'check' : 'unfold-less'" :size="16" />
            Collapse all groups
          </button>
        </div>
      </div>

      <!-- A list of main programs: a group's, or the ones outside the groups. -->
      <template v-for="list in [...d.baskets.map((b, i) => ({ basket: b, index: i, targets: b.targets })), { basket: null, index: -1, targets: d.rest }]" :key="list.basket?.id ?? 'rest'">
        <component
          :is="list.basket ? 'section' : 'div'"
          :class="list.basket ? ['sb', { open: openBaskets.includes(list.basket.id), focused: openBaskets.includes(list.basket.id) }] : 'dv-card extras'"
        >
          <!-- A course group: "Group N" as a tag on the card's top edge, and its header row -->
          <template v-if="list.basket">
            <span class="level">Group {{ list.index + 1 }}</span>
            <div
              class="sb-head sum-grid"
              role="button"
              tabindex="0"
              :aria-expanded="openBaskets.includes(list.basket.id)"
              @click="toggleBasket(list.basket.id)"
              @keydown.enter.self="toggleBasket(list.basket.id)"
            >
              <div class="sb-name">
                <div class="title-line">
                  <h2>{{ list.basket.name }}</h2>
                  <span class="count-tag">{{ list.targets.length === 1 ? '1 main course' : `${list.targets.length} main courses` }}</span>
                </div>
                <NoteLine v-if="list.basket.notes" :text="list.basket.notes" @click.stop />
              </div>
              <AppIcon :name="openBaskets.includes(list.basket.id) ? 'chevron-up' : 'chevron-down'" :size="22" class="sum-chev" />
            </div>
            <p v-if="openBaskets.includes(list.basket.id) && list.targets.length" class="sub-title">Main courses</p>
          </template>
          <!-- The programs outside the groups: the section's title and its own open / close all -->
          <div v-else class="sec-head">
            <h3>{{ STREAMS[stream].sourcesTitle }}</h3>
            <span v-if="d.rest.length" class="sec-acts">
              <button type="button" class="dv-link bulk-btn" :class="{ done: done === 'rest-open' }" @click="bulk('rest-open')">
                <AppIcon :key="`rest-open-${done === 'rest-open'}`" :name="done === 'rest-open' ? 'check' : 'unfold-more'" :size="16" />
                Expand all courses
              </button>
              <button type="button" class="dv-link bulk-btn" :class="{ done: done === 'rest-close' }" @click="bulk('rest-close')">
                <AppIcon :key="`rest-close-${done === 'rest-close'}`" :name="done === 'rest-close' ? 'check' : 'unfold-less'" :size="16" />
                Collapse all courses
              </button>
            </span>
          </div>

          <div v-if="!list.basket || openBaskets.includes(list.basket.id)" :class="list.basket ? 'sb-body' : 'rest-list'">
            <!-- A main program: its row, and when open its placement programs as a table -->
            <div
              v-for="t in list.targets"
              :key="t.id"
              class="tr"
              :class="{ open: isOpen(t, !list.basket), focused: !list.basket && isOpen(t, true) && focusedRest === t.id }"
            >
              <div
                class="row sum-grid"
                role="button"
                tabindex="0"
                :aria-expanded="isOpen(t, !list.basket)"
                @click="toggle(t, !list.basket)"
                @keydown.enter.self="toggle(t, !list.basket)"
              >
                <div class="name">
                  <h4>
                    <span class="nm">{{ findTarget(t.targetCode)?.name }}</span>
                    <small>{{ t.targetCode }}</small>
                  </h4>
                  <NoteLine v-if="t.notes" :text="t.notes" @click.stop />
                </div>
                <dl class="sum-stat">
                  <dt>Faculty</dt>
                  <dd>{{ findTarget(t.targetCode)?.profession }}<span class="code">{{ findTarget(t.targetCode)?.professionCode }}</span></dd>
                </dl>
                <dl v-if="stream === 'grad'" class="sum-stat">
                  <dt>Intake type</dt>
                  <dd>{{ t.placementType || '-' }}</dd>
                </dl>
                <span v-else />
                <dl class="sum-stat"><dt>Transfer target</dt><dd>{{ t.transferTarget || '-' }}</dd></dl>
                <span />
                <span class="count-slot">
                  <span v-if="t.subTargets.length" class="count-tag">{{ t.subTargets.length }} placement {{ t.subTargets.length === 1 ? 'course' : 'courses' }}</span>
                  <span v-else class="count-tag warn"><DvIcon name="warning" :size="12" />0 placement courses</span>
                </span>
                <AppIcon :name="isOpen(t, !list.basket) ? 'chevron-up' : 'chevron-down'" :size="20" class="sum-chev" />
              </div>

              <div v-if="isOpen(t, !list.basket)" class="subs">
                <div v-if="t.subTargets.length" v-float-scroll class="st-card">
                  <table class="dv-table subs-table">
                    <colgroup>
                      <col v-for="c in cols" :key="c.key" :style="{ width: c.width }" />
                      <col class="act-col" />
                    </colgroup>
                    <thead>
                      <tr>
                        <th
                          v-for="c in cols"
                          :key="c.key"
                          :class="{ quota: c.key === 'quantity' }"
                          :data-hover-tip="c.key === 'quantity' && sums ? 'Total for the course, across all groups and Other confirmed' : undefined"
                        >
                          {{ c.label }}
                        </th>
                        <th aria-label="Actions" />
                      </tr>
                    </thead>
                    <tbody v-for="s in rows(t)" :key="s.id" class="item" :class="{ closed: s.disabled, pick: !s.disabled }" @click="!s.disabled && emit('pick', s)">
                      <tr :class="{ 'has-note': !!s.notes }">
                        <td v-for="c in cols" :key="c.key" :class="{ quota: c.key === 'quantity' }">
                          <template v-if="c.key === 'target'">
                            <span class="t-name" :class="{ keep: s.disabled }"
                              ><span :class="{ faded: s.disabled }">{{ findTarget(s.targetCode)?.name ?? s.targetCode }}</span
                              ><span v-if="s.disabled" class="closed-tag">Closed</span></span
                            >
                            <span class="t-prof">{{ findTarget(s.targetCode)?.profession }} · {{ findTarget(s.targetCode)?.professionCode }}</span>
                          </template>
                          <template v-else-if="c.key === 'conditions'">
                            <span v-if="s.conditions.length" class="chips">
                              <span v-for="cd in s.conditions" :key="cd.id" class="chip">{{ conditionText(cd) }}</span>
                            </span>
                            <span v-else>-</span>
                          </template>
                          <template v-else-if="c.key === 'quantity' && sums">
                            <span class="q-fig" :class="state(s)"
                              ><DvIcon v-if="state(s) === 'over'" name="warning" :size="13" class="over-ico" /><b>{{ placed(s) }}</b> / {{ quota(s) }}</span
                            >
                            <span class="q-meter" :class="state(s)">
                              <span :style="{ width: `${Math.min(100, (placed(s) / (quota(s) || 1)) * 100)}%` }" />
                            </span>
                          </template>
                          <b v-else-if="c.key === 'quantity'" class="qty">{{ s.quantity }}</b>
                          <template v-else-if="s[c.key]">{{ s[c.key] }}</template>
                          <span v-else class="empty">—</span>
                        </td>
                        <!-- The click bubbles to the row. -->
                        <td class="c-act">
                          <button v-if="!s.disabled" type="button" class="pick-btn" :aria-label="`Choose ${findTarget(s.targetCode)?.name ?? ''}`">
                            Choose course<AppIcon name="chevron-right" :size="16" />
                          </button>
                        </td>
                      </tr>
                      <tr v-if="s.notes" class="note-row">
                        <td :colspan="cols.length + 1"><NoteLine :text="s.notes" label="Notes:" wrap /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p v-else class="no-subs">
                  <DvIcon name="warning" :size="14" />
                  No placement courses set up for this course
                </p>
              </div>
            </div>
          </div>

          <!-- Key dates and notes & guidelines side by side, under the programs outside the groups -->
          <div v-if="!list.basket" class="pair">
            <section>
              <div class="dv-section-head">
                <h3>Key dates</h3>
                <small>Fixed date ranges per faculty</small>
              </div>
              <div v-if="anchors.length" class="frame at" role="table" aria-label="Key dates">
                <!-- Above the scroller and not sticky in it: scrolled rows showed a few pixels past a sticky one. -->
                <div class="at-row at-head" role="row">
                  <span role="columnheader">Faculty</span>
                  <span role="columnheader">From</span>
                  <span role="columnheader">To</span>
                  <span role="columnheader">Length</span>
                </div>
                <div v-float-scroll class="at-rows" role="rowgroup">
                  <div v-for="a in anchors" :key="a.id" class="at-row" role="row">
                    <span class="unit" role="cell">{{ a.title }}</span>
                    <span role="cell"><b>{{ shortDate(a.from) }}</b><small>{{ weekday(a.from) }}</small></span>
                    <span role="cell"><b>{{ shortDate(a.to) }}</b><small>{{ weekday(a.to) }}</small></span>
                    <span role="cell" class="len">{{ length(a) }}</span>
                  </div>
                </div>
              </div>
              <p v-else class="none">No key dates set</p>
            </section>
            <section>
              <div class="dv-section-head">
                <h3>Notes & guidelines</h3>
                <small>Key points, guidelines and general notes for the intake rule</small>
              </div>
              <div v-if="d.guidelines.length" class="frame">
                <div v-float-scroll class="notes">
                  <ul class="g-list">
                    <li v-for="g in d.guidelines" :key="g.id" class="g-item">
                      <h4>{{ g.title }}</h4>
                      <p>{{ g.text }}</p>
                    </li>
                  </ul>
                </div>
              </div>
              <p v-else class="none">No notes or guidelines added</p>
            </section>
          </div>
        </component>
      </template>
    </div>

    <!-- The desk lead's signature, at the far end like a signed document. -->
    <footer class="signature">
      <b>{{ owner?.title }} {{ d.owner }}</b>
      <span class="sig-meta">{{ owner?.role }}<template v-if="owner"> · Employee no. {{ owner.pn }}</template></span>
      <span class="sig-line" />
      <span class="sig-when">Last edited {{ fmtDateDay(d.updatedAt) }} · {{ d.updatedTime }} by {{ d.updatedBy }}</span>
    </footer>
  </div>
</template>

<style scoped>
.regular-page {
  padding: 20px 24px 28px;
}
.head {
  margin-bottom: 4px;
}
.summary {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
/* The section title, and open / close every group at once at the far end above the list. */
.summary-head {
  display: flex;
  align-items: baseline;
  gap: 16px;
  margin: 12px 0 0;
}
.section-title {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.section-title h2 {
  font-size: 20px;
  font-weight: 500;
  color: var(--c-primary-dark);
}
.kpis {
  font-size: 13px;
  color: var(--c-muted);
}
.bulk {
  display: flex;
  gap: 16px;
  margin-inline-start: auto;
}
.sec-acts {
  display: flex;
  align-items: center;
  gap: 16px;
}
.bulk-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s;
}
.bulk-btn:hover {
  text-decoration: underline;
}
.bulk-btn.done {
  color: #0a7d0a;
  text-decoration: none;
}
.bulk-btn.done :deep(svg) {
  animation: bulk-done 0.3s ease-out;
}
@keyframes bulk-done {
  from {
    opacity: 0;
    transform: scale(0.3);
  }
  60% {
    transform: scale(1.25);
  }
}
@media (prefers-reduced-motion: reduce) {
  .bulk-btn.done :deep(svg) {
    animation: none;
  }
}

/* A course group: a white card whose header row carries a "Group N" tag; the one the reader opened
   turns light blue with a soft blue frame, its programs inside in white cards. */
.sb {
  position: relative;
  margin-top: 6px;
  background: #fff;
  border: 1px solid var(--c-border-2);
  border-radius: 10px;
  transition: background 0.15s, border-color 0.15s;
}
.sb.focused {
  background: #eef3fe;
  border-color: #9db8f2;
  box-shadow: 0 0 0 1px #9db8f2;
}
.sb-head {
  padding-block: 16px 14px;
  border-radius: 9px;
  cursor: pointer;
  outline: none;
}
.sb:not(.focused) .sb-head:hover {
  background: #f8faff;
}
.sb-head:focus-visible {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
/* The programs inside line up with the header's columns: the container's 14px margin and 1px frame
   come off the chevron's column (32 → 20px), so the rows keep room on the end side. */
.sb-body .sum-grid {
  --chev-w: 20px;
  padding-inline: 14px 15px;
}
/* "Main courses" once, above the white container. */
.sub-title {
  margin: -4px 16px 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--c-muted-2);
}
.sb-body {
  margin: 0 14px 14px;
}
/* The group's name takes the first column too (the label is a tag on the edge). */
.sb-name {
  grid-column: 1 / -2;
  min-width: 0;
  padding-inline-end: 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}
.level {
  position: absolute;
  z-index: 1;
  top: -10px;
  inset-inline-start: 18px;
  padding: 1px 10px;
  border-radius: 10px;
  background: var(--c-primary);
  font-size: 12px;
  font-weight: 700;
  color: #fff;
}
.title-line {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 100%;
  min-width: 0;
}
.sb h2 {
  max-width: 100%;
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: var(--c-brand);
}

/* The programs outside the groups, the anchor dates and the notes: one white card. */
.extras {
  display: flex;
  flex-direction: column;
}
.sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-top: 10px;
}
.sec-head h3 {
  font-size: 16px;
  font-weight: 700;
}
.rest-list {
  display: flex;
  flex-direction: column;
  padding-bottom: 40px;
}
.pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px;
  padding-top: 40px;
  border-top: 1px solid #e2e8f8;
}
@media (max-width: 860px) {
  .pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
.none {
  font-size: 14px;
  color: var(--c-muted);
}

/* Each main program (its row and its placement programs) is its own white card, apart from the next. */
.tr {
  border: 1px solid #d3ddf3;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(7, 25, 56, 0.05);
}
.tr + .tr {
  margin-top: 12px;
}
/* The opened program outside the groups reads like an open group: light blue with a soft blue
   frame; its placement programs stay white. */
.tr.focused {
  border-color: #9db8f2;
  box-shadow: 0 0 0 1px #9db8f2;
}
.tr.focused .row {
  background: #eef3fe;
}
.row {
  cursor: pointer;
  outline: none;
  background: #fff;
}
.row:hover {
  background: #fafbff;
}
.row:focus-visible {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.row .name {
  grid-column: 2;
  min-width: 0;
  padding-inline-end: 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.count-slot {
  display: flex;
  justify-content: center;
}
h4 {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}
.nm {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
h4 small {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 400;
  color: var(--c-muted);
}
.sum-stat .code {
  margin-inline-start: 4px;
  font-size: 13px;
  font-weight: 400;
  color: var(--c-muted);
}
.no-subs {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 12px 18px;
  border-top: 1px solid #e3e9f6;
  font-size: 13px;
  color: var(--c-danger);
}

/* The open program's placement programs: the table across its full width, right under its row —
   no frame, no margins, only its soft header row; the program's name leads each row. */
.st-card {
  border-top: 1px solid #e3e9f6;
  background: #fff;
  overflow: hidden;
}
.st-card .dv-table {
  font-size: 14px;
}
.st-card .dv-table th {
  height: 34px;
  background: #f5f7fc;
  border-bottom: 1px solid #e6ebf7;
  font-size: 12px;
  font-weight: 600;
  color: var(--c-muted-2);
}
.st-card .dv-table td {
  padding: 10px 12px;
  border-bottom-color: #edf0f8;
  font-size: 14px;
  color: var(--c-text);
}
.st-card th:first-child,
.st-card td:first-child {
  padding-inline-start: 18px;
}
.st-card th:last-child,
.st-card td:last-child {
  padding-inline-end: 18px;
}
.st-card .dv-table tbody.item:hover td {
  background: #fafbff;
}
/* A program and its note line are one item. */
.st-card .dv-table tbody.item tr.has-note td {
  border-bottom: 0;
  padding-bottom: 6px;
}
.st-card .dv-table tbody.item + tbody.item tr:first-child td {
  border-top: 1px solid #eef1f7;
}
.st-card .dv-table .note-row td {
  padding-top: 0;
  /* Space under the note, so it reads as part of the row above it. */
  padding-bottom: 16px;
}
.act-col {
  width: 152px;
}
.st-card .dv-table td.c-act {
  text-align: end;
}
.pick-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: 15px;
  font-size: 13px;
  color: var(--c-primary);
  white-space: nowrap;
}
.pick-btn:hover {
  background: var(--c-primary-soft);
}
.st-card .dv-table tbody.item.pick {
  cursor: pointer;
}
.st-card .dv-table tbody.item.pick:hover td {
  background: var(--c-primary-soft);
}
.faded {
  opacity: 0.45;
}
/* A placement program closed for placement: its cells fade, with a tag by the name. */
.subs-table tbody.item.closed td > :not(.keep) {
  opacity: 0.45;
}
.st-card .subs-table tbody.item.closed td {
  background: #f7f8fa;
}
.closed-tag {
  display: inline-block;
  margin-inline-start: 8px;
  padding: 0 8px;
  border: 1px solid #cfd5e2;
  border-radius: 10px;
  background: #fff;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  color: var(--c-muted-2);
  vertical-align: 1px;
}
.t-name {
  display: block;
  font-weight: 600;
  color: var(--c-text);
}
.t-prof {
  display: block;
  margin-top: 1px;
  font-size: 12px;
  color: var(--c-muted);
}
.empty {
  color: #c4c9d6;
}
.qty {
  font-weight: 600;
}
.quota {
  white-space: nowrap;
}
.chips {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
}
.chip {
  padding: 1px 8px;
  border-radius: 10px;
  background: #eef2fd;
  font-size: 13px;
  white-space: nowrap;
  color: var(--c-brand);
}
/* Placed / quota with a thin meter: blue, green when full, red past the quota. */
.q-fig {
  font-variant-numeric: tabular-nums;
  color: var(--c-muted-2);
}
.q-fig b {
  font-size: 15px;
  color: var(--c-text);
}
.q-fig.over b {
  color: #c4361b;
}
.q-fig.full b {
  color: #0a7d0a;
}
.over-ico {
  display: inline-block;
  margin-inline-end: 3px;
  vertical-align: -2px;
  color: #e0452b;
}
.q-meter {
  display: block;
  width: 72px;
  height: 4px;
  margin-top: 5px;
  border-radius: 2px;
  background: #e3ebfd;
  overflow: hidden;
}
.q-meter span {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: var(--c-primary);
}
.q-meter.over {
  background: #ffe1d9;
}
.q-meter.over span {
  background: #e0452b;
}
.q-meter.full {
  background: #dcf2dc;
}
.q-meter.full span {
  background: #0ca30c;
}

/* The anchor dates */
.frame {
  border: 1px solid var(--c-border-2);
  border-radius: 10px;
}
.at {
  container-type: inline-size;
}
/* With the header: as high as the notes beside it. */
.at-rows {
  max-height: 224px;
  overflow: auto;
}
.at-row {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.3fr) minmax(0, 1.3fr) minmax(0, 0.7fr);
  gap: 10px;
  align-items: center;
  min-height: 48px;
  padding-inline: 18px 20px;
}
.at-rows .at-row + .at-row {
  border-top: 1px solid var(--c-divider);
}
/* The soft header of the placement programs' table. */
.at-head {
  position: relative;
  z-index: 1;
  min-height: 34px;
  border-radius: 9px 9px 0 0;
  background: #f5f7fc;
  box-shadow: inset 0 -1px 0 #e3e9f6;
  font-size: 12px;
  font-weight: 600;
  color: var(--c-muted-2);
}
.unit {
  font-size: 15px;
  font-weight: 600;
}
.at-row b {
  font-size: 16px;
  font-weight: 700;
}
.at-row small {
  margin-inline-start: 8px;
  font-size: 13px;
  white-space: nowrap;
  color: var(--c-muted);
}
/* Too narrow for the weekday beside the date. */
@container (max-width: 540px) {
  .at-row small {
    display: none;
  }
}
.len {
  font-size: 15px;
}

/* The notes: one frame like the table beside them, each note a row (apart by a line); long notes
   scroll inside (floating bar), up to the height of the anchor dates beside them. */
.notes {
  max-height: 258px;
  overflow: auto;
}
.g-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.g-item {
  padding: 14px 18px;
}
.g-item + .g-item {
  border-top: 1px solid var(--c-divider);
}
.g-item h4 {
  display: block;
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}
.g-item p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--c-text);
  white-space: pre-line;
}

/* The desk lead's signature: title and full name, job and employee number, a signature line under
   them, and the last update. */
.signature {
  margin-top: 36px;
  margin-inline-start: auto;
  width: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
}
.sig-line {
  width: 100%;
  height: 1px;
  margin-top: 10px;
  background: var(--c-text);
  opacity: 0.35;
}
.signature b {
  font-size: 17px;
  font-weight: 700;
  color: var(--c-brand);
}
.sig-meta {
  font-size: 13px;
  color: var(--c-muted-2);
}
.sig-when {
  margin-top: 4px;
  font-size: 12px;
  color: var(--c-muted);
  font-variant-numeric: tabular-nums;
}
</style>

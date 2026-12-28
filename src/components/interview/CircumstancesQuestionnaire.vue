<script setup lang="ts">
// The personal circumstances questionnaire, above the interview notes: when it was filled, the answers (with
// "Edit"); when not, a short note and "Fill in". Filling opens the side drawer; the model is the
// answers, null while it wasn't filled.
import { computed, reactive, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import SideDrawer from '@/components/forms/SideDrawer.vue'
import SearchSelect from '@/components/forms/SearchSelect.vue'
import {
  CITIES,
  SHIFTS,
  LIVING_WITH,
  WORK,
  emptyCircumstances,
  type Circumstances,
} from './circumstances'

const model = defineModel<Circumstances | null>({ required: true })
const props = defineProps<{ city: string }>()

const yn = [
  { v: true, label: 'Yes' },
  { v: false, label: 'No' },
]
const label = <T extends string>(list: { key: T; label: string }[], k: T | '') => list.find((x) => x.key === k)?.label ?? ''

// The answers, as short lines.
const rows = computed(() => {
  const f = model.value
  if (!f) return []
  const out: { q: string; a: string; warn?: boolean }[] = []
  out.push({ q: 'Lives while studying', a: f.livesInCity ? props.city : `${f.city} (not ${props.city})` })
  out.push({
    q: 'At the family home',
    a: f.atHome
      ? 'Yes'
      : `No · ${f.livingWith === 'other' ? f.livingOther : label(LIVING_WITH, f.livingWith)}`,
  })
  out.push({
    q: 'Work',
    a:
      f.work === 'part'
        ? `Part-time · ${f.shifts.map((c) => label(SHIFTS, c)).join(', ')}`
        : label(WORK, f.work),
  })
  if (f.workDetails.trim()) out.push({ q: 'Details', a: f.workDetails })
  out.push({ q: 'Financial support', a: f.hardship ? `Yes · ${f.hardshipDetails}` : 'No', warn: !!f.hardship })
  return out
})

// The drawer edits a copy: all the questions on one page, the answers styled as the applicants'
// own questionnaires — round radios and checkboxes — in this page's colours and sizes. Saving is
// open once every required question is answered.
const open = ref(false)
const draft = reactive<Circumstances>(emptyCircumstances())
function start() {
  Object.assign(draft, JSON.parse(JSON.stringify(model.value ?? emptyCircumstances())))
  open.value = true
}
const valid = computed(
  () =>
    draft.livesInCity !== null &&
    (draft.livesInCity || !!draft.city) &&
    draft.atHome !== null &&
    (draft.atHome || (!!draft.livingWith && (draft.livingWith !== 'other' || !!draft.livingOther.trim()))) &&
    !!draft.work &&
    (draft.work !== 'part' || draft.shifts.length > 0) &&
    draft.hardship !== null &&
    (!draft.hardship || !!draft.hardshipDetails.trim()),
)
function save() {
  if (!valid.value) return
  const f: Circumstances = JSON.parse(JSON.stringify(draft))
  // Drop what the answers above made irrelevant.
  if (f.livesInCity) f.city = ''
  if (f.atHome) (f.livingWith = ''), (f.livingOther = '')
  if (f.livingWith !== 'other') f.livingOther = ''
  if (f.work !== 'part') f.shifts = []
  if (!f.hardship) f.hardshipDetails = ''
  model.value = f
  open.value = false
}
// "Semester breaks only" excludes the other two.
function toggleShift(k: Circumstances['shifts'][number]) {
  const has = draft.shifts.includes(k)
  if (has) draft.shifts = draft.shifts.filter((x) => x !== k)
  else draft.shifts = k === 'breaks' ? ['breaks'] : [...draft.shifts.filter((x) => x !== 'breaks'), k]
}
</script>

<template>
  <section class="cq" :class="{ empty: !model }" aria-label="Personal circumstances questionnaire">
    <header class="cq-head">
      <h3>Personal circumstances</h3>
      <span v-if="model" class="done"><AppIcon name="check" :size="13" />Completed</span>
      <button v-if="model" type="button" class="link edit" @click="start">Edit</button>
    </header>

    <dl v-if="model" class="cq-list">
      <template v-for="r in rows" :key="r.q">
        <dt>{{ r.q }}</dt>
        <dd :class="{ warn: r.warn }">{{ r.a }}</dd>
      </template>
    </dl>
    <div v-else class="cq-empty">
      <span>The questionnaire hasn't been filled in yet</span>
      <button type="button" class="btn btn-primary fill" @click="start">Fill in</button>
    </div>
  </section>

  <SideDrawer :open="open" title="Personal circumstances questionnaire" page-title @close="open = false">
    <section class="dr-sec">
      <div class="q">
        <p class="ql">1. Will the applicant live in {{ city }} while studying?<span class="req-mark"> *</span></p>
        <div class="opts" role="radiogroup">
          <button v-for="o in yn" :key="o.label" type="button" role="radio" class="opt" :aria-checked="draft.livesInCity === o.v" @click="draft.livesInCity = o.v">
            <span class="ind tick"><AppIcon name="check" :size="18" /></span><span>{{ o.label }}</span>
          </button>
        </div>
      </div>
      <div v-if="draft.livesInCity === false" class="q">
        <p class="ql">Which suburb or town?<span class="req-mark"> *</span></p>
        <SearchSelect v-model="draft.city" :options="CITIES" placeholder="Start typing a suburb..." />
      </div>

      <div class="q">
        <p class="ql">2. Living at the family home?<span class="req-mark"> *</span></p>
        <div class="opts" role="radiogroup">
          <button v-for="o in yn" :key="o.label" type="button" role="radio" class="opt" :aria-checked="draft.atHome === o.v" @click="draft.atHome = o.v">
            <span class="ind tick"><AppIcon name="check" :size="18" /></span><span>{{ o.label }}</span>
          </button>
        </div>
      </div>
      <div v-if="draft.atHome === false" class="q">
        <p class="ql">What is the living arrangement?<span class="req-mark"> *</span></p>
        <div class="opts" role="radiogroup">
          <button v-for="o in LIVING_WITH" :key="o.key" type="button" role="radio" class="opt" :aria-checked="draft.livingWith === o.key" @click="draft.livingWith = o.key">
            <span class="ind tick"><AppIcon name="check" :size="18" /></span><span>{{ o.label }}</span>
          </button>
        </div>
        <label v-if="draft.livingWith === 'other'" class="q other">
          <span class="ql">Details<span class="req-mark"> *</span></span>
          <input v-model="draft.livingOther" class="dv-input" placeholder="Living arrangement" />
        </label>
      </div>
    </section>

    <section class="dr-sec">
      <div class="q">
        <p class="ql">3. Work<span class="req-mark"> *</span></p>
        <div class="opts" role="radiogroup">
          <button v-for="o in WORK" :key="o.key" type="button" role="radio" class="opt" :aria-checked="draft.work === o.key" @click="draft.work = o.key">
            <span class="ind tick"><AppIcon name="check" :size="18" /></span><span>{{ o.label }}</span>
          </button>
        </div>
      </div>
      <div v-if="draft.work === 'part'" class="q">
        <p class="ql">When do they work?<span class="req-mark"> *</span></p>
        <div class="opts">
          <button
            v-for="o in SHIFTS"
            :key="o.key"
            type="button"
            role="checkbox"
            class="opt"
            :class="{ apart: o.key === 'breaks' }"
            :aria-checked="draft.shifts.includes(o.key)"
            @click="toggleShift(o.key)"
          >
            <span class="ind sq"><AppIcon name="check" :size="15" /></span><span>{{ o.label }}</span>
          </button>
        </div>
        <p class="hint">You can choose more than one</p>
      </div>
      <label class="q">
        <span class="ql">4. About the work</span>
        <textarea v-model="draft.workDetails" class="dv-input" rows="3" placeholder="Optional" />
      </label>
    </section>

    <section class="dr-sec">
      <div class="q">
        <p class="ql">5. Is financial support needed?<span class="req-mark"> *</span></p>
        <div class="opts" role="radiogroup">
          <button v-for="o in yn" :key="o.label" type="button" role="radio" class="opt" :aria-checked="draft.hardship === o.v" @click="draft.hardship = o.v">
            <span class="ind tick"><AppIcon name="check" :size="18" /></span><span>{{ o.label }}</span>
          </button>
        </div>
      </div>
      <label v-if="draft.hardship" class="q">
        <span class="ql">Details<span class="req-mark"> *</span></span>
        <textarea v-model="draft.hardshipDetails" class="dv-input" rows="3" />
      </label>
    </section>

    <template #footer>
      <span class="sp" />
      <button type="button" class="btn btn-soft" @click="open = false">Cancel</button>
      <button type="button" class="btn btn-primary nx" :disabled="!valid" @click="save">
        <AppIcon name="check" :size="16" />
        Save
      </button>
    </template>
  </SideDrawer>
</template>

<style scoped>
.cq {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--c-divider);
  border-radius: 8px;
  background: #f7f9fc;
}
.cq-head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.cq-head h3 {
  font-size: 14px;
  font-weight: 700;
  color: var(--c-primary-dark);
}
.done {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 20px;
  padding: 0 8px;
  border-radius: 10px;
  background: #e3f6ec;
  font-size: 12px;
  font-weight: 600;
  color: #0a6b0a;
}
.edit {
  margin-inline-start: auto;
  font-size: 13px;
}
.cq-list {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 5px 14px;
  margin: 0;
  font-size: 13px;
}
.cq-list dt {
  color: var(--c-muted-2);
  white-space: nowrap;
}
.cq-list dd {
  margin: 0;
  color: var(--c-text);
  font-weight: 500;
}
.cq-list dd.warn {
  color: #b3301a;
}
.cq-empty {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: var(--c-muted-2);
}
.fill {
  height: 32px;
  margin-inline-start: auto;
  padding: 0 16px;
}
/* The drawer: labelled questions whose answers are as the applicants' questionnaires — round radios
   and checkboxes — in this page's colours and sizes. */
.q {
  display: flex;
  flex-direction: column;
}
.ql {
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}
.req-mark {
  color: var(--c-danger);
}
/* Answers as option cards (the applicants' questionnaires): a frame, a circle that turns into a check, and a
   tint when chosen — two to a line. */
.opts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.opt {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 8px 12px;
  border: 1px solid rgba(7, 25, 56, 0.14);
  border-radius: 8px;
  background: #fff;
  font-size: 14px;
  color: var(--c-text);
  text-align: start;
  transition: border-color 0.15s, background 0.15s;
}
.opt:hover {
  border-color: color-mix(in srgb, var(--c-primary) 40%, transparent);
}
.opt[aria-checked='true'] {
  border-color: var(--c-primary);
  background: color-mix(in srgb, var(--c-primary) 6%, #fff);
  font-weight: 600;
}
.ind {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border: 1.5px solid rgba(7, 25, 56, 0.35);
  border-radius: 50%;
  background: #fff;
  color: transparent;
}
.ind.sq {
  border-radius: 5px;
}
/* One answer: a plain blue check when chosen (no ring), sliding in; several: a box, filled with a
   check. */
.ind.tick {
  width: 0;
  margin-inline-end: -10px;
  border: 0;
  background: none;
  opacity: 0;
  overflow: hidden;
  transition: width 0.18s ease, margin 0.18s ease, opacity 0.18s ease;
}
/* The text starts at the edge; the check slides in and pushes it along. */
.opt[aria-checked='true'] .ind.tick {
  width: 18px;
  margin-inline-end: -2px;
  color: var(--c-primary);
  opacity: 1;
}
.opt[aria-checked='true'] .ind.sq {
  border-color: var(--c-primary);
  background: var(--c-primary);
  color: #fff;
}
.ind :deep(svg) {
  stroke: currentColor;
  stroke-width: 1.5;
}
/* "Semester breaks only" excludes the other two: on a line of its own. */
.opt.apart {
  grid-column: 1 / -1;
}
.other {
  margin-top: 14px;
}
.hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--c-muted);
}
.q textarea {
  resize: vertical;
  min-height: 72px;
}
.sp {
  flex: 1;
}
.nx {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 18px;
}
.nx:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>

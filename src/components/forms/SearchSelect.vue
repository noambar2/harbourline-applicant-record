<script setup lang="ts">
// The system's dropdown: one value from a list, in the design's own menu (never the browser's). A long
// list (more than 7) gets type-to-search; a short one just opens. Keyboard: Enter / ↓ / space open,
// ↑ / ↓ move, Enter picks, Esc closes. `bare` drops the field's own frame, for use inside another
// (a pill, an inline sort); `small` is the compact size.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppIcon from '@/components/AppIcon.vue'

export interface Option {
  value: string
  label: string
  /** Shown beside the label in the list (e.g. a personal number), and searched too. */
  sub?: string
  /** A shorter text for the closed field (the list shows the full label). */
  short?: string
  /** Shown grey and can't be picked; `note` (under the label) says why. */
  disabled?: boolean
  note?: string
}

const props = defineProps<{
  options: (Option | string)[]
  placeholder?: string
  invalid?: boolean
  /** Always type-to-search (by default only a long list has it). */
  search?: boolean
  /** Never type-to-search. */
  noSearch?: boolean
  bare?: boolean
  small?: boolean
  label?: string
  /** Open with the search focused once shown (where only this field is left). */
  autofocus?: boolean
  /** Not a required field: an x beside the arrow empties it. */
  clearable?: boolean
}>()
const model = defineModel<string | undefined>({ default: '' })
const emit = defineEmits<{ change: [value: string] }>()
const canSearch = computed(() => props.search || (!props.noSearch && props.options.length > 7))

const root = ref<HTMLElement | null>(null)
const open = ref(false)
const query = ref('')
const qEl = ref<HTMLInputElement | null>(null)

const opts = computed<Option[]>(() =>
  props.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
)
const selected = computed(() => opts.value.find((o) => o.value === model.value))
const filtered = computed(() => {
  const q = query.value.trim()
  return q ? opts.value.filter((o) => o.label.includes(q) || !!o.sub?.includes(q)) : opts.value
})

// Keyboard: ↑ / ↓ move the highlight (from the current value when opened), Enter picks it, Esc
// closes. The highlighted option scrolls into view; the mouse moves the highlight too.
const hi = ref(0)
const menuEl = ref<HTMLElement | null>(null)
function toggle() {
  open.value = !open.value
  query.value = ''
  if (open.value) {
    hi.value = Math.max(0, filtered.value.findIndex((o) => o.value === model.value))
    nextTick(() => {
      if (canSearch.value) qEl.value?.focus()
      scrollHi()
    })
  }
}
watch(query, () => (hi.value = Math.max(0, filtered.value.findIndex((o) => !o.disabled))))
function move(step: number) {
  const n = filtered.value.length
  if (!filtered.value.some((o) => !o.disabled)) return
  do hi.value = (hi.value + step + n) % n
  while (filtered.value[hi.value]?.disabled)
  nextTick(scrollHi)
}
function scrollHi() {
  menuEl.value?.querySelectorAll('button')[hi.value]?.scrollIntoView({ block: 'nearest' })
}
function enter() {
  const o = filtered.value[hi.value]
  if (o) pick(o)
}
function pick(o: Option) {
  if (o.disabled) return
  const changed = o.value !== model.value
  model.value = o.value
  open.value = false
  query.value = ''
  if (changed) emit('change', o.value)
  nextTick(() => boxEl.value?.focus())
}
// Keys on the field itself (a short list keeps the focus there while open).
const canClear = computed(() => !!props.clearable && !!selected.value)
function clear() {
  model.value = ''
  open.value = false
  query.value = ''
  emit('change', '')
  nextTick(() => boxEl.value?.focus())
}
function onBoxKey(e: KeyboardEvent) {
  if (e.target !== boxEl.value) return
  const k = e.key
  if (!open.value) {
    if (k === 'Enter' || k === 'ArrowDown' || k === ' ') (e.preventDefault(), toggle())
    else if ((k === 'Delete' || k === 'Backspace') && canClear.value) (e.preventDefault(), clear())
    return
  }
  if (k === 'ArrowDown') (e.preventDefault(), move(1))
  else if (k === 'ArrowUp') (e.preventDefault(), move(-1))
  else if (k === 'Enter' || k === ' ') (e.preventDefault(), enter())
  else if (k === 'Escape') (e.preventDefault(), e.stopPropagation(), (open.value = false))
}
const boxEl = ref<HTMLElement | null>(null)
function onDoc(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false
}
onMounted(() => {
  document.addEventListener('mousedown', onDoc)
  // Wait for the drawer's slide-in, then open ready to type.
  if (props.autofocus) setTimeout(() => (open.value ? qEl.value?.focus() : toggle()), 320)
})
onBeforeUnmount(() => document.removeEventListener('mousedown', onDoc))
</script>

<template>
  <div ref="root" class="ss">
    <div
      ref="boxEl"
      class="box"
      :class="{ 'dv-input': !bare, bare, small, invalid, open }"
      :tabindex="open && canSearch ? -1 : 0"
      role="combobox"
      :aria-expanded="open"
      :aria-label="label"
      @click="!open ? toggle() : !canSearch && (open = false)"
      @keydown="onBoxKey"
    >
      <input
        v-if="open && canSearch"
        ref="qEl"
        v-model="query"
        class="q"
        :placeholder="selected?.label ?? placeholder ?? 'Click to search and choose'"
        @keydown.esc.stop="open = false"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="enter"
      />
      <span v-else class="val" :class="{ ph: !selected }" :title="selected?.label">{{ selected?.short ?? selected?.label ?? placeholder ?? 'Click to search and choose' }}</span>
      <button v-if="canClear" type="button" class="clear" aria-label="Clear selection" data-hover-tip="Clear" @click.stop="clear">
        <AppIcon name="close" :size="16" />
      </button>
      <button type="button" class="chev" tabindex="-1" @click.stop="toggle">
        <AppIcon name="chevron-down" :size="20" />
      </button>
    </div>
    <ul v-if="open" ref="menuEl" class="menu" role="listbox">
      <li v-for="(o, i) in filtered" :key="o.value">
        <button
          type="button"
          tabindex="-1"
          :class="{ active: o.value === model, hi: i === hi && !o.disabled, off: o.disabled }"
          :aria-disabled="o.disabled || undefined"
          @click="pick(o)"
          @mousemove="!o.disabled && (hi = i)"
        >
          <span class="lbl">{{ o.label }}</span><span v-if="o.sub" class="sub">{{ o.sub }}</span><small v-if="o.note" class="opt-note">{{ o.note }}</small>
        </button>
      </li>
      <li v-if="!filtered.length" class="empty">No results found</li>
    </ul>
  </div>
</template>

<style scoped>
.ss {
  position: relative;
  min-width: 0;
}
.ss:has(> .bare) {
  height: 100%;
}
.box:focus-visible {
  outline: none;
  border-color: var(--c-primary);
}
.box {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding-inline-end: 8px;
}
/* Inside another frame: no border or background of its own. */
.box.bare {
  height: 100%;
  padding-inline: 12px 8px;
  border: 0;
  background: transparent;
  font-size: 14px;
  color: #171c23;
}
.box.small {
  height: 30px;
  font-size: 13px;
}
.box.small .chev :deep(svg) {
  width: 16px;
  height: 16px;
}
.bare .chev {
  color: var(--c-muted);
}
.val,
.q {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.q {
  border: 0;
  outline: none;
  background: transparent;
  font-size: 14px;
}
.q::placeholder,
.ph {
  color: #a3a8bb;
}
.clear {
  display: flex;
  flex-shrink: 0;
  margin-inline-end: -6px;
  padding: 3px;
  border-radius: 50%;
  color: var(--c-muted);
}
.clear:hover {
  background: #eef2f9;
  color: var(--c-text);
}
.chev {
  display: flex;
  color: var(--c-text);
}
.open .chev {
  transform: rotate(180deg);
}
.menu {
  position: absolute;
  z-index: 30;
  top: calc(100% + 4px);
  inset-inline-start: 0;
  /* At least the field's width; a narrow field (a pill's segment) still gets a readable menu. */
  min-width: max(100%, 170px);
  width: max-content;
  max-width: 340px;
  max-height: 260px;
  overflow: auto;
  list-style: none;
  padding: 6px;
  background: #fff;
  border: 1px solid #e2e8f8;
  border-radius: 6px;
  box-shadow: 0 6px 20px rgba(7, 25, 56, 0.12);
}
.menu button {
  display: block;
  width: 100%;
  padding: 9px 10px;
  text-align: start;
  font-size: 14px;
  border-radius: 4px;
}
.menu button:hover,
.menu button.hi {
  background: #f5f8fb;
}
.menu button.active.hi {
  background: #dce5ff;
}
.menu button.active {
  color: var(--c-primary);
  font-weight: 600;
  background: var(--c-primary-soft);
}
.menu button.off {
  background: none;
  color: #a3a8bb;
  cursor: not-allowed;
}
.opt-note {
  display: block;
  font-size: 12px;
  color: #a3a8bb;
}
.menu button:has(.sub) {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.menu .sub {
  flex-shrink: 0;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 400;
  color: var(--c-muted);
}
.empty {
  padding: 9px 10px;
  font-size: 14px;
  color: var(--c-muted);
}
</style>

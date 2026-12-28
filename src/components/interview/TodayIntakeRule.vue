<script setup lang="ts">
// The admissions interview: today's intake rule in a full-screen window, as a coordinator reads it,
// so the interview stays as it was. A click on a placement program closes it and fills it in there.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import IntakeRuleReadout from './IntakeRuleReadout.vue'
import { vFloatScroll } from '@/floatScroll'
import { fmtDateDay, type IntakeRule, type SubTarget } from '@/data/todayIntakeRule'

defineProps<{ d: IntakeRule }>()
const emit = defineEmits<{ close: []; pick: [s: SubTarget] }>()

const closeBtn = ref<HTMLButtonElement | null>(null)
const before = document.activeElement as HTMLElement | null
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close')
}
// The page behind doesn't scroll with the window.
const overflow = document.documentElement.style.overflow
onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.documentElement.style.overflow = 'hidden'
  closeBtn.value?.focus()
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.documentElement.style.overflow = overflow
  nextTick(() => before?.focus())
})
</script>

<template>
  <Teleport to="body">
    <div class="dv-overlay ai-theme">
      <div class="win" role="dialog" aria-modal="true" aria-labelledby="rule-title">
        <header>
          <h2 id="rule-title">Today's intake rule</h2>
          <span class="date">{{ fmtDateDay(d.date) }}</span>
          <span class="hint">Click a placement course to fill it into “Course ID”</span>
          <button ref="closeBtn" type="button" class="close" aria-label="Close" @click="emit('close')">
            <AppIcon name="close" :size="20" />
          </button>
        </header>
        <div class="holder">
          <div v-float-scroll class="scroll">
            <IntakeRuleReadout :d="d" @pick="emit('pick', $event)" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.win {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f4f6fb;
}
header {
  display: flex;
  flex: none;
  align-items: center;
  gap: 14px;
  height: 60px;
  padding: 0 24px;
  border-bottom: 1px solid var(--c-divider);
  background: #fff;
}
h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--c-primary-dark);
}
.date {
  font-size: 14px;
  font-weight: 600;
  color: var(--c-text);
}
.hint {
  font-size: 13px;
  color: var(--c-muted-2);
}
.close {
  margin-inline-start: auto;
  color: var(--c-muted);
}
.holder {
  position: relative;
  flex: 1;
  min-height: 0;
}
.scroll {
  height: 100%;
  overflow: auto;
}
</style>

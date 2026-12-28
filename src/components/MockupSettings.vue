<script setup lang="ts">
// The mockup's own switches (no sign-in in the mockup), out of the nav bar and into one dialog
// behind a gear. Each screen shows only its own switches: the questionnaire, the adjustment codes
// and the "no intake rule today" preview on the admissions interview page. A screen with none has
// no gear.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { previewNoToday } from '@/data/todayIntakeRule'
import { circumstancesFilled, hasAdjustmentCodes } from '@/stores/interviewDemo'

const route = useRoute()
const open = ref(false)

const inInterview = computed(() => route.path === '/interview')
const hasSettings = computed(() => inInterview.value)

// What's set now, in small type beside the gear.
const summary = computed(() =>
  inInterview.value
    ? `Questionnaire ${circumstancesFilled.value ? 'completed' : 'not completed'} · ${hasAdjustmentCodes.value ? 'has' : 'no'} adjustment codes${previewNoToday.value ? ' · no intake rule today' : ''}`
    : '',
)

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') open.value = false
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <button v-if="hasSettings" type="button" class="gear" :class="{ on: open }" aria-label="Mockup settings" @click="open = true">
    <span class="sum">{{ summary }}</span>
    <span class="ico"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.48.48 0 0 0-.12-.61l-2.01-1.58ZM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2Z"
      />
    </svg></span>
  </button>

  <Teleport to="body">
    <div v-if="open" class="ms-overlay" @click.self="open = false">
      <div class="ms-box" role="dialog" aria-modal="true" aria-labelledby="ms-title">
        <header class="ms-head">
          <h2 id="ms-title">Mockup settings</h2>
          <button type="button" class="ms-close" aria-label="Close" @click="open = false">
            <AppIcon name="close" :size="20" />
          </button>
        </header>
        <p class="ms-note">The mockup has no login. Choose what to show here.</p>

        <template v-if="inInterview">
          <section class="ms-row">
            <div class="ms-label">
              <b>Circumstances questionnaire</b>
              <small>What shows above the interview notes</small>
            </div>
            <div class="seg" role="group" aria-label="Personal circumstances questionnaire">
              <button type="button" :class="{ on: circumstancesFilled }" :aria-pressed="circumstancesFilled" @click="circumstancesFilled = true">Completed</button>
              <button type="button" :class="{ on: !circumstancesFilled }" :aria-pressed="!circumstancesFilled" @click="circumstancesFilled = false">Not completed</button>
            </div>
          </section>
          <section class="ms-row">
            <div class="ms-label">
              <b>Adjustment codes</b>
              <small>In the applicant's access plan</small>
            </div>
            <div class="seg" role="group" aria-label="Adjustment codes">
              <button type="button" :class="{ on: hasAdjustmentCodes }" :aria-pressed="hasAdjustmentCodes" @click="hasAdjustmentCodes = true">Yes</button>
              <button type="button" :class="{ on: !hasAdjustmentCodes }" :aria-pressed="!hasAdjustmentCodes" @click="hasAdjustmentCodes = false">None</button>
            </div>
          </section>
          <section class="ms-row">
            <div class="ms-label">
              <b>Preview: no intake rule today</b>
              <small>How the screen looks on a day without an intake rule</small>
            </div>
            <label class="switch">
              <input v-model="previewNoToday" type="checkbox" aria-label="Preview: no intake rule today" />
              <span class="knob" aria-hidden="true" />
            </label>
          </section>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.gear {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding-inline: 10px 2px;
  border-radius: 17px;
  color: var(--c-muted-2);
  transition: background 0.15s, color 0.15s;
}
.gear:hover,
.gear.on {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.sum {
  font-size: 12px;
  color: var(--c-muted);
  white-space: nowrap;
}
.gear:hover .sum {
  color: var(--c-primary);
}
.ico {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
}
.ms-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(7, 25, 56, 0.35);
  backdrop-filter: blur(3px);
}
.ms-box {
  width: 520px;
  max-width: calc(100vw - 40px);
  padding: 18px 22px 22px;
  border-radius: 12px;
  background: #fff;
  box-shadow: var(--shadow-popup);
}
.ms-head {
  display: flex;
  align-items: center;
}
.ms-head h2 {
  font-size: 18px;
  font-weight: 700;
  color: var(--c-brand);
}
.ms-close {
  margin-inline-start: auto;
  color: var(--c-muted);
}
.ms-note {
  margin: 4px 0 10px;
  font-size: 13px;
  color: var(--c-muted);
}
.ms-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid var(--c-divider);
}
.ms-label {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.ms-label b {
  font-size: 14px;
  font-weight: 600;
  color: var(--c-text);
}
.ms-label small {
  font-size: 12px;
  color: var(--c-muted);
}
.seg {
  display: flex;
  padding: 2px;
  border-radius: 16px;
  background: #f0f3f9;
}
.seg button {
  height: 28px;
  padding: 0 14px;
  border-radius: 14px;
  font-size: 13px;
  color: var(--c-muted-2);
}
.seg button.on {
  background: var(--c-primary);
  color: #fff;
  font-weight: 600;
}
.switch {
  position: relative;
  display: inline-flex;
  width: 40px;
  height: 22px;
  cursor: pointer;
}
.switch input {
  position: absolute;
  opacity: 0;
  inset: 0;
  margin: 0;
  cursor: pointer;
}
.knob {
  width: 100%;
  height: 100%;
  border-radius: 11px;
  background: #d5dbe7;
  transition: background 0.15s;
}
.knob::after {
  content: '';
  position: absolute;
  top: 2px;
  inset-inline-start: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(7, 25, 56, 0.2);
  transition: inset-inline-start 0.15s;
}
.switch input:checked + .knob {
  background: var(--c-primary);
}
.switch input:checked + .knob::after {
  inset-inline-start: 20px;
}
.switch input:focus-visible + .knob {
  outline: 2px solid var(--c-primary);
  outline-offset: 2px;
}
</style>

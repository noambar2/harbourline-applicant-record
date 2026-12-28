<script setup lang="ts">
import { computed } from 'vue'
import { applicant } from '@/data/mock'
import { isFavorite, toggleFavorite } from '@/stores/people'

const fav = computed(() => isFavorite(applicant.idNumber))

const s = applicant.summary
// `dark`: the admissions interview page — a dark teal band with white text.
defineProps<{ dark?: boolean }>()
</script>

<template>
  <section class="header" :class="{ dark }">
    <div class="identity">
      <div class="name-row">
        <h1>{{ applicant.fullName }}</h1>
        <button
          class="fav"
          :class="{ on: fav }"
          :aria-pressed="fav"
          @click="toggleFavorite(applicant.idNumber)"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />
          </svg>
          {{ fav ? 'In favourites' : 'Add to favourites' }}
        </button>
      </div>
      <div class="ids">
        <span><span class="k">Application no.</span> {{ applicant.personalNumber }}</span>
        <span class="sep" />
        <span><span class="k">Student ID</span> {{ applicant.idNumber }}</span>
      </div>
    </div>
    <dl class="stats">
      <div>
        <dt>ATAR</dt>
        <dd>{{ s.profile }}</dd>
      </div>
      <div>
        <dt>Entry assessment</dt>
        <dd>{{ s.entryScore }}</dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd>{{ s.status }}</dd>
      </div>
      <div>
        <dt>Status reason</dt>
        <dd>{{ s.statusReason }} <small>{{ s.statusReasonCode }}</small></dd>
      </div>
      <div>
        <dt>Pathway</dt>
        <dd>{{ s.track }}</dd>
      </div>
      <div>
        <dt>Offer date</dt>
        <dd>{{ s.offerDate }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.header {
  position: sticky;
  top: 56px;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 86px;
  padding: 0 30px;
  background: var(--c-header-bg);
  color: var(--c-brand);
}
h1 {
  font-size: 24px;
  font-weight: 700;
}
.name-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.fav {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid #c9d6ff;
  font-size: 12px;
  font-weight: 600;
  color: var(--c-brand);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linejoin: round;
  transition: background 0.15s, border-color 0.15s;
}
.fav:hover {
  background: #fff;
}
.fav.on {
  background: #fff8e1;
  border-color: #ffd66b;
  color: #9a6b00;
}
.fav.on svg {
  fill: #ffc21a;
  stroke: #ffc21a;
}
.ids {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 4px;
  font-size: 16px;
}
.k {
  margin-inline-end: 6px;
}
.sep {
  width: 1px;
  height: 22px;
  background: #b9c6ea;
}
.stats {
  display: flex;
}
.stats > div {
  padding: 0 20px;
  text-align: end;
}
.stats > div + div {
  border-inline-start: 1px solid #b9c6ea;
}
dt {
  font-size: 14px;
  margin-bottom: 4px;
}
dd {
  font-size: 18px;
  font-weight: 700;
}
dd small {
  font-size: 12px;
  font-weight: 400;
  margin-inline-start: 6px;
}
.header.dark {
  background: #2f565c;
  color: #fff;
}
.dark .sep,
.dark .stats > div + div {
  border-color: rgba(255, 255, 255, 0.3);
}
.dark .sep {
  background: rgba(255, 255, 255, 0.3);
}
.dark .fav {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.35);
  color: #fff;
}
.dark .fav:hover {
  background: rgba(255, 255, 255, 0.2);
}
/* The admissions interview page: each figure in a glass card (a soft white tint, no border), its text from
   the right, the cards set apart by space instead of lines; and the band wraps on narrow screens —
   the figures move under the name, and wrap among themselves. */
.header.dark {
  flex-wrap: wrap;
  gap: 12px 24px;
  height: auto;
  min-height: 86px;
  padding: 12px 30px;
}
.dark .stats {
  flex-wrap: wrap;
  gap: 8px;
}
.dark .stats > div {
  min-width: 96px;
  padding: 7px 14px 8px;
  border: 0;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.12);
  text-align: start;
  white-space: nowrap;
}
.dark .stats > div + div {
  border: 0;
}
.dark dt {
  margin-bottom: 2px;
  font-size: 13px;
  opacity: 0.85;
}
.dark dd {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 17px;
}
/* The status reason's code: the same size as the reason, not bold, at the card's far end. */
.dark dd small {
  margin: 0;
  font-size: inherit;
  font-weight: 400;
  opacity: 0.8;
}
</style>

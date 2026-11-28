<script setup lang="ts">
import { reactive, type Component } from 'vue'
import AccordionSection from '@/components/AccordionSection.vue'
import AppIcon from '@/components/AppIcon.vue'
import ApplicantHeader from '@/components/applicant/ApplicantHeader.vue'
import ApplicantDetails from '@/components/applicant/ApplicantDetails.vue'
import SmartAssistant from '@/assistant/SmartAssistant.vue'
import AppointmentsSection from '@/components/applicant/sections/AppointmentsSection.vue'
import EnrolmentDataSection from '@/components/applicant/sections/EnrolmentDataSection.vue'
import AssessmentSection from '@/components/applicant/sections/AssessmentSection.vue'
import AssessmentFormSection from '@/components/applicant/sections/AssessmentFormSection.vue'
import EducationSection from '@/components/applicant/sections/EducationSection.vue'
import ScholarshipSection from '@/components/applicant/sections/ScholarshipSection.vue'
import PositionsSection from '@/components/applicant/sections/PositionsSection.vue'
import HonoursSection from '@/components/applicant/sections/HonoursSection.vue'
import EmptySection from '@/components/applicant/sections/EmptySection.vue'
import MedicalSection from '@/components/applicant/sections/MedicalSection.vue'
import GoalsSection from '@/components/applicant/sections/GoalsSection.vue'
import AllocationsSection from '@/components/applicant/sections/AllocationsSection.vue'
import EnrolmentStatusSection from '@/components/applicant/sections/EnrolmentStatusSection.vue'
import { appointmentsState } from '@/data/mock'
import { allocationsMeta, enrolmentStatus, goalsMeta } from '@/data/sectionsA'

interface SectionDef {
  key: string
  title: string
  // value is shown big and dark, label small and grey; done shows a check/x badge
  summary?: { value?: string; label?: string; labelFirst?: boolean }
  done?: boolean
  meta?: () => string
  component: Component
}

const sections: SectionDef[] = [
  { key: 'medical', title: 'Wellbeing & access plan', summary: { value: '02', label: 'Adjustments' }, component: MedicalSection },
  {
    key: 'appointments',
    title: 'Appointments',
    summary: { label: 'Appointments' },
    meta: () => `Updated ${appointmentsState.updatedAt}`,
    component: AppointmentsSection,
  },
  { key: 'goals', title: 'Course preferences', summary: { value: goalsMeta.count }, meta: () => `Updated ${goalsMeta.updatedAt}`, component: GoalsSection },
  { key: 'allocations', title: 'Offers', summary: { value: allocationsMeta.label, label: allocationsMeta.count, labelFirst: true }, meta: () => `Updated ${allocationsMeta.updatedAt}`, component: AllocationsSection },
  { key: 'enrolmentStatus', title: 'Enrolment status', summary: { value: enrolmentStatus.status, label: 'Status' }, meta: () => `Updated ${enrolmentStatus.updatedAt}`, component: EnrolmentStatusSection },
  { key: 'enrolmentData', title: 'Enrolment details, quality, indicators', summary: { value: '60', label: 'Entry assessment' }, component: EnrolmentDataSection },
  { key: 'assessment', title: 'Assessment centre', done: true, component: AssessmentSection },
  { key: 'assessmentForm', title: 'Assessment centre questionnaire', done: false, component: AssessmentFormSection },
  { key: 'education', title: 'Education', done: true, component: EducationSection },
  { key: 'scholarship', title: 'Scholarships', done: true, component: ScholarshipSection },
  { key: 'positions', title: 'Placements', done: true, component: PositionsSection },
  { key: 'honours', title: 'Honours programs', summary: { value: 'Shortlist', label: '02', labelFirst: true }, component: HonoursSection },
  { key: 'tashForm', title: 'Support questionnaire', done: false, component: EmptySection },
]

const open = reactive<Record<string, boolean>>({ appointments: true })

function setAll(value: boolean) {
  for (const s of sections) open[s.key] = value
}
</script>

<template>
  <ApplicantHeader />
  <ApplicantDetails />

  <main class="data">
    <div class="data-head">
      <h2>Applicant data</h2>
      <div class="data-actions">
        <button class="icon-btn" title="Expand all" @click="setAll(true)">
          <AppIcon name="unfold-more" :size="18" />
        </button>
        <button class="icon-btn" title="Collapse all" @click="setAll(false)">
          <AppIcon name="unfold-less" :size="18" />
        </button>
        <button class="btn btn-soft">
          <AppIcon name="filter" :size="16" />
          Record view
        </button>
      </div>
    </div>

    <div class="list">
      <AccordionSection
        v-for="s in sections"
        :key="s.key"
        v-model:open="open[s.key]"
        :title="s.title"
      >
        <template v-if="s.meta" #meta>{{ s.meta() }}</template>
        <template #summary>
          <template v-if="s.done !== undefined">
            <span class="done-badge" :class="s.done ? 'yes' : 'no'">
              <AppIcon :name="s.done ? 'check' : 'close'" :size="12" />
            </span>
            <span>{{ s.done ? 'Done' : 'Not done' }}</span>
          </template>
          <template v-else-if="s.key === 'appointments'">
            <span class="big">{{ appointmentsState.list.length }}</span>
            <span>{{ s.summary?.label }}</span>
          </template>
          <template v-else-if="s.summary?.labelFirst">
            <span>{{ s.summary.label }}</span>
            <span class="big">{{ s.summary.value }}</span>
          </template>
          <template v-else>
            <span class="big">{{ s.summary?.value }}</span>
            <span v-if="s.summary?.label">{{ s.summary.label }}</span>
          </template>
        </template>
        <component :is="s.component" :section-key="s.key" />
      </AccordionSection>
    </div>
  </main>

  <SmartAssistant />
</template>

<style scoped>
.data {
  padding: 30px;
  /* Room for the floating assistant button (60px tall, 30px off the bottom) plus the
     normal page padding, so the last section isn't hidden behind it. */
  padding-bottom: calc(30px + 60px + 30px);
}
.data-head {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}
h2 {
  font-size: 22px;
  font-weight: 600;
  color: var(--c-brand);
}
.data-actions {
  margin-inline-start: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.big {
  font-size: 22px;
  font-weight: 500;
  color: var(--c-text);
}
.done-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  color: #fff;
}
.done-badge.yes {
  background: #27ae60;
}
.done-badge.no {
  background: #e5484d;
}
</style>

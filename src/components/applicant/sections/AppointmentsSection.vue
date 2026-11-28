<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import AddAppointmentModal from '../AddAppointmentModal.vue'
import { appointmentsState } from '@/data/mock'

const showModal = ref(false)
</script>

<template>
  <div class="toolbar">
    <button class="icon-btn"><AppIcon name="columns" :size="18" /></button>
    <button class="icon-btn"><AppIcon name="filter" :size="18" /></button>
    <span class="hint">
      <b>{{ appointmentsState.list.length }}</b> appointments - click a row for full details and editing
    </span>
    <span class="add-wrap" :class="{ blocked: appointmentsState.hasBlocking }">
      <button
        class="btn btn-primary"
        :disabled="appointmentsState.hasBlocking"
        @click="showModal = true"
      >
        <AppIcon name="plus" :size="16" />
        Add appointment
      </button>
      <span v-if="appointmentsState.hasBlocking" class="tooltip">
        There is a blocking appointment,<br />no new appointment can be added
      </span>
    </span>
  </div>

  <div class="table-wrap">
    <table class="table clickable">
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Appointment</th>
          <th>Topic</th>
          <th>Status</th>
          <th>Status reason</th>
          <th>Close reason</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(s, i) in appointmentsState.list" :key="i">
          <td>{{ s.date }}</td>
          <td>{{ s.type }}</td>
          <td>{{ s.name }}</td>
          <td>{{ s.topic }}</td>
          <td><StatusBadge :status="s.status" /></td>
          <td>{{ s.statusReason }}</td>
          <td>{{ s.closeReason }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <AddAppointmentModal v-if="showModal" @close="showModal = false" />
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.hint {
  font-size: 14px;
  font-weight: 500;
}
.hint b {
  font-size: 16px;
}
.add-wrap {
  position: relative;
  margin-inline-start: auto;
}
.tooltip {
  display: none;
  position: absolute;
  bottom: calc(100% + 10px);
  right: -28px;
  padding: 6px 10px;
  border-radius: 4px;
  background: #e6e6e6;
  color: var(--c-text-2);
  font-size: 14px;
  line-height: 1.3;
  white-space: nowrap;
}
.tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  border: 7px solid transparent;
  border-top-color: #e6e6e6;
  transform: translateX(-50%);
}
.add-wrap.blocked:hover .tooltip {
  display: block;
}
</style>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import MockupSettings from './MockupSettings.vue'

const route = useRoute()

const links: { to: string; label: string }[] = [
  { to: '/', label: 'Applicant record' },
  { to: '/interview', label: 'Admissions interview' },
]

function print() {
  window.print()
}
</script>

<template>
  <header class="navbar">
    <nav class="links">
      <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="link" :class="{ active: route.path === link.to }">
        {{ link.label }}
      </RouterLink>
    </nav>
    <div class="actions">
      <MockupSettings />
      <button v-if="route.path === '/'" class="btn btn-soft print" @click="print">
        <AppIcon name="print" :size="16" />
        Print
      </button>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 48px;
  height: 56px;
  padding: 0 20px;
  background: var(--c-surface);
}
.links {
  display: flex;
  gap: 8px;
}
.link {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 20px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  color: var(--c-primary-dark);
  text-decoration: none;
  transition: background 0.15s;
}
.link:hover {
  background: #f5f8fb;
}
.link.active {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.actions {
  margin-inline-start: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}
.print {
  height: 32px;
}
</style>

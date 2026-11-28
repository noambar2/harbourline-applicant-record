<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { searchPeople } from '@/data/people'

const navQuery = ref('')

// The mockup has a single full record, so a match simply brings that record back to the top.
function onSearch() {
  if (searchPeople(navQuery.value)[0]) window.scrollTo({ top: 0 })
  navQuery.value = ''
}

function print() {
  window.print()
}
</script>

<template>
  <header class="navbar">
    <RouterLink to="/" class="logo" aria-label="Harbourline Admissions · Applicant record">
      <svg class="mark" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="currentColor" />
        <path d="M10 8v13M22 8v13M10 14.5h12" stroke="#fff" stroke-width="3" stroke-linecap="round" />
        <path d="M7 25.5c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0 3 1.3 4.5 0" stroke="#5fc4e8" stroke-width="1.8" fill="none" stroke-linecap="round" />
      </svg>
      <span>Harbourline <b>Admissions</b></span>
    </RouterLink>
    <span class="product">Applicant record</span>
    <div class="actions">
      <form class="search nav-search" @submit.prevent="onSearch">
        <AppIcon name="search" :size="18" />
        <input v-model="navQuery" type="text" placeholder="Search by ID or name" />
      </form>
      <button class="btn btn-soft print" @click="print">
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
.logo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: var(--c-brand);
  text-decoration: none;
  white-space: nowrap;
}
.logo b {
  font-weight: 700;
}
.product {
  margin-inline-start: -32px;
  padding-inline-start: 16px;
  border-inline-start: 1px solid var(--c-border);
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
  color: var(--c-primary-dark);
  white-space: nowrap;
}
.actions {
  margin-inline-start: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}
.nav-search {
  width: 240px;
}
.print {
  height: 32px;
}
</style>

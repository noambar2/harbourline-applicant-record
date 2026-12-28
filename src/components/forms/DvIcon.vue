<script setup lang="ts">
// Extra icons the interview page needs that AppIcon doesn't have.
const paths = {
  calendar:
    'M7 2h1.5v2h7V2H17v2h1.5A2.5 2.5 0 0 1 21 6.5v12a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-12A2.5 2.5 0 0 1 5.5 4H7V2Zm-1.5 3.5a1 1 0 0 0-1 1V9h15V6.5a1 1 0 0 0-1-1h-13Zm-1 5v8a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-8h-15ZM7 12.5h4V14H7v-1.5Zm0 3h7V17H7v-1.5Z',
  warning: 'M12 2.5 23 21.5H1L12 2.5Zm-1 7v6h2v-6h-2Zm0 7.5v2h2v-2h-2Z',
  copy: 'M8 3h11a2 2 0 0 1 2 2v11h-1.6V5a.4.4 0 0 0-.4-.4H8V3Zm-3 4h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm0 1.6a.4.4 0 0 0-.4.4v10c0 .22.18.4.4.4h10a.4.4 0 0 0 .4-.4V9a.4.4 0 0 0-.4-.4H5Z',
  // A circle with a line through it: closed for placement.
  block: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM3.8 12A8.2 8.2 0 0 1 12 3.8c1.9 0 3.65.64 5.04 1.73L5.53 17.04A8.16 8.16 0 0 1 3.8 12Zm8.2 8.2a8.16 8.16 0 0 1-5.04-1.73L18.47 6.96A8.2 8.2 0 0 1 12 20.2Z',
} as const

export type DvIconName = keyof typeof paths

defineProps<{ name: DvIconName; size?: number }>()
</script>

<template>
  <svg :width="size ?? 18" :height="size ?? 18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="dv-icon">
    <path :d="paths[name]" fill-rule="evenodd" />
  </svg>
</template>

<style scoped>
.dv-icon {
  flex-shrink: 0;
  display: block;
}
</style>

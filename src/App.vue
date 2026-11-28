<script setup lang="ts">
import NavBar from './components/NavBar.vue'
import OverflowTip from './components/OverflowTip.vue'
</script>

<template>
  <NavBar />
  <RouterView :key="$route.fullPath" />
  <OverflowTip />
</template>

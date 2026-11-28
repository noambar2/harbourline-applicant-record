import { createRouter, createWebHashHistory } from 'vue-router'
import ApplicantView from '@/views/ApplicantView.vue'

// Hash history so deep links work on GitHub Pages without a 404 fallback.
export default createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'applicant', component: ApplicantView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

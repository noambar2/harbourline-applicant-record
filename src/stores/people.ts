// Favourite applicants, kept per browser.
import { reactive, watch } from 'vue'

const KEY = 'harbourline-admissions-people'

function load(): { favorites: string[] } {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (Array.isArray(saved.favorites)) return { favorites: saved.favorites }
  } catch {}
  return { favorites: ['214567890', '207731542', '211356790'] }
}

export const peopleState = reactive(load())

watch(peopleState, (s) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {}
})

export const isFavorite = (idNumber: string) => peopleState.favorites.includes(idNumber)

export function toggleFavorite(idNumber: string) {
  const i = peopleState.favorites.indexOf(idNumber)
  if (i === -1) peopleState.favorites.unshift(idNumber)
  else peopleState.favorites.splice(i, 1)
}

import { defineStore } from 'pinia'
import { ref } from 'vue'
export const handelOpen = defineStore('aside-open', () => {
  const isCollapse = ref(false)
  const changeISCollapse = () => {
    isCollapse.value = !isCollapse.value
  }
  return {
    isCollapse,
    changeISCollapse,
  }
})

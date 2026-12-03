import { ref } from 'vue'

const isOpen = ref(false)

export function useSettingsDialog() {
  function open() {
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  function setOpen(value: boolean) {
    isOpen.value = value
  }

  return {
    isOpen,
    open,
    close,
    setOpen,
  }
}

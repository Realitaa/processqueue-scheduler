import { ref, watch, type WatchSource } from 'vue'
import { parseSavedState, serializeState, STORAGE_KEY, type SavedState } from '../lib/persistence'

/**
 * Keeps the application state in localStorage. Storage may be blocked or full,
 * in which case the application simply runs without remembering anything.
 */
export function usePersistence() {
  function read(): Partial<SavedState> {
    try {
      return parseSavedState(localStorage.getItem(STORAGE_KEY))
    } catch {
      return {}
    }
  }

  const active = ref(false)

  /** Call once restoring is done, so defaults never overwrite the saved state. */
  function start() {
    active.value = true
  }

  /** `snapshot` returns null while the state is in between two consistent ones. */
  function persist(snapshot: WatchSource<SavedState | null>) {
    watch(
      [snapshot, active],
      ([state]) => {
        if (!active.value || !state) return
        try {
          localStorage.setItem(STORAGE_KEY, serializeState(state))
        } catch {
          // Not remembering progress is acceptable; failing the app is not.
        }
      },
      { deep: true },
    )
  }

  function clear() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing was stored if storage is unavailable.
    }
  }

  return { read, start, persist, clear }
}

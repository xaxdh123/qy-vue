// import { useRoute } from 'vue-router'
import { isRef, ref, onActivated } from 'vue'
import type { Ref } from 'vue'
function useActivated(queryKey: string, callback: () => void) {
  // const route = useRoute()
  const query = ref(route.query[queryKey])

  onActivated(() => {
    // const currentQuery = route.query[queryKey]
    // if (currentQuery !== query.value) callback()
  })
}

export default useActivated

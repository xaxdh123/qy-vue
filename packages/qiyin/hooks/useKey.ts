import { ref } from "vue";
import type { Ref } from 'vue'

export default function () {
  const key = ref(0)

  const updateKey = () => key.value++

  return [key, updateKey] as [Ref<number>, () => void]
}
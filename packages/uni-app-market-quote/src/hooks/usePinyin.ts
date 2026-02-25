import { getFirstLetter } from '@/utils'
import { watch, ref } from 'vue'
import type { Ref } from 'vue'

export default function (str: Ref<string>) {
  const firstLetter: Ref<string> = ref('')
  watch(str, () => {
    firstLetter.value = getFirstLetter(str.value) as string
  }, {
    immediate: true
  })
  return firstLetter
}

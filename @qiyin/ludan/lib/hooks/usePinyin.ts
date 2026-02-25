import { to } from 'await-to-js'
import { getFirstLetter } from '@lib/utils'
import request from '@lib/utils/request'
import { watch, ref } from 'vue'
import type { Ref } from 'vue'
import { watchDebounced } from '@vueuse/core'

export default function (str: Ref<string>, replaceSpace: Boolean = true) {
  const firstLetter: Ref<string> = ref('')
  watchDebounced(
    str,
    async () => {
      if (!str.value) return
      const [err, res] = await to(
        request({
          url: '/permission-api/common/getAlpha',
          method: 'GET',
          params: {
            name: str.value
          }
        })
      )
      if (!err) {
        firstLetter.value = res.data
        if (replaceSpace) {
          firstLetter.value = firstLetter.value.replace(/\s/g, '')
        }
      } else {
        console.error(err)
      }
    },
    {
      immediate: true,
      debounce: 500
    }
  )
  return firstLetter
}

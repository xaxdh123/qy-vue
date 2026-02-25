import { useRequest } from 'vue-request'
import { GlobalAPI } from '@api/index'
import { storeToRefs } from 'pinia'
import { ref, reactive } from 'vue'
import type { GlobalConfig } from '@qiyin/types'

export default function (id: number) {
  const mapping: Record<string, string> = reactive({})
  const configs = ref<GlobalConfig>([])

  const { loading, run, error } = useRequest(GlobalAPI.getConfig as any, {
    manual: true
  })

  function getKeyValue(list: GlobalConfig) {
    for (const item of list) {
      mapping[item.globalKey] = item.globalValue
    }
  }

  const getConfig = async () => {
    let data
    const res = (await run({ num: id })) as any
    if (error.value) return
    data = res.data

    configs.value = data
    getKeyValue(data)
  }

  return {
    loading,
    error,
    mapping,
    configs,
    getConfig
  }
}

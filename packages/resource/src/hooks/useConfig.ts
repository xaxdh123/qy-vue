import { useRequest } from 'vue-request'
// import { GetConfigAPI } from '@api/index' //因为后端接口不同步
import { storeToRefs } from 'pinia'
import { ref, reactive } from 'vue'
import type { GlobalConfig } from '@qiyin/types'

export default function (id: number) {
  const mapping: Record<string, string> = reactive({})
  const configs = ref<GlobalConfig>([])

  // const { loading, run, error } = useRequest(GetConfigAPI.getConfig as any)

  function getKeyValue(list: GlobalConfig) {
    for (const item of list) {
      mapping[item.globalKey] = item.globalValue
    }
  }

  const getConfig = async () => {
    let data
    const res = (await run({num: id})) as any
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

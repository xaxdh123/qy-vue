import { useRequest } from 'vue-request'
import { GlobalAPI } from '@/api/system'
import useStateStore from '@/store/modules/state'
import { storeToRefs } from 'pinia'
import { ref, reactive } from 'vue'
import type { GlobalConfig } from '@/typings'

export default function (id: number) {
  const stateStore = useStateStore()
  const { config } = storeToRefs(stateStore)

  const mapping: Record<string, string> = reactive({})
  const configs = ref<GlobalConfig>([])

  const { loading, run, error } = useRequest(GlobalAPI.getConfig as any)

  function getKeyValue (list: GlobalConfig) {
    for (const item of list) {
      mapping[item.globalKey] = item.globalValue
    }
  }

  const getConfig = async () => {
    let data
    if (config.value[id]) {
      data = config.value[id]
    } else {
      const res = await run(id) as any
      if (error.value) return
      data = res.data
    }

    configs.value = data
    getKeyValue(data)
    stateStore.setConfig(id, data)
  }

  return {
    loading,
    error,
    mapping,
    configs,
    getConfig
  }
}

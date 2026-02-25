import { to } from 'await-to-js'
// import useStateStore from '@/store/modules/state'
// import { storeToRefs } from 'pinia'
import { ref, reactive, onMounted, watch } from 'vue'

export type CodeTemplate<T = string> = T extends string
  ? `${T}-${string}`
  : never

export interface GlobalConfigItem {
  idConfig: number
  category: number
  globalKey: string
  globalValue: string
}

export type GlobalConfig = GlobalConfigItem[]

export default function (api: (...args: any[]) => any) {
  // const stateStore = useStateStore()
  // const { config } = storeToRefs(stateStore)

  return function (id: number, manual = true) {
    const mapping: Record<string, string> = reactive({})
    const config = ref<GlobalConfig>([])
    const loading = ref(false)
    const error = ref(null)

    

    function getKeyValue(list) {
      for (const item of list) {
        mapping[item.globalKey] = item.globalValue
      }
    }

    // watch(
    //   () => config,
    //   () => {
    //     if (config.value[id]) {
    //       configs.value = config.value[id] ?? []
    //     }
    //   },
    //   {
    //     deep: true
    //   }
    // )

    const getConfig = async () => {
      loading.value = true
      let data
      if (config.value[id]) {
        data = config.value[id]
      } else {
        // stateStore.setConfig(id, []) 
        const [err, res]: [any, any] = await to(api({ num: id }))
        if (err) {
          error.value = err
          // stateStore.setConfig(id, null)
        } else {
          data = res.data
        }
      }

      // configs.value = data
      getKeyValue(data)
      // stateStore.setConfig(id, data)
      loading.value = false
    }

    if(!manual) getConfig()

    return {
      loading,
      error,
      mapping,
      // configs,
      config,
      getConfig
    }
  }
}

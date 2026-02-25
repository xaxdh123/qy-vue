import request from '@lib/utils/request'
import to from 'await-to-js'
import { noop } from 'lodash-es'
import { onMounted, ref } from 'vue'

interface Options {
  manual?: boolean
  onLoad?: Function
  default?: any
}

export default function (key, opts: Options = {}) {
  opts = Object.assign(
    {
      manual: false,
      onLoad: noop
    },
    opts
  )

  const loading = ref(false)
  const error = ref(false)
  const data = ref(opts.default ? [opts.default] : [])

  onMounted(() => {
    init()
  })
  async function init() {
    if (opts.manual) return
    getCache()
  }

  async function getCache() {
    loading.value = true
    const [err, res] = await to(
      request({
        url: '/permission-api/system/user/getCache',
        method: 'GET',
        params: {
          key
        }
      })
    )
    if (!err) {
      data.value = res.data.length ? res.data : data.value
      opts.onLoad(data.value)
    } else {
      error.value = true
    }
    loading.value = false
  }

  async function setCache(key, value, cb) {
    const [err, res] = await to(
      request({
        url: '/permission-api/system/user/setCache',
        method: 'POST',
        data: {
          key,
          value
        }
      })
    )
    if (!err) {
      return true
    }
    throw err
  }

  return {
    data,
    error,
    getCache,
    setCache,
    loading
  }
}

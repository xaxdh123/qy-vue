import { pinyin } from 'pinyin-pro'
import { computed } from 'vue'
import pako from 'pako'

export function getFirstLetter(str: any) {
  const list = pinyin(str, { type: 'array', toneType: 'none' })
  return list?.map((i) => i.charAt(0).toUpperCase()).join('')
}

const STATIC_DEV_PORT_MAP = {
  permission: 80,
  resource: 31100,
  foundation: 31600,
  quotation: 31680,
  production: 31300,
  repository: 31900,
  market: 31890,
  erp: 31800,
  'quotate-page': 31690
}
export function getSystem(app: string) {
  const cur_port = computed(() => {
    if (process.env.NODE_ENV != 'production' && app in STATIC_DEV_PORT_MAP) {
      return STATIC_DEV_PORT_MAP[app]
    }
    return location.port
  })
  const portStr =
    (['', '80'].includes(cur_port.value) ? '' : ':') + cur_port.value
  return `${location.protocol}//${location.hostname}${portStr}/${app}/`
}

export function parseUrlSystem(url: string) {
  const match = url.match(/^https?:\/\/[^\/]+\/([^\/?#]+)/)
  return match ? match[1] : null
}

export function pakoParse(string) {
  function base64ToUint8Array(base64String) {
    let padding = '='.repeat((4 - (base64String.length % 4)) % 4)
    let base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/')

    let rawData = window.atob(base64)
    let outputArray = new Uint8Array(rawData.length)

    for (var i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }
  return pako.inflate(base64ToUint8Array(string), { to: 'string' })
}

// export function pakoEncode(string) {
//   const data = new TextEncoder().encode(string)
//   console.log(data)
//   return btoa(String.fromCharCode(...pako.deflate(data)))
// }

function uint8ToBase64(uint8Array) {
  let CHUNK_SIZE = 0x8000 // 32K chunks for safety
  let index = 0
  let length = uint8Array.length
  let result = ''
  let slice

  while (index < length) {
    slice = uint8Array.subarray(index, Math.min(index + CHUNK_SIZE, length))
    result += String.fromCharCode.apply(null, slice)
    index += CHUNK_SIZE
  }

  return btoa(result)
}

export function pakoEncode(string) {
  let uint8Array = new TextEncoder().encode(string)

  // 使用 Pako 压缩数据
  let compressedData = pako.gzip(uint8Array, { to: 'string' })

  // 将压缩后的数据转换为 Base64 编码
  let base64Encoded = uint8ToBase64(compressedData)

  return base64Encoded
}

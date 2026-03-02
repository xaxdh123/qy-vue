<template>
  <div>
    <el-image
      v-if="image"
      lazy
      class="border border-solid border-gray-200 h-full"
      fit="cover"
      :src="image"
      @error="emit('error')"
    >
      <template #error>
        <div class="bg-gray-50 h-full w-full flex items-center justify-center">
          <span
            class="icon-[uil--image-broken] text-gray-400"
            role="img"
            aria-hidden="true"
          ></span>
        </div>
      </template>
    </el-image>
    <div
      v-else-if="imageErr"
      class="bg-gray-50 h-full flex items-center justify-center"
    >
      <el-icon size="20">
        <PictureFilled />
      </el-icon>
    </div>
    <div
      v-else
      class="bg-gray-50 flex items-center justify-center"
      :style="{
        height: props.height + 'px',
        width: props.width + 'px'
      }"
    >
      <div
        class="icon-[line-md--loading-alt-loop] text-xl"
        role="img"
        aria-hidden="true"
      ></div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { PictureFilled } from '@element-plus/icons-vue'
import to from 'await-to-js'
import Compressor from 'compressorjs'

const props = defineProps({
  src: {
    type: String,
    default: ''
  },
  size: {
    type: Number
  },
  height: {
    type: [String, Number],
    default: 64
  },
  width: {
    type: [String, Number],
    default: 64
  },
  compressor: {
    type: Object
  }
})

const image = ref()
const imageErr = ref(false)

const emit = defineEmits(['error'])

onMounted(async () => {
  const [err, base64] = await to(getSrc(props.src))

  if (!err) {
    image.value = base64.b
  } else {
    imageErr.value = true
  }
})

async function getSrc(src) {
  if (!src) throw new Error()
  let opts = {
    w: 200,
    h: 200,
    q: 50
  }
  let params = ''
  const isDiansan = src?.includes('ys.diansan.com')
  src = src
    .replace(/http:\/\//, 'https://')
    .replace('ys.diansan.com', 'admin.qiyinbz.com')
  if (props.compressor) {
    opts = Object.assign(props.compressor ?? {}, {
      w: 200,
      h: 200,
      q: 50
    })
  }
  if (isDiansan) {
    params = `?small=true&style=image/resize,h_${opts.h},w_${opts.w}`
  } else {
    params = `?w=${opts.w}`
  }

  return new Promise((resolve, reject) => {
    fetch(src + params, { redirect: 'follow' })
      .then(async (response) => {
        if (!response.ok) throw new Error(src)
        return response.blob()
      })
      .then(
        (blob) => {
          const reader = new FileReader()
          reader.onloadend = function () {
            resolve({
              b: reader.result,
              s: blob.size / 1024 / 1024
            })
          }
          reader.readAsDataURL(blob)
        },
        (err) => {
          fetch(err.message)
            .then((response) => response.blob())
            .then(async (blob) => {
              new Compressor(blob, {
                width: opts.w,
                height: opts.h,
                success(result) {
                  const reader = new FileReader()
                  reader.onloadend = function () {
                    resolve({
                      b: reader.result,
                      s: blob.size / 1024 / 1024
                    })
                  }
                  reader.readAsDataURL(result)
                }
              })
            })
            .catch((err) => {
              reject(err)
            })
        }
      )
  })

  const url = src + params

  return url
}
</script>

<template>
  <div class="relative left-10" :key="updateKey">
    <div
      class="[&_.el-dialog\_\_body]:p-2 [&_.el-dialog\_\_header]:p-2 relative"
      title="将【数量】放置红框中"
      width="95vw"
      align-center
    >
      <p class="p-0 m-2 text-center text-red-600 text-base absolute z-50">
        将【数量】放置红框中
      </p>
      <div id="crop-img-wrapper" class="w-[300px] h-[300px]">
        <img id="crop_img" class="w-3/4 m-2" :src="imageUrl" />
      </div>
      <div class="absolute top-10 -left-[100px] flex flex-col">
        <slot></slot>
        <el-button
          @click="uploadImage"
          type="primary"
          class="w-full shadow !m-0"
          :loading="uploadLoading"
          >识别数量
        </el-button>
      </div>
      <div id="canvas-wrapper"></div>
    </div>
  </div>
</template>
<script lang="jsx" setup>
import { computed, ref, reactive, onMounted, nextTick, watch } from 'vue'
import { QiyinAPI } from '@/api/system'
import to from 'await-to-js'
import { ElButton, ElMessage } from 'element-plus'
import { isNumber } from '@qiyin/utils'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'
import Compressor from 'compressorjs'
import { useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { uniq } from 'lodash-es'

const props = defineProps({
  file: {
    type: Object,
    default: null
  }
})

const url = ref('')
const emit = defineEmits(['success', 'select-img'])
const createInstance = useCreateInstance()

defineExpose({
  getImage() {
    if (!imgFile) return null
    const image = cropperInstance.value.getCroppedCanvas()
    return image
  }
})

const updateKey = ref(1)
const imgFile = ref(props.file)
const cropperInstance = ref()
const uploadLoading = ref(false)
const form = reactive({
  taskTargetCount: undefined
})

watch(
  () => props.file,
  async () => {
    imgFile.value = props.file
    console.log(imgFile.value)

    updateKey.value++
    await nextTick()
    cropperInit()
  }
)

const imageUrl = computed(() => {
  if (!imgFile.value) return
  return imgFile.value.toString === '[object Object]'
    ? URL.createObjectURL(imgFile.value.raw)
    : imgFile.value
})

async function cropperInit() {
  const image = document.querySelector('#crop_img')
  var minAspectRatio = 0.5
  var maxAspectRatio = 1.5
  const cropper = new Cropper(image, {
    ready: function () {
      cropper.setDragMode('move')
      var containerData = cropper.getContainerData()
      var cropBoxData = cropper.getCropBoxData()
      const canvasData = cropper.getCanvasData()
      const height = 150
      const width = 150
      cropper.setCropBoxData({
        left: (containerData.width - width) / 2,
        top: (containerData.height - height) / 2,
        height,
        width
      })
    },
    cropmove: function () {
      var cropBoxData = cropper.getCropBoxData()
      var aspectRatio = cropBoxData.width / cropBoxData.height
      if (aspectRatio < minAspectRatio) {
        cropper.setCropBoxData({
          width: cropBoxData.height * minAspectRatio
        })
      } else if (aspectRatio > maxAspectRatio) {
        cropper.setCropBoxData({
          width: cropBoxData.height * maxAspectRatio
        })
      }
    }
  })
  cropperInstance.value = cropper
}

function compressImage(file) {
  var targetSize = 500 * 1024 // 500KB
  var quality = 1.0
  return new Promise((resolve, reject) => {
    function compress(file, quality) {
      new Compressor(file, {
        quality: quality,
        convertSize: 50000,
        // 其他参数...
        success(result) {
          if (result.size > targetSize) {
            // 继续递归压缩，降低quality
            compress(result, quality - 0.1)
          } else {
            // 处理压缩后的图片
            resolve(result)
          }
        },
        error(err) {
          // 处理压缩失败的情况
          console.error(err.message)
        }
      })
    }
    compress(file, quality)
  })
}

async function uploadImage() {
  uploadLoading.value = true
  const image = cropperInstance.value.getCroppedCanvas()
  document.querySelector('#canvas-wrapper').append(image)
  await nextTick()
  const imageRect = image.getBoundingClientRect()
  const canvas = document.createElement('canvas')
  document.querySelector('#canvas-wrapper').removeChild(image)
  canvas.width = imageRect.width
  canvas.height = imageRect.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(
    image,
    imageRect.width * 0.3 - 10, 
    imageRect.height * 0.4 - 10,
    imageRect.width * 0.4 + 20,
    imageRect.height * 0.2 + 20,
    0,
    0,
    imageRect.width * 0.4 + 20,
    imageRect.height * 0.2 + 20
  )

  canvas.toBlob(async (blob) => {
    const compressedImage = await compressImage(blob)
    var fileName = 'image.png' // 设置文件名
    var file = new File([compressedImage], fileName, { type: 'image/png' })
    const formData = new FormData()
    formData.append('image', file)
    try {
      const res = await fetch(
        import.meta.env.MODE === 'development'
          ? 'http://192.168.22.102:5000/ocr'
          : 'http://admin.qiyinbz.com:5000/ocr',
        {
          method: 'POST',
          body: formData
        }
      ).then((res) => res.json())
      uploadLoading.value = false
      if (res.code === 200) {
        const nums = uniq(res.data.join('|').match(/([\d]+)/g) ?? [])
        console.log(nums)

        if (!nums.length) {
          return ElMessage.warning('未识别到数字')
        } else if (nums.length === 1) {
          form.taskTargetCount = +nums[0]
          emit('success', {
            taskTargetCount: form.taskTargetCount
          })
          ElMessage.success('识别成功')
        } else {
          const { destroy } = createInstance(
            <qyDialog layout={false} title="识别到" onCancel={() => destroy()}>
              {nums.map((num) => {
                return (
                  <ElButton
                    onClick={() => {
                      form.taskTargetCount = +num
                      destroy()
                      emit('success', {
                        taskTargetCount: form.taskTargetCount
                      })
                    }}
                  >
                    {num}
                  </ElButton>
                )
              })}
            </qyDialog>
          )
        }
      } else {
        ElMessage.error(res.msg)
      }
    } catch (e) {
      console.log(e)

      uploadLoading.value = false
    }
  }, 'image/png')
}

onMounted(() => {
  cropperInit()
})
</script>
<style lang="scss">
#crop-img-wrapper {
  .cropper-crop-box {
    &::after {
      content: ' ';
      position: absolute;
      border: 3px dashed red;
      width: 40%;
      height: 20%;
      left: 30%;
      top: 40%;
    }
  }
}
</style>

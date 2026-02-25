<template>
  <div>
    <div
      class="[&_.el-dialog\_\_body]:p-2 [&_.el-dialog\_\_header]:p-2"
      title="将【数量】放置红框中"
      width="95vw"
      align-center
    >
      <p class="p-0 m-2 text-center text-red-600 text-lg">
        将【数量】放置红框中
      </p>
      <div id="crop-img-wrapper">
        <img id="crop_img" class="h-[60vh] w-3/4 m-2" :src="imageUrl" />
      </div>
      <div>
        <el-button
          @click="uploadImage"
          type="primary"
          size="large"
          class="mt-4 mb-2 w-full"
          :loading="uploadLoading"
          >提交图片
        </el-button>
      </div>
    </div>
  </div>
</template>
<script lang="tsx" setup>
import { computed, ref, reactive, onMounted } from 'vue'
import { QiyinAPI } from '@/api/system'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { isNumber } from '@qiyin/utils'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'
import Compressor from 'compressorjs'

const props = defineProps({
  details: {
    type: Object,
    default: null
  },
  file: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['success'])

const taskDetail = computed(() => {
  if (!props.details) return {}

  return props.details.produceTaskOrderVoList[0]
})

const imgFile = ref(props.file)
const cropperInstance = ref()
const uploadLoading = ref(false)
const form = reactive({
  taskOrderNo: taskDetail.value.taskOrderNo,
  taskTargetUser: undefined,
  taskTargetCount: undefined,
  taskRecordImage: '',
  taskTargetMachine: undefined,
  taskActualAmount: undefined
})

const imageUrl = computed(() => {
  if (!imgFile.value) return
  return URL.createObjectURL(imgFile.value.raw as any)
})

function cropperInit() {
  const image = document.querySelector('#crop_img') as HTMLImageElement
  var minAspectRatio = 0.5
  var maxAspectRatio = 1.5
  const cropper = new Cropper(image, {
    ready: function () {
      cropper.setDragMode('move')
      var containerData = cropper.getContainerData()
      var cropBoxData = cropper.getCropBoxData()
      const canvasData = cropper.getCanvasData()
      const height = canvasData.height / 2
      const width = canvasData.width / 2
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
          console.log(result, quality)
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
  const image = cropperInstance.value.getCroppedCanvas() as HTMLCanvasElement

  image.toBlob(async (blob) => {
    const compressedImage = await compressImage(blob) as Blob
    var fileName = 'image.png' // 设置文件名
    var file = new File([compressedImage], fileName, { type: 'image/png' })
    try {
      const res = (await QiyinAPI.uploadAndOcr(file)) as any
      uploadLoading.value = false
      if (res.code === 200) {
        ElMessage.success('图片提交成功')
        if (isNumber(+res.ocr)) {
          form.taskTargetCount = +res.ocr
        }
        form.taskRecordImage = res.urls.urls
        imgFile.value = null
        emit('success', {
          taskRecordImage: form.taskRecordImage,
          taskTargetCount: form.taskTargetCount
        })
      } else {
        ElMessage.error(res.msg)
      }
    } catch (e) {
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

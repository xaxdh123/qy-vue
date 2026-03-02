<template>
  <div class="w-44 h-44">
    <el-popover
      @show="handleFocus"
      placement="top-start"
      :width="200"
      trigger="hover"
    >
      <template #default>
        <div ref="wrapperRef">
          <el-input
            ref="inputRef"
            placeholder="粘贴图片上传"
            @paste="handplePaste"
          ></el-input>
        </div>
      </template>
      <template #reference>
        <el-upload
          ref="fileUpload"
          :fileList="fileList"
          :disabled="props.disabled"
          :before-upload="handleBeforeUpload"
          :on-error="handleUploadError"
          :multiple="props.multiple"
          :show-file-list="false"
          :headers="headers"
          :http-request="(opts) => uploadImage(opts)"
          :class="
            (props.isbutton ? '' : 'upload-file-uploader') +
            ' ' +
            (props.disabled ? 'avatar-disable' : 'avatar-uploader') +
            ' ' +
            'h-full w-full'
          "
        >
          <!-- 单选 显示 -->
          <div
            v-if="!props.multiple && fileList.length && props.isShow"
            class="img static h-full w-full"
          >
            <video
              v-if="props.isVideo"
              :src="fileList[0].url"
              class="object-cover"
            />
            <el-image
              v-else
              :src="fileList[0].url"
              class="object-cover"
            ></el-image>
            <div
              v-if="props.remove && !props.disabled"
              class="w-[15%] h-[15%] absolute top-1 right-1 rounded-sm bg-gray-200"
            >
              <span
                class="icon-[ep--delete] h-[100%] w-[100%]"
                @click.stop="removeFile(fileList[0])"
              ></span>
            </div>
            <div
              v-if="props.download"
              class="w-[15%] h-[15%] absolute bottom-1 right-1 rounded-sm bg-gray-200"
            >
              <span
                class="icon-[material-symbols-light--download-rounded] h-[100%] w-[100%]"
                @click.stop="downloadFile(fileList[0])"
              ></span>
            </div>
          </div>
          <div v-else>
            <div v-if="props.isbutton">
              <el-button type="primary">上传</el-button>
            </div>
            <el-icon v-else class="avatar-uploader-icon">
              <Plus />
            </el-icon>
          </div>
        </el-upload>
      </template>
    </el-popover>
  </div>
</template>

<script setup>
import { getToken } from '@/utils/auth'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
// import { getSystem } from '../../utils'
import to from 'await-to-js'
import usePopperMessage from '@lib/hooks/usePopperMessage'
import { nextTick } from 'vue'
import { request } from '@qiyin/utils'
/**
 * 图片上传
 * 支持按钮和图片样式
 * 支持单多个文件上传 默认单选
 * 多选图片本组件不展示单选展示 默认在本组件显示
 * 通过successUpload获取上传后的文件数据 格式为 [{}...]
 */

const props = defineProps({
  // 是否为视频
  isVideo: {
    type: Boolean,
    default: false
  },
  // 是否支持禁选
  disabled: {
    type: Boolean,
    default: false
  },
  // 是否支持图片删除
  remove: {
    type: Boolean,
    default: false
  },
  // 是否支持下载
  download: {
    type: Boolean,
    default: false
  },
  // 是否支持多选
  multiple: {
    type: Boolean,
    default: false
  },
  // 是否显示图片
  isShow: {
    type: Boolean,
    default: true
  },

  modelValue: [String, Object, Array],
  // 大小限制(MB) 默认5
  fileSize: {
    type: Number,
    default: 10
  },
  // 是否为按钮上传 按钮上传时
  isbutton: {
    type: Boolean,
    default: false
  },
  // 文件类型, 例如['png', 'jpg', 'jpeg']..
  fileType: {
    type: Array,
    default: () => [
      'doc',
      'xls',
      'xlsx',
      'ppt',
      'txt',
      'pdf',
      'png',
      'jpg',
      'bmp',
      'jpg',
      'tif',
      'gif',
      'pcx',
      'tga',
      'exif',
      'fpx',
      'svg',
      'psd',
      'cdr',
      'pcd',
      'dxf',
      'ufo',
      'eps',
      'ai',
      'raw',
      'WMF',
      'webp',
      'avif',
      'apng'
    ]
  },
  // 是否显示提示
  isShowTip: {
    type: Boolean,
    default: true
  },
  index: {
    type: Number,
    default: 0
  },
  api: {
    type: String,
    default: ''
  },
  method: {
    type: String,
    default: 'POST'
  }
})

const { proxy } = getCurrentInstance()
const emit = defineEmits(['successUpload'])
const number = ref(0)
const wrapperRef = ref()
const inputRef = ref()
const imgUploading = ref(false)
const headers = ref({ Authorization: 'Bearer ' + getToken() })
const fileList = ref([{}])

const msg = usePopperMessage()
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      let temp = 1
      // 首先将值转为数组
      const list = Array.isArray(val) ? val : props.modelValue.split(',')
      // 然后将数组转为对象数组
      fileList.value = list.map((item) => {
        if (typeof item === 'string') {
          item = { name: item, url: item }
        }
        item.uid = item.uid || new Date().getTime() + temp++
        return item
      })
    } else {
      fileList.value = []
      return []
    }
  },
  { deep: true, immediate: true }
)

async function handleFocus() {
  await nextTick()
  inputRef.value.focus()
}

function removeFile(data) {
  fileList.value = fileList.value.filter((val) => val.url !== data.url)
  emit('successUpload', fileList.value)
}

function downloadFile({ url }) {
  const x = new XMLHttpRequest()
  // x.open('GET', url.replace('http', 'https'), true)
  x.open('GET', url, true)
  x.responseType = 'blob'
  x.onload = function (e) {
    const urls = window.URL.createObjectURL(x.response)
    const a = document.createElement('a')
    a.href = urls
    a.target = '_blank'
    a.download = url
    a.click()
    a.remove()
  }
  x.send()
}

async function uploadImage(opts) {
  imgUploading.value = true
  const formData = new FormData()
  formData.append('files', opts.file)
  const [err, res] = await to(
    request({
      url: '/permission-api/common/uploads',
      method: 'POST',
      data: formData
    })
  )
  if (!err) {
    ElMessage.success('上传成功')
    if (props.multiple) {
      fileList.value.push({ ...res, url: res.urls })
    } else {
      fileList.value[0] = { ...res, url: res.urls }
    }
    emit('successUpload', fileList.value)
  } else {
    ElMessage.error('上传失败')
  }
  imgUploading.value = false
}

function handplePaste(e) {
  if (props.disabled) {
    return ElMessage.warning('处于禁止上传状态')
  }
  e.preventDefault()

  for (const clipboardItem of e.clipboardData.files) {
    if (clipboardItem.type.startsWith('image/')) {
      uploadImage({ file: clipboardItem })
    }
  }
}

// 上传前校检格式和大小
function handleBeforeUpload(file) {
  // 校检文件类型
  if (props.fileType.length) {
    const fileName = file.name.split('.')
    const fileExt = fileName[fileName.length - 1].toLowerCase()
    const isTypeOk = props.fileType.indexOf(fileExt) >= 0
    if (!isTypeOk) {
      proxy.$modal.msgError(
        `文件格式不正确, 请上传${props.fileType.join('/')}格式文件!`
      )
      return false
    }
  }
  // 校检文件大小
  if (props.fileSize) {
    const isLt = file.size / 1024 / 1024 < props.fileSize
    if (!isLt) {
      proxy.$modal.msgError(`上传文件大小不能超过 ${props.fileSize} MB!`)
      return false
    }
  }
  number.value++
  return true
}

// 上传失败
function handleUploadError() {
  proxy.$modal.msgError('上传文件失败')
}
</script>

<style scoped lang="scss">
.upload-file-uploader {
  border: 1px dashed #dcdfe6;
  border-radius: 6px !important;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  margin-bottom: 5px;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>

<style scoped>
.img .el-image {
  font-size: 28px !important;
  color: #8c939d;
  text-align: center;
  width: 100%;
  height: 100%;
}
:deep(.avatar-uploader .el-upload) {
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 100%;
  height: 100%;
}
.el-upload el-upload--text {
  width: 100% !important;
  height: 100% !important;
}
:deep(.avatar-disable .el-upload) {
  width: 100% !important;
  height: 100% !important;
}

.avatar-uploader .el-upload:hover {
  border-color: #dcdfe6;
}

.el-icon.avatar-uploader-icon {
  color: #8c939d;
  text-align: center;
  width: 100%;
  height: 100%;
}

.avatar-uploader .avatar {
  display: block;
  width: 100%;
  height: 100%;
}

:deep(.avatar-disable .el-upload) {
  /* border: 1px dashed var(--el-border-color); */
  border-radius: 6px;
  cursor: not-allowed;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}
.fileListStyle {
  position: relative !important;
}
</style>

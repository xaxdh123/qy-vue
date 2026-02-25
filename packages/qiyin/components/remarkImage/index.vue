<template>
  <div class="flex items-center flex-nowrap w-full">
    <div class="relative w-full">
      <input-text
        ref="remarkRef"
        placeholder="粘贴图片上传"
        :size="props.size"
        :value="remark"
        :rows="props.rows"
        :width="props.width"
        :formatter="remarkFormatter"
        :parser="remarkParser"
        :disabled="props.disabled"
        @change="(val) => (remark = val)"
        @blur="blur"
        @paste-image="handlePasteImage"
      />
      <el-popover
        placement="top-start"
        :width="400"
        trigger="hover"
        :disabled="!remarkImg"
      >
        <template #reference>
          <div ref="uploadBtnRef">
            <el-upload
              :style="{
                transform: 'translateY(-35%)'
              }"
              :disabled="imgUploading||props.disabled"
              class="absolute right-1.5 top-3.5 text-gray-500 w-[20px] cursor-pointer hover:text-blue-500 transition-color"
              :show-file-list="false"
              :http-request="(opts) => uploadImage(opts)"
            >
              <span
                v-if="imgUploading"
                class="icon-[line-md--loading-twotone-loop]"
                role="img"
                aria-hidden="true"
              ></span>
              <div v-else-if="!remarkImg">
                <span
                  title="上传图片"
                  class="icon-[ion--cloud-upload-outline]"
                  role="img"
                  aria-hidden="true"
                ></span>
              </div>
              <div v-else>
                <span
                  class="icon-[ph--images-thin]"
                  role="img"
                  aria-hidden="true"
                ></span>
              </div>
            </el-upload>
          </div>
        </template>
        <template #default>
          <div class="p-2">
            <img :src="remarkImg" class="w-full" />
            <div class="bg-gray-100 px-4 py-2 rounded">
              <div class="flex justify-between items-center">
                <span class="text-gray-500 text-xs">再次点击按钮修改图片</span>
                <el-button link size="small" type="danger" @click="deleteImage" :disabled="props.disabled"
                  >删除图片</el-button
                >
              </div>
            </div>
          </div>
        </template>
      </el-popover>
    </div>
  </div>
</template>
<script setup name="MaterialRemark">
import { Edit, Close } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
// import inputText from '@qiyin/components/productPreview/components/controls/input-text'
import inputText from './component/input-text'
import { getSystem } from '../../utils'
import to from 'await-to-js'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
import { request } from '@qiyin/utils'
import { parseRemarkText, formatRemarkText, parseRemarkWithImage } from './utils'

const props = defineProps({
  size: {
    type: String,
    default: 'default'
  },
  defaultValue: {
    type: String,
    default: ''
  },
  defaultImage: {
    type: String,
    default: ''
  },
  rows: {
    type: [String, Number],
    default: 6
  },
  width: {
    type: String,
    default: '330'
  },
  disabled: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['change'])

const msg = usePopperMessage()
const uploadBtnRef = ref()
const setRemark = ref()
const imgUploading = ref(false)
const remarkImg = ref()
const remark = ref('')
const remarkRef = ref()

watch(
  () => props.defaultValue,
  () => {
    if (!props.defaultValue) return
    remark.value = props.defaultValue
    if (remark.value) setRemark.value = true
    const { imageUrl } = parseRemarkText(remark.value)
    remarkImg.value = imageUrl
  },
  { immediate: true, deep: true }
)

watch(
  () => props.defaultImage,
  () => {
    remarkImg.value = props.defaultImage
  },
  { immediate: true }
)

// watch(remark, () => {
//   emit('change', remark.value)
// })



function blur() {
  emitChange()
}

function deleteImage() {
  remarkImg.value = ''
  const { text } = parseRemarkText(remark.value)
  remark.value = text
  emitChange()
}

function remarkFormatter(v) {
  return formatRemarkText(v)
}

function remarkParser(v) {
  return parseRemarkWithImage(v, remarkImg.value)
}

async function handlePasteImage(file, e) {
  await uploadImage({ file })
  msg(e.target, '上传图片成功')
}

async function uploadImage(opts) {
  if (opts.file.size > 51200 * 1000) {
    return ElMessage.error('图片过大')
  }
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
    remarkImg.value = res.urls
    // 直接通过组件方法设置值，避免触发parser/formatter
    const currentText = remark.value ? formatRemarkText(remark.value) : ''
    const newValue = parseRemarkWithImage(currentText, res.urls)
    remarkRef.value?.setValue(newValue)
    console.log(newValue, newValue + '2345')
    emitChange()
  }
  imgUploading.value = false
}

function emitChange() {
  emit('change', remark.value, remarkImg.value)
}
</script>

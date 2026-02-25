<template>
  <el-popover
    width="auto"
    placement="bottom"
    :trigger="props.visible ? null : 'click'"
    :popper-options="{
      boundariesElement: 'viewport',
      removeOnDestroy: true
    }"
    :visible="props.visible"
    ref="popoverRef"
    :popper-class="[
      'border-solid border-[1px] border-gray-400 product-preview product-container overflow-hidden'
    ]"
    :popper-style="{
      border: '1px solid #CDD0D6',
      backgroundColor: '#FAFAFA',
      minWidth: '30%',
      maxWidth: '70%',
      minHeight: '240px',
      padding: '20px 15px'
    }"
  >
    <template #reference>
      <slot name="icon" @click="setRemark = true">
        <el-button
          class="sm:[&_.el-icon]:text-[var(--product-primary)] ml-1"
          :icon="Edit"
          circle
          :size="props.size"
          text
          @click="setRemark = true"
        />
      </slot>
    </template>

    <template #default>
      <div class="relative remark-container" v-click-outside="handleAfterLeave">
        <input-text
          ref="remarkRef"
          placeholder="粘贴图片上传"
          label="备注"
          type="textarea"
          autosize
          class="[&_.el-input\_\_inner]:pr-[20px]"
          :size="props.size"
          :value="remark"
          :formatter="remarkFormatter"
          :parser="remarkParser"
          :readonly="props.readonly"
          @change="handleRemarkChange"
          @paste-image="handlePasteImage"
        />
        <el-popover
          placement="top-start"
          :width="400"
          trigger="hover"
          :disabled="!remarkImg"
        >
          <template #reference>
            <el-upload
              :style="{
                transform: 'translateY(-35%)'
              }"
              :disabled="imgUploading"
              class="absolute right-1.5 top-1/2 text-gray-500 cursor-pointer hover:text-blue-500 transition-color"
              :show-file-list="false"
              :http-request="(opts) => uploadImage(opts)"
            >
              <span
                v-if="imgUploading"
                class="icon-[line-md--loading-twotone-loop]"
                role="img"
                aria-hidden="true"
              ></span>
              <div v-else-if="!remarkImg && !props.readonly">
                <span
                  title="上传图片"
                  class="icon-[ion--cloud-upload-outline]"
                  role="img"
                  aria-hidden="true"
                ></span>
              </div>
              <div v-else-if="remarkImg">
                <span
                  class="icon-[ph--images-thin]"
                  role="img"
                  aria-hidden="true"
                ></span>
              </div>
            </el-upload>
          </template>
          <template #default>
            <div class="p-2">
              <img :src="remarkImg" class="w-full" />
              <div class="bg-gray-100 px-4 py-2 rounded">
                <div class="flex justify-between items-center">
                  <span class="text-gray-500 text-xs"
                    >再次点击按钮修改图片</span
                  >
                  <el-button
                    link
                    size="small"
                    type="danger"
                    @click="deleteImage"
                    >删除图片</el-button
                  >
                </div>
              </div>
            </div>
          </template>
        </el-popover>
      </div>
    </template>
  </el-popover>

  <!-- <span class="sm:[&_.el-icon]:text-[var(--product-primary)]">
      <el-button
        :icon="Close"
        circle
        size="small"
        text
        @click="setRemark = false"
      />
    </span> -->
</template>
<script setup name="MaterialRemark">
import { Edit, Close } from '@element-plus/icons-vue'
import { ElMessage, ClickOutside as vClickOutside } from 'element-plus'
import inputText from '../components/controls/input-text'
import { getSystem } from '../../../utils'
import to from 'await-to-js'
import useTrigger from '../useTrigger'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
import { getShortPath } from '../utils'
import { useStore } from '../context'
import { EMITTER_EVENTS } from '../constants'
import { request } from '@qiyin/utils'
import { unref } from 'vue'

const props = defineProps({
  size: {
    type: String,
    default: 'default'
  },
  attrItem: {
    type: Object,
    default: null
  },
  visible: {
    type: Boolean,
    default: null
  },
  readonly: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['change', 'visibleChange'])

const msg = usePopperMessage()
const {
  context: { unitMap, regularAttr, rules, emitter }
} = useStore()

const setRemark = ref()
const imgUploading = ref(false)
const remarkImg = ref()
const remark = ref(props.attrItem.select_sku_list[0]?.remark)
const remarkRef = ref()

const shortPath = getShortPath(props.attrItem).join('.')

handleRemarkChange(remark.value)

function handleRemarkChange(val) {
  props.attrItem.remark = val
  remark.value = val
  if (remark.value) {
    const match = remark.value.match(/(\[url\:(.*)?\])(.*)/)
    if (match) {
      remarkImg.value = match[2]
    } else {
      remarkImg.value = ''
    }
  } else {
    remarkImg.value = ''
  }
  emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, props.attrItem)
  emit('change', remark.value)
}

// 修改备注
emitter.on(EMITTER_EVENTS._SET_VALUE_REMARK, ({ attrPath, value }) => {
  if (shortPath !== attrPath) return

  handleRemarkChange(value)
  remark.value = value
})

function deleteImage() {
  remarkImg.value = ''
  const match = remark.value.match(/(\[url\:(.*)?\])(.*)/)
  if (match) remark.value = match[3]
  props.attrItem.remark = remark.value ? remark.value : ''
  emit('change', remark.value)
  emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, props.attrItem)
}

useTrigger(() => {
  // 清空备注内容与图片
  remark.value = ''
  props.attrItem.remark = ''
  remarkRef.value?.setValue?.('')
  remarkImg.value = ''
  // console.log(remarkRef.value, remarkImg.value)
  emit('change', '')
  emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, props.attrItem)
})

function remarkFormatter(v) {
  if (!v) return ''
  const match = v.match(/(\[url\:.*?\])(.*)/)
  if (match) return match[2]
  return v
}

function remarkParser(v) {
  if (remarkImg.value) return `[url:${remarkImg.value}]${v}`
  return v
}

async function handlePasteImage(file, e) {
  if (props.readonly) return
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
    const val =
      `[url:${res.urls}]` + (remark ? remarkFormatter(remark.value) : '')
    remark.value = val
    props.attrItem.remark = val
    emit('change', remark.value)
    emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, props.attrItem)
  }
  imgUploading.value = false
}

const handleAfterLeave = (event) => {
  if (!props.visible) {
    return
  }

  const isClickOutside = event.target.closest(
    '.el-popover__popper,.el-textarea__inner,.el-popper'
  )

  const isProductPreview = event.target.closest('.product-preview')

  const isRemarkContainer =
    event.target.querySelector('.remark-container') !== null

  // console.log('isClickOutside', isRemarkContainer, event.target)

  if (isRemarkContainer) {
    // console.log('没关闭，点在内部')
    return
  }

  if (isProductPreview) {
    emit('visibleChange', false)
    console.log('关闭了')
    return
  }

  if (!isClickOutside) {
    emit('visibleChange', false)
    console.log('关闭了')
    return
  }
}
</script>

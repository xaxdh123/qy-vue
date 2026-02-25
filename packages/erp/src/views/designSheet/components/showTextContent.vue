<template>
  <div
    class="relative"
    v-for="(row, index) in tableData"
    :key="row.flowCommentId || row.id"
  >
    <div ref="tableRef" class="editor-wrapper space-y-4 show-text-content">
      <div
        :ref="(el) => (imgToolbarRefs[index] = el)"
        v-show="showImageToolbarIndex === index"
        class="image-toolbar"
        @mousedown.prevent
      >
        <button type="button" class="size-btn" @click="setImageWidth('10%', index)">
          10%
        </button>
        <button type="button" class="size-btn" @click="setImageWidth('30%', index)">
          30%
        </button>
        <button type="button" class="size-btn" @click="setImageWidth('50%', index)">
          50%
        </button>
        <button type="button" class="size-btn" @click="setImageWidth('70%', index)">
          70%
        </button>
        <button type="button" class="size-btn" @click="setImageWidth('100%', index)">
          100%
        </button>
        <button type="button" class="size-btn" @click="setImageWidth(undefined, index)">
          复原
        </button>
      </div>
      <el-form
        label-width="120px"
        class="bg-white p-4 rounded border border-gray-200 border-solid"
      >
        <div class="flex">
          <div
            class="flow-comment-content h-[250px] w-7/12"
            v-if="row.flowCommentContent !== '<p></p>'"
          >
            <div
              :id="'order-content-' + index"
              class="max-h-[250px] overflow-auto border border-solid border-gray-200 rounded p-2 [&_p]:m-0"
              v-html="row.flowCommentContent"
            ></div>
          </div>
          <div class="flex-col w-5/12" v-if="row.flowCommentImg.length">
            <el-form-item label="上传人">
              <span>{{ row.flowCommentCreator }}</span>
            </el-form-item>
            <el-form-item label="附件">
              <div v-if="row.flowCommentImg && row.flowCommentImg.length">
                <div
                  v-for="(img, idx) in row.flowCommentImg"
                  :key="idx"
                  class="mb-2 flex items-center"
                >
                  <img
                    v-if="/\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i.test(img)"
                    :src="img"
                    style="cursor: pointer"
                    @click.prevent="downloadFileByUrl(img)"
                    class="max-w-[400px] max-h-[200px]"
                    loading="lazy"
                  />

                  <el-link
                    v-else
                    type="primary"
                    :underline="false"
                    @click.prevent="downloadFileByUrl(img)"
                    >{{ img }}</el-link
                  >

                  <div class="ml-2">
                    <el-button type="text" @click="() => downloadFileByUrl(img)"
                      >下载</el-button
                    >
                  </div>
                </div>
              </div>
              <div v-else>-</div>
            </el-form-item>
            <el-form-item label="提醒人">
              <span>{{ row.flowCommentAtName }}</span>
            </el-form-item>

            <el-form-item label="上传时间">
              <span>{{ YYYYMMDD(row.commentTime) }}</span>
            </el-form-item>
          </div>
          <el-empty
            v-else
            description="无工单文件"
            class="w-5/12 flex-wrap"
          ></el-empty>
        </div>
      </el-form>
    </div>
  </div>
</template>
<script setup lang="jsx">
import to from 'await-to-js'
import { reactive, ref } from 'vue'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import { ElMessage } from 'element-plus'
import { nextTick, onMounted, onBeforeUnmount } from 'vue'
import QuillEditor from '@qiyin/components/QuillEditor/index.vue'
import { initial } from 'lodash-es'
const props = defineProps({
  data: {
    type: Array,
    default: []
  }
})

const quillEditor = ref(null)
const tableData = ref([])
const tableRef = ref(null)

// 多条下的toolbar和高亮图片需要用下标区分
const imgToolbarRefs = ref([]) // 存储toolbar的DOM引用
const showImageToolbarIndex = ref(null) // 当前哪个index显示toolbar
const currentImgs = ref({}) // 存储每个index下被hover的图片

const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}

const init = async () => {
  tableData.value = props.data || []
  tableData.value.forEach((item) => {
    item.flowCommentImg = item.flowCommentImg
      ? String(item.flowCommentImg).split(',')
      : []
  })
}
init()

// 复制图片到剪贴板的辅助函数
async function copyImageToClipboard(src) {
  try {
    let blob = null
    try {
      const response = await fetch(src, { mode: 'cors' })
      blob = await response.blob()
    } catch (fetchErr) {
      blob = null
    }
    if (blob && navigator.clipboard && window.ClipboardItem) {
      try {
        const item = new ClipboardItem({ [blob.type]: blob })
        await navigator.clipboard.write([item])
        ElMessage.success('图片已复制到剪贴板')
        return
      } catch (writeErr) {
        // ignore
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(src)
        ElMessage.success('图片地址已复制到剪贴板')
        return
      } catch (writeTextErr) {}
    }
    try {
      const textarea = document.createElement('textarea')
      textarea.value = src
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'absolute'
      textarea.style.left = '-9999px'
      document.body.appendChild(textarea)
      textarea.select()
      textarea.setSelectionRange(0, textarea.value.length)
      const successful = document.execCommand && document.execCommand('copy')
      document.body.removeChild(textarea)
      if (successful) {
        ElMessage.success('图片地址已复制到剪贴板（兼容模式）')
        return
      }
    } catch (execErr) {
    }
    try {
      window.open(src, '_blank')
    } catch (openErr) {}
    ElMessage.info('已在新标签页打开图片，若需复制请手动保存或复制图片地址')
  } catch (err) {
    ElMessage.error('复制失败，浏览器不支持该操作')
  }
}


// 使用表单展示，不再使用表格列定义
const downloadFile = async (row) => {
  const url = Array.isArray(row.flowCommentImg)
    ? row.flowCommentImg[0]
    : row.flowCommentImg
  return downloadFileByUrl(url)
}

// 关键：每条数据维护自己的toolbar定位与图片
function positionToolbarForImage(imgEl, index) {
  if (!imgEl || !imgToolbarRefs.value[index]) return
  const wrapper = imgEl.closest('.editor-wrapper')
  const wrapperRect = wrapper
    ? wrapper.getBoundingClientRect()
    : { left: 0, top: 0 }
  const imgRect = imgEl.getBoundingClientRect()
  const toolbarEl = imgToolbarRefs.value[index]
  const top = imgRect.top - wrapperRect.top - (toolbarEl.offsetHeight || 36) - 8
  const left = Math.max(8, imgRect.left - wrapperRect.left)

  toolbarEl.style.top = `${top}px`
  toolbarEl.style.left = `${left}px`
}

function setImageWidth(percent, index) {
  const curImg = currentImgs.value[index]
  if (!curImg) return
  if (!percent) {
    curImg.style.width = null
    curImg.style.maxWidth = null
    curImg.setAttribute('data-width', null)
  } else {
    curImg.style.width = percent
    curImg.style.maxWidth = '100%'
    curImg.setAttribute('data-width', percent)
  }
  showImageToolbarIndex.value = null
}

onMounted(() => {
  try {
    let hideToolbarTimer = null
    const clearHideTimer = () => {
      if (hideToolbarTimer) {
        clearTimeout(hideToolbarTimer)
        hideToolbarTimer = null
      }
    }

    // 对每条数据的内容区分别绑定事件
    tableData.value.forEach((item, index) => {
      const editorRootEl = document.querySelector(`#order-content-${index}`)
      if (!editorRootEl) return

      // 鼠标移入图片时，显示对应toolbar
      const onRootMouseOver = (e) => {
        const t = e.target
        if (t && t.tagName === 'IMG') {
          currentImgs.value[index] = t
          nextTick().then(() => {
            positionToolbarForImage(t, index)
          })
          clearHideTimer()
          showImageToolbarIndex.value = index
        }
      }
      // 鼠标移开内容区时，关闭toolbar
      const onRootMouseOut = (e) => {
        clearHideTimer()
        hideToolbarTimer = setTimeout(() => {
          showImageToolbarIndex.value = null
          currentImgs.value[index] = null
        }, 180)
      }
      editorRootEl.addEventListener('mouseover', onRootMouseOver)
      editorRootEl.addEventListener('mouseout', onRootMouseOut)
    })

    nextTick().then(() => {
      // 每个toolbar自己的enter/leave控制
      imgToolbarRefs.value.forEach((toolbarEl, index) => {
        if (!toolbarEl) return
        toolbarEl.addEventListener('mouseenter', () => {
          clearHideTimer()
          showImageToolbarIndex.value = index
        })
        toolbarEl.addEventListener('mouseleave', () => {
          clearHideTimer()
          hideToolbarTimer = setTimeout(() => {
            showImageToolbarIndex.value = null
            currentImgs.value[index] = null
          }, 180)
        })
      })
    })
  } catch (e) {
    // ignore
  }
})

const downloadFileByUrl = async (url) => {
  if (!url) {
    return ElMessage.error('文件路径为空')
  }
  try {
    const response = await fetch(url)
    const blob = await response.blob()
    const objUrl = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = objUrl
    link.download = '附件'
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()

    window.URL.revokeObjectURL(objUrl)
    document.body.removeChild(link)
  } catch (error) {
    console.error('文件下载失败:', error)
    ElMessage.error('文件下载失败')
  }
}
</script>
<style lang="scss">
.image-toolbar {
  position: absolute;
  z-index: 60;
  display: flex;
  gap: 6px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(0, 0, 0, 0.08);
  padding: 4px 6px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.image-toolbar .size-btn {
  background: transparent;
  border: 0;
  padding: 4px 6px;
  font-size: 12px;
  cursor: pointer;
}

.image-toolbar .size-btn:hover {
  background: #f3f4f6;
  border-radius: 3px;
}

.tool {
  .ql-toolbar {
    display: none !important;
  }
  .ql-toolbar.ql-snow + .ql-container.ql-snow {
    border-top: 1px !important;
  }
}
/* labels */
.show-text-content .el-form-item__label {
  color: #374151; /* slate-700 */
  font-weight: 600;
  font-size: 13px;
}

/* comment content */
.flow-comment-content {
  color: #374151;
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
}
.flow-comment-content a {
  color: #2563eb; /* blue-600 */
  text-decoration: underline;
}
.flow-comment-content img {
  max-width: 100%;
  border-radius: 6px;
}

/* thumbnail list (if used) */
.image-thumb {
  display: flex;
  gap: 12px;
  align-items: center;
}
.image-thumb img {
  width: 120px;
  height: auto;
  border-radius: 8px;
}
.image-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* quill read-only styling inside the comment area */
.flow-comment-content :deep(.quill-root) {
  padding: 0;
  border: none;
  background: transparent;
}

/* responsive */
@media (max-width: 768px) {
  .show-text-content .el-form {
    padding: 12px;
    border-radius: 8px;
  }
  .image-thumb img {
    width: 96px;
  }
}
</style>

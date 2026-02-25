<template>
  <div class="comment-system-container p-2 bg-slate-100">
    <div
      class="flex bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200"
    >
      <aside
        class="w-64 border-r border-slate-200 bg-slate-50 flex flex-col shrink-0"
      >
        <div
          class="p-3 border-b bg-white sticky top-0 flex justify-between items-center"
        >
          <h3 class="text-xs p-0 m-0 font-bold text-slate-800 tracking-tight">
            评论轨迹 ({{ tableData.length }})
          </h3>
          <span
            v-permission="['erp:orders:comment']"
            class="px-3 py-1 border border-solid border-gray-400 cursor-pointer hover:shadow transition-all rounded text-xs"
            @click="addComment"
            >添加备注</span
          >
        </div>

        <div class="flex-1 custom-scrollbar">
          <div
            v-for="(item, index) in tableData"
            :key="item.id || index"
            @click="activeIndex = index"
            class="group cursor-pointer relative pl-4 py-2 border-l-2 transition-all"
            :class="
              activeIndex === index
                ? 'border-blue-600 bg-blue-100/40'
                : 'border-slate-200 hover:bg-slate-100'
            "
          >
            <div class="text-[10px] font-bold text-slate-400">
              {{ YYYYMMDD(item.commentTime) }}
            </div>
            <div class="text-xs font-bold text-slate-700 truncate mt-0.5">
              {{ item.flowCommentCreator }}
            </div>
            <div class="text-[11px] text-slate-500 line-clamp-1 opacity-70">
              {{ stripHtml(item.flowCommentContent) }}
            </div>
          </div>
        </div>
      </aside>

      <main class="flex-1 bg-white flex min-w-0">
        <div v-if="activeComment" class="flex-1 flex flex-col">
          <header
            class="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-white shadow-sm"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm"
              >
                {{ activeComment.flowCommentCreator?.charAt(0) }}
              </div>
              <div>
                <div class="text-sm font-bold text-slate-800">
                  {{ activeComment.flowCommentCreator }}
                </div>
                <div class="text-[10px] text-slate-400">
                  发布于 {{ YYYYMMDD(activeComment.commentTime) }}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span
                v-if="activeComment.flowCommentAtName"
                class="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold"
                >@{{ activeComment.flowCommentAtName }}</span
              >
              <el-button size="small" type="primary" link @click="copyContent"
                >复制内容</el-button
              >
            </div>
          </header>

          <div class="flex-1 p-5 custom-scrollbar">
            <div class="flex flex-col lg:flex-row gap-x-6 gap-y-2">
              <div class="flex-1 min-w-0">
                <div class="relative editor-wrapper group">
                  <div
                    v-show="showImageToolbar"
                    class="image-toolbar-mini"
                    :style="toolbarStyle"
                    @mousedown.prevent
                  >
                    <button
                      v-for="size in ['30%', '50%', '100%']"
                      :key="size"
                      class="!text-blue-600 font-bold"
                      @click="setImageWidth(size)"
                    >
                      {{ size }}
                    </button>
                    <button
                      class="!text-blue-600 font-bold"
                      @click="setImageWidth(undefined)"
                    >
                      还原
                    </button>
                  </div>

                  <div
                    class="prose prose-sm max-w-none flow-content-rich-compact [&_p]:!m-0"
                    id="active-comment-content"
                    v-if="activeComment.flowCommentContent"
                    v-html="activeComment.flowCommentContent"
                  ></div>
                </div>
              </div>

              <div class="w-full lg:w-80 shrink-0">
                <div
                  class="bg-slate-50 rounded-xl p-4 border border-slate-100 sticky top-0"
                >
                  <h4
                    class="m-0 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1"
                  >
                    <i class="el-icon-picture"></i> 附件资料
                  </h4>

                  <div
                    v-if="activeComment.flowCommentImg?.length"
                    class="flex gap-x-3"
                  >
                    <div
                      v-for="(img, idx) in activeComment.flowCommentImg"
                      :key="idx"
                      class="bg-white rounded-lg border border-slate-200 overflow-hidden hover:shadow-md transition-all group"
                    >
                      <div v-if="isImage(img)" class="flex flex-col">
                        <el-image
                          :src="img"
                          class="w-full h-48 object-cover cursor-zoom-in"
                          :preview-src-list="activeComment.flowCommentImg"
                          fit="cover"
                        />
                        <div
                          class="p-2 flex justify-between items-center bg-white"
                        >
                          <span
                            class="text-[10px] text-slate-400 font-mono truncate mr-2"
                            >IMAGE_{{ idx + 1 }}</span
                          >
                          <el-button
                            type="primary"
                            link
                            size="small"
                            @click="downloadFileByUrl(img)"
                            >下载</el-button
                          >
                        </div>
                      </div>
                      <div v-else class="p-3 flex items-center gap-3">
                        <div
                          class="w-10 h-10 bg-blue-50 text-blue-500 rounded flex items-center justify-center"
                        >
                          <i class="el-icon-document text-lg"></i>
                        </div>
                        <div class="flex-1 min-w-0">
                          <div
                            class="text-[11px] text-slate-600 truncate font-medium"
                          >
                            {{ img }}
                          </div>
                          <el-button
                            type="primary"
                            link
                            size="small"
                            @click="downloadFileByUrl(img)"
                            >立即下载</el-button
                          >
                        </div>
                      </div>
                    </div>
                  </div>
                  <el-empty
                    v-else
                    :image-size="40"
                    description="无附件"
                    class="py-4"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <el-empty v-else description="选择左侧轨迹以查看详情" />
      </main>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import { ElMessage } from 'element-plus'
import { useCreateInstance } from '@qiyin/hooks'
import QyDialog from '@qiyin/components/qyDialog'
import SetComment from '@/views/box/orders/setComment'
import { CommentsAPI } from '@/api/__generated__'
import to from 'await-to-js'

const props = defineProps(['flowId'])
const emit = defineEmits(['add-comment'])

const tableData = ref([])
const activeIndex = ref(0)
const showImageToolbar = ref(false)
const toolbarStyle = ref({ top: '0px', left: '0px' })
const currentImgEl = ref(null)

const createInstance = useCreateInstance()

watch(() => props.flowId, getComments, { immediate: true })

const activeComment = computed(() => tableData.value[activeIndex.value])

// 图片识别
const isImage = (url) => /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i.test(url)

// 纯文字预览提取
const stripHtml = (html) => {
  const tmp = document.createElement('DIV')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}

// ---------------- 图片工具栏逻辑 (重构版) ----------------
function setImageWidth(percent) {
  if (currentImgEl.value) {
    currentImgEl.value.style.width = percent || 'auto'
    showImageToolbar.value = false
  }
}

const updateToolbarPosition = (imgEl) => {
  const container = document.querySelector('#active-comment-content')
  const rect = imgEl.getBoundingClientRect()
  const contRect = container.getBoundingClientRect()

  toolbarStyle.value = {
    top: `${rect.top - contRect.top}px`,
    left: `${rect.left - contRect.left - 45}px`
  }
}

onMounted(() => {
  // 委托监听图片 hover
  document.addEventListener('mouseover', (e) => {
    if (
      e.target.tagName === 'IMG' &&
      e.target.closest('#active-comment-content')
    ) {
      currentImgEl.value = e.target
      updateToolbarPosition(e.target)
      showImageToolbar.value = true
    }
  })
  // 页面挂载后，确保图片宽度设置为 30%
  function setActiveCommentImagesWidth(percent = '30%') {
    const container = document.querySelector('#active-comment-content')
    if (!container) return
    const imgList = Array.from(container.querySelectorAll('img'))
    imgList.forEach(img => {
      img.style.width = percent
      img.style.maxWidth = '100%' // 防止超出容器
      img.style.height = 'auto'
    })
  }

  // 在评论内容变化时确保图片宽度生效
  watch(
    () => activeComment.value?.flowCommentContent,
    () => {
      nextTick(() => {
        setActiveCommentImagesWidth()
      })
    },
    { immediate: true }
  )
})

async function getComments() {
  const [err, res] = await to(
    CommentsAPI.getFlowComments({
      flowId: props.flowId
    })
  )
  if (!err) {
    tableData.value = (res.data || []).map((item) => ({
      ...item,
      flowCommentImg: item.flowCommentImg
        ? String(item.flowCommentImg).split(',')
        : []
    }))
  }
}

function addComment() {
  createInstance((destroy) => {
    return (
      <QyDialog
        layout={false}
        onCancel={() => {
          destroy()
        }}
        width="1200px"
        title="添加评论"
      >
        <SetComment
          id={props.flowId}
          onAdd={() => {
            getComments()
            destroy()
          }}
        />
      </QyDialog>
    )
  })
}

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

<style lang="scss" scoped>
/* 极致压缩间距 */
.comment-system-container {
  margin: 0 auto;
}

.custom-scrollbar {
  &::-webkit-scrollbar {
    width: 3px;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }
}

.flow-content-rich-compact {
  font-size: 13px;
  line-height: 1.6;
  color: #1e293b;

  :deep(p) {
    margin-bottom: 0.75rem;
  }
  :deep(img) {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 10px 0;
    border-radius: 8px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  }
}

/* 紧凑型图片工具栏 */
.image-toolbar-mini {
  @apply absolute z-50 flex flex-col gap-0.5 bg-slate-800 p-0.5 rounded shadow-lg;
  button {
    @apply px-1.5 py-0.5 text-[9px] text-blue-600 hover:bg-blue-100 rounded;
  }
}
</style>

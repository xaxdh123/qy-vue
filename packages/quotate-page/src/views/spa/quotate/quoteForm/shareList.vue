<template>
  <qy-dialog
    align-center
    width="1200px"
    :layout="false"
    @opened="init"
    @cancel="emit('close')"
    title="分享记录"
    :model-value="props.open"
  >
    <div v-if="!loading">
      <el-table border :data="data" height="70vh">
        <cols />
      </el-table>
    </div>
    <div v-else>
      <el-skeleton :rows="10"></el-skeleton>
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import ShareAPI from '@/api/quotation/ShareAPI'
import { useCol } from '@qiyin/hooks'
import to from 'await-to-js'
import dayjs from 'dayjs'
import { useClipboard } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { copy } from '@qiyin/utils'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  code: {
    type: String,
    default: null
  }
})
const emit = defineEmits(['close'])

const loading = ref(true)
const data = ref([])

async function init() {
  loading.value = true
  const [err, res] = await to(
    ShareAPI.getShareList({
      page: 1,
      pageSize: 99,
      sellingWareCode: props.code
    })
  )
  if (!err) {
    data.value = res.data.records
  }
  loading.value = false
}

const { cols } = useCol(
  [
    {
      label: '创建时间',
      prop: 'createTime',
      copy: true,
      render(h, { row }) {
        return (
          <span>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm:ss')}</span>
        )
      },
      width: 175
    },
    {
      label: '报价详情',
      prop: 'quoteOrderSummary',
      width: null,
      showOverflowTooltip: true
    },
    {
      label: '链接',
      prop: 'shareUrl',
      copy: true,
      width: 450
    }
  ],
  {
    width: 100
  }
)
function handleCopy(content) {
  // navigator clipboard 需要https等安全上下文

  if (navigator.clipboard && window.isSecureContext) {
    // navigator clipboard 向剪贴板写文本
    navigator.clipboard.writeText(content)
    ElMessage({
      showClose: true,
      message: '复制成功',
      type: 'success'
    })
  } else {
    // 创建text area
    let textArea = document.createElement('textarea')
    textArea.value = content
    // 使text area不在viewport，同时设置不可见
    textArea.style.position = 'absolute'
    textArea.style.opacity = 0
    textArea.style.left = '-999999px'
    textArea.style.top = '-999999px'
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    return new Promise((res, rej) => {
      // 执行复制命令并移除文本框
      document.execCommand('copy') ? res() : rej()
      textArea.remove()
      ElMessage({
        showClose: true,
        message: '复制成功',
        type: 'success'
      })
    })
  }
}
</script>

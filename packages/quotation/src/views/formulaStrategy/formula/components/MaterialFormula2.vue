<template>
  <el-dialog
    v-model="props.MaterialFormula2Flag"
    :title="'公式入参-' + row.formulaName || ''"
    @closed="close"
    @opened="open"
    width="80%"
    draggable
    :append-to-body="true"
    top="10%"
    z-index="2000"
  >
    <el-table
      :data="tableData"
      style="width: 100%"
      :border="true"
      @header-click="copyText"
      v-loading="loading"
    >
      <el-table-column
        prop="formulaName"
        label="名称"
        width="200"
        align="center"
      />
      <el-table-column
        prop="formulaResultDetail"
        label="计算明细(单击复制计算明细)"
        align="center"
        ><template #default="{ row }">
          <span>{{ row.formulaResultDetail }}</span>
        </template></el-table-column
      >
      <el-table-column
        prop="formulaResultPrice"
        label="结果"
        align="center"
        width="300"
      />
    </el-table>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits, watch } from 'vue'
import { ElMessage } from 'element-plus'
const props = defineProps({
  MaterialFormula2Flag: {
    type: Boolean,
    default: true
  },
  row: {
    type: Object,
    default: {}
  }
})

const loading = ref(true)

const tableData = ref([])
const emit = defineEmits()
const close = () => {
  emit('closeMaterialFormula2')
}
const open = () => {
  tableData.value[0] = props.row
  loading.value = false
}
const copyText = (column, event) => {
  if (column.label == '计算明细(单击复制计算明细)') {
    let str = tableData.value[0].formulaResultDetail.replace(
      /\【[^【]*\】/g,
      ''
    )

    handleCopy(str)
  }
}

function handleCopy(content) {
  // navigator clipboard 需要https等安全上下文

  if (navigator.clipboard && window.isSecureContext) {
    // navigator clipboard 向剪贴板写文本
    navigator.clipboard.writeText(content)
    ElMessage({
      showClose: true,
      message: '复制计算明细成功',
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
        message: '复制计算明细成功',
        type: 'success'
      })
    })
  }
}
</script>

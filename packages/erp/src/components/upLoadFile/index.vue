<template>
  <qy-dialog
    :model-value="props.open"
    :showFullscreen="false"
    :confirm-props="{
      loading: loading
    }"
    width="760px"
    top="59px"
    destroy-on-close
    draggable
    @cancel="emit('close')"
    @confirm="add"
    class="min-h[500px]"
  >
    <el-upload
      ref="fileUpload"
      multiple
      :before-upload="handleBeforeUpload"
      :file-list="fileList"
      :on-change="handleFilesChange"
      :show-file-list="false"
      :headers="headers"
      method="post"
      :auto-upload="false"
      class="upload-file-uploader"
      name="multipartFiles"
      :data="{
        id: props.data.id
      }"
    >
      <el-button type="success">添加文件</el-button>
    </el-upload>
    <qy-table :data="files" height="400px" class="mt-2">
      <el-table-column label="文件名" prop="name" width="620">
        <template #default="{ row }">
          <div :class="row.isEer ? 'text-[#f56c6c]' : ''">
            {{ row.name }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="right">
        <template #default="{ row, $index }">
          <el-link
            :underline="false"
            type="danger"
            @click="handleDelete($index)"
          >
            删除
          </el-link>
        </template>
      </el-table-column>
    </qy-table>
  </qy-dialog>
</template>

<script setup name="User" lang="jsx">
import to from 'await-to-js'
import { DianSanAPI, DesignAPI } from '@api/index'
import { submitProduce } from '@/api/design.js'
import { reactive, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, dayjs, ElLink, ElMessageBox } from 'element-plus'
import { RootAPI } from '@/api/system'
import { useCol, useHeight } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import FileUpload from '@/components/FileUpload'
import { getToken } from '@/utils/auth'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: null
  }
})

const loading = ref(false)
const fileType = ref([
  'doc',
  'docx',
  'pptx',
  'xls',
  'xlsx',
  'ppt',
  'txt',
  'pdf',
  'png',
  'ai',
  'cdr',
  'jpg',
  'bmp',
  'mpg',
  'DOC',
  'DOCX',
  'PPTX',
  'XLS',
  'XLSX',
  'PPT',
  'TXT',
  'PDF',
  'PNG',
  'AI',
  'CDR',
  'JPG',
  'BMP',
  'MPG'
])

const headers = ref({ Authorization: 'Bearer ' + getToken() })
const fileList = ref([])

const emit = defineEmits(['add', 'close'])

const files = ref([])
// 上传前校检格式和大小
function handleBeforeUpload(file, ...args) {
  // 校检文件类型
  if (fileType.value.length) {
    const fileName = file.name.split('.')
    const fileExt = fileName[fileName.length - 1]
    const isTypeOk = fileType.value.indexOf(fileExt) >= 0
    if (!isTypeOk) {
      return false
    }
  }
  // 校检文件大小
  // if (fileSize.value) {
  //   const isLt = file.size / 1024 / 1024 < fileSize.value
  //   if (!isLt) {
  //     ElMessage.error(`上传文件大小不能超过 ${fileSize.value} MB!`)
  //     return false
  //   }
  // }

  // files.push(file)
  // number.value++
  return true
}
function handleFilesChange(file) {
  files.value.push({ ...file, isEer: false })
}
function handleClosed() {
  emit('close')
}

function handleDelete(index) {
  files.value.splice(index, 1)
}

async function add() {
  loading.value = true
  // 将不符合格式的文件的文件名变成红色
  files.value.forEach((val, index) => {
    const fileName = val.name.split('.')
    const fileExt = fileName[fileName.length - 1]
    const isTypeOk = fileType.value.indexOf(fileExt) >= 0
    if (!isTypeOk) {
      files.value[index].isEer = true
    }
  })
  let formatter = files.value.some(
    (val, index) => handleBeforeUpload(val) === false
  )
  if (formatter) {
    loading.value = false
    return ElMessage.error(
      `文件格式不正确, 请上传${fileType.value.join('/')}格式文件!`
    )
  }
  let formData = new FormData()
  files.value.forEach((val) => {
    formData.append('multipartFiles', val.raw)
  })
  formData.append('id', props.data.id)
  const [err, res] = await to(submitProduce(formData))
  loading.value = false
  if (!err && res.success === 1) {
    ElMessage.success('上传成功')
    emit('add')
  } else {
    // ElMessageBox.alert(, '错误信息', {
    //   confirmButtonText: '确定'
    // })

    const res = await ElMessageBox.alert(
      `<div style="color: red; font-weight: bold; white-space: pre-wrap; max-width: 600px; overflow: auto;">${res.msg}</div>`,
      '错误提示',
      {
        confirmButtonText: '确定',
        dangerouslyUseHTMLString: true
      }
    )
  }
  

}
</script>

<template>
  <qyDialog
    :model-value="props.open"
    width="800px"
    top="59px"
    destroy-on-close
    :layout="false"
    draggable
    @cancel="handleClosed"
  >
    <el-upload
      class="upload-demo"
      drag
      :action="url"
        :show-file-list="false"
      :on-success="handleSuccess"
      :headers="headers"
      :data="{
        flowDesignId: props.data.flowDesignId,
        sysOrderNo: props.data.thirdOrderNo
      }"
    >
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        将文件拖拽到此处或<em>点击此处</em>
      </div>
    </el-upload>
    
  </qyDialog>
</template>

<script setup name="User" lang="jsx">
import to from 'await-to-js'
import { reactive, ref, computed } from 'vue'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { getToken } from '@/utils/auth'
const headers = ref({ Authorization: 'Bearer ' + getToken() })
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Array,
    default: []
  }
})

const url = ref(import.meta.env.VITE_APP_BASE_API + '/design/uploadDesignFile')
const emit = defineEmits(['add', 'close'])
const fileList = ref([])
function handleClosed() {
  emit('close')
}

const handleSuccess = (res) => {
  console.log(res)
  if (res.code === 200) {
    emit('add')
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(res.msg ? res.msg : '上传失败')
  }
}
</script>
<style lang="scss">
.tool {
  .ql-toolbar {
    display: none !important;
  }
  .ql-toolbar.ql-snow + .ql-container.ql-snow {
    border-top: 1px !important;
  }
}
</style>

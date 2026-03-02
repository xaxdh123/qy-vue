<template>
  <qy-dialog
    :model-value="props.open"
    width="596px"
    top="20px"
    destroy-on-close
    draggable
    @confirm="submitForm"
    @cancel="handleClosed"
  >
    <el-form inline>
      <el-input
        v-model="form.fileName"
        :rows="12"
        type="textarea"
        show-word-limit
        placeholder="请输入文件名"
      />
      <!-- <div class="text-center mt-4">
        <el-form-item>
          <el-button type="primary" @click="handleSubmit"> 确认 </el-button>
        </el-form-item>
      </div> -->
    </el-form>
  </qy-dialog>
</template>

<script setup name="User" lang="jsx">
import to from 'await-to-js'
import { BoardAPI, DianSanAPI } from '@api/index'
import { reactive, ref, computed, getCurrentInstance } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { RootAPI } from '@/api/system'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { usePaginationSelect, useCol, useCreateInstance } from '@qiyin/hooks'
import datchSubmitIndex from './batchSubmit'

const createInstance = useCreateInstance(getCurrentInstance())
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const form = reactive({
  fileName: '',
})

const formRef = ref(null)
const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}

async function submitForm() {
  const selection = form.fileName
    .split('\n')
    .filter((val) => val !== '')
    .map((item) => {
      return new Promise((resolve) => {
        DianSanAPI.getOrderByFileName({
          fileName: item
        }).then((res) => resolve({...res.data,fileName:item}))
      })
    })
  const res = await Promise.all(selection)
  emit('add',res.filter(val=> val !== null))
}

</script>

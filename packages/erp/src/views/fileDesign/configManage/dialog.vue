<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    :title="props.title"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <div class="controls">
        <el-form
          ref="formRef"
          :label-width="80"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <div class="grid grid-cols-2 gap-x-20 items-start">
            <el-form-item label="名称" prop="fileConfigName">
              <el-input
                v-model="form.fileConfigName"
                :disabled="props.isDetail"
                placeholder="请输入名称"
              />
            </el-form-item>
            <el-form-item label="地址" prop="webdavPath">
              <el-input
                v-model="form.webdavPath"
                :disabled="props.isDetail"
                placeholder="请输入地址"
              />
            </el-form-item>
            <el-form-item label="路径" prop="webdavUrl">
              <el-input
                v-model="form.webdavUrl"
                :disabled="props.isDetail"
                placeholder="请输入路径"
              />
            </el-form-item>
            <el-form-item label="账号" prop="webdavUsername">
              <el-input
                v-model="form.webdavUsername"
                :disabled="props.isDetail"
                placeholder="请输入账号"
              />
            </el-form-item>
            <el-form-item label="密码" prop="webdavPassword">
              <el-input
                v-model="form.webdavPassword"
                :disabled="props.isDetail"
                placeholder="请输入密码"
              />
            </el-form-item>
          </div>
          <logItem
            v-if="props.isDetail"
            :conditions="String(props.detail.fileConfigId)"
          />
        </el-form>
      </div>
      <div>
        <div style="text-align: center">
          <el-button
            v-if="!props.isDetail"
            type="primary"
            :loading="btnLoading"
            style="width: 250px; margin-top: 10px"
            @click="handleAddAttribute"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<script setup>
import { FileAPI } from '@api/index'
import logItem from '@/components/Log'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  isDetail: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: null
  },
  detail: {
    type: Object,
    default: null
  }
})
// const form = reactive({
//   fileConfigName: '',
//   addressPostno: '',
//   webdavPath: '',
//   remark: '',
//   addressDetail: '',
//   webdavUrl: ''
// })
const form = props.detail ? props.detail : []
const loading = ref(false)
const btnLoading = ref(false)
const formRef = ref(null)
const emit = defineEmits(['close', 'send'])

const rules = reactive({
  fileConfigName: [
    {
      required: true,
      message: '缺少名称',
      trigger: ['blur', 'change']
    }
  ],
  webdavPath: [
    {
      required: true,
      message: '缺少地址',
      trigger: ['blur', 'change']
    }
  ],
  webdavUrl: [
    {
      required: true,
      message: '缺少路径',
      trigger: ['blur', 'change']
    }
  ],
  webdavUsername: [
    {
      required: true,
      message: '缺少账号',
      trigger: ['blur', 'change']
    }
  ],
  webdavPassword: [
    {
      required: true,
      message: '缺少密码',
      trigger: ['blur', 'change']
    }
  ],
  remark: [
    {
      message: '缺少备注',
      trigger: 'blur'
    }
  ]
})
const run = props.isEdit
  ? FileAPI.updateErpProduceFileConfig
  : FileAPI.saveErpProduceFileConfig

async function handleAddAttribute() {
  loading.value = true
  const valid = await formRef.value?.validate()
  if (!valid) return
  const res = await run(form)
  if (res.code === 200) {
    emit('close')
    emit('send')
  }
  loading.value = false
}
function handleClosed() {
  emit('close')
}
function init() {}
</script>

<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}
.controls {
  margin-top: 24px;
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: not-allowed;
}
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
</style>

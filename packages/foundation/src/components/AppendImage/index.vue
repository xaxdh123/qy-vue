<template>
  <qy-dialog
    :model-value="props.open"
    width="350px"
    :title="form?.image ? '编辑图片' : '添加图片'"
    draggable
    @open="init"
    @cancel="emit('close')"
    @confirm="add"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="80px"
      label-position="right"
    >
      <!-- <el-form-item label="显示值" prop="label">
        <el-input v-model="form.label" />
      </el-form-item>
      <el-form-item label="出参值" prop="value">
        <el-input v-model="form.value" />
      </el-form-item> -->
      <el-form-item
        label="上传"
        prop="image"
        tooltip-effect="dark"
        show-overflow-tooltip
      >
        <el-upload
          class="avatar-uploader"
          :show-file-list="false"
          :http-request="(opts) => uploadImage(opts, true)"
        >
          <img
            v-if="form.image"
            :src="form.image"
            class="avatar h-full w-full"
          />
          <el-icon v-else class="avatar-uploader-icon">
            <Plus />
          </el-icon>
        </el-upload>
      </el-form-item>
    </el-form>
  </qy-dialog>
</template>

<script setup>
import to from 'await-to-js'
import { UploadAPI } from '@/api/system'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: null
  },
  title: {
    type: String,
    default: '添加选值'
  }
})

const form = reactive({
  label: '',
  value: '',
  sortNo: 0
})

const formRef = ref(null)
const rules = reactive({
  label: [
    {
      required: true,
      message: '缺少显示值',
      trigger: 'blur'
    }
  ],
  value: [
    {
      required: true,
      message: '缺少出参值',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少排序',
      trigger: 'blur'
    }
  ]
})
const emit = defineEmits(['add', 'close'])
async function validate() {
  const valid = await formRef.value.validate().catch((e) => {
    console.log(e)
  })
  if (!valid) return true
}
async function add() {
  const err = await to(validate())
  if (err[err.length - 1]) return
  emit('add', form)
  reset()
}

async function uploadImage(opts, valueUrl) {
  if (opts.file.size > 51200 * 1000) {
    return ElMessage.error('图片过大')
  }
  const res = await UploadAPI.upload(opts.file)
  form.image = res.urls
}

function reset() {
  const { label, value, sortNo } = toRefs(form)
  label.value = ''
  value.value = ''
  sortNo.value = 1
}

function init() {
  if (props.data) {
    Object.assign(form, props.data)
  }
}
</script>

<style lang="scss" scoped>
:deep(.attribute-type-container) {
  border: 1px solid #dfdfdf;
  padding: 12px;
  width: 100%;
}
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

:deep(.avatar-disable .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: not-allowed;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}
</style>

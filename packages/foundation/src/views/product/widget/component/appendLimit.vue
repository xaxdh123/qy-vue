<template>
  <el-dialog
    :model-value="props.open"
    width="350px"
    title="添加选值"
    draggable
    @closed="emit('close')"
  >
    <el-form
      ref="formRef"
      :rules="rules"
      :model="form"
      label-width="80px"
      label-position="right"
    >
      <el-form-item
        label="显示值"
        prop="label"
      >
        <el-input v-model="form.label" />
      </el-form-item>
      <el-form-item
        label="出参值"
        prop="value"
      >
        <el-input v-model="form.value" />
      </el-form-item>
      <el-form-item
        label="排序"
        prop="sortNo"
      >
        <el-input v-model.number="form.sortNo" />
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button
        type="primary"
        style="width: 70%;"
        @click="add"
      >
        添加
      </el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import { ElMessage } from 'element-plus'

const form = reactive({
  label: '',
  value: '',
  sortNo: 0
})
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  unique: {
    type: String,
    default: ''
  },
  list: {
    type: String,
    default: ''
  }
})
const formRef = ref(null)
const rules = reactive({
  label: [{
    message: '缺少显示值',
    trigger: 'change',
    required: true
  }],
  value: [{
    message: '缺少出参值',
    trigger: 'change',
    required: true
  }],
  sortNo: [{
    message: '缺少排序',
    trigger: 'blur',
    required: true
  }]
})
const emit = defineEmits(['add', 'close'])
async function add () {
  if (!form.label || !form.value || form.sortNo === '') return ElMessage.error('请输入每一项内容')
  emit('add', props.list, form, props.unique)
  reset()
}

function reset () {
  const { label, value, sortNo } = toRefs(form)
  label.value = ''
  value.value = ''
  sortNo.value = 1
}

</script>

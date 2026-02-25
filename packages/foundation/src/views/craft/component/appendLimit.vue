<template>
  <el-dialog
    :model-value="props.open"
    width="350px"
    title="添加选值"
    draggable
    @closed="emit('close')"
  >
    <el-form
      label-width="60px"
      label-position="right"
    >
      <el-form-item label="显示值">
        <el-input v-model="form.label" />
      </el-form-item>
      <el-form-item label="出参值">
        <el-input v-model="form.value" />
      </el-form-item>
      <el-form-item label="排序">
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
  }
})
const emit = defineEmits(['add', 'close'])
function add () {
  if (!form.label || !form.value || form.sortNo === '') return
  emit('add', form, props.unique)
  reset()
}

function reset () {
  const { label, value, sortNo } = toRefs(form)
  label.value = ''
  value.value = ''
  sortNo.value = 1
}

</script>

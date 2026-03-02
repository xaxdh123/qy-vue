<template>
  <el-dialog
    :model-value="props.open"
    width="350px"
    :title="props.title"
    draggable
    @closed="emit('close')"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="80px"
      label-position="right"
      class="space-y-6 mb-6"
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
import to from 'await-to-js'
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
  title: {
    type: String,
    default: '添加选值'
  }
})
const formRef = ref(null)
const rules = reactive({
  label: [
    {
      required: true, message: '缺少显示值', trigger: 'blur'
    }
  ],
  value: [
    {
      required: true, message: '缺少出参值', trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true, message: '缺少排序', trigger: 'blur'
    }
  ]
})
const emit = defineEmits(['add', 'close'])
async function validate () {
  const valid = await formRef.value.validate().catch((e) => { console.log(e) })
  if (!valid) return true
}
async function add () {
  const err = await to(validate())
  if (err[err.length - 1]) return
  emit('add', form)
  reset()
}

function reset () {
  const { label, value, sortNo } = toRefs(form)
  label.value = ''
  value.value = ''
  sortNo.value = 1
}

</script>

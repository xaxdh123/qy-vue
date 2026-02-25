<template>
  <el-dialog
    :model-value="props.open"
    width="650px"
    title="发货信息:"
    draggable
    @closed="emit('close')"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      label-position="right"
    >
      <el-form-item label="填写快递面单" prop="remark">
        <el-input v-model="form.remark" />
      </el-form-item>
    </el-form>
    <div style="margin-left: 120px">
      <el-button class="mt-4" type="primary" @click="add"> 确定 </el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import to from 'await-to-js'
import {AdminAPI} from '@api/index'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '添加选值'
  },
  data: {
    type: Object,
    default: () => {}
  }
})
const formRef = ref(null)
const form = ref(props.data)
const rules = reactive({
  remark: [
    {
      required: false,
      message: '缺少显示值',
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
  console.log(form.value);
  const res = await AdminAPI.submitShipment(form.value)
  if(res.code !== 200) return
  emit('close')
}

function reset() {
  const { label, value, sortNo } = toRefs(form)
  label.value = ''
  value.value = ''
  sortNo.value = 1
}
</script>

<template>
  <el-dialog
    :model-value="props.open"
    width="650px"
    title="修改金额:"
    draggable
    @closed="emit('close')"
    align-center
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      label-position="right"
    >
      <el-form-item label="订单号" prop="systemOrderNo">
        <el-input v-model="form.systemOrderNo" disabled />
      </el-form-item>
      <el-form-item label="修改金额" prop="orderAdvancePayAmount">
        <el-input v-model="form.orderAdvancePayAmount" />
      </el-form-item>
    </el-form>
    <div style="margin-left: 120px">
      <el-button class="mt-4" type="primary" @click="add"> 确定 </el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import to from 'await-to-js'
import { AdminAPI } from '@api/index'
import { ElMessage } from 'element-plus'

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
  orderAdvancePayAmount: [
    {
      required: true,
      message: '缺少修改金额',
      trigger: 'blur'
    }
  ]
})
form.value.orderAdvancePayAmount = form.value.orderAdvancePayAmount / 100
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
  form.value.orderAdvancePayAmount = Math.round(
    form.value.orderAdvancePayAmount * 100
  )
  const res = await AdminAPI.updatePayAmount(form.value)
  if (res.code === 200) {
    ElMessage.success('修改金额成功')
    emit('close')
  }
}

function reset() {
  const { label, value, sortNo } = toRefs(form)
  label.value = ''
  value.value = ''
  sortNo.value = 1
}
</script>

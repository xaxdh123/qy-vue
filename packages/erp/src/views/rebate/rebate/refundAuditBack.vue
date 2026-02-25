<template>
  <el-dialog
    :model-value="props.open"
    class="[&_.el-dialog\_\_body]:p-0"
    width="550px"
    title="订单返现驳回"
    destroy-on-close
    draggable
    @opened="init"
    @closed="emit('close')"
  >
    <div class="p-2">
      <div class="px-6 py-4">
        <el-form v-bind="getFormProps()" ref="formRef" label-position="top">
          <form-items class="w-full" />
        </el-form>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClosed">取消</el-button>
        <el-button type="primary" :loading="loading" @click="confirm">
          确认
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup lang="tsx">
import { sum } from 'lodash-es'
import { useFormItem } from '@/hooks'
import { OrderAPI, RequestAPI } from '@api/index'
import {
  ElDialog,
  ElForm,
  ElSkeleton,
  ElTable,
  ElButton,
  ElMessage
} from 'element-plus'
import { ref, computed } from 'vue'
import to from 'await-to-js'
import type { ErpSellingRefundOrder } from '@api/data-contracts'

type PropsType = {
  open: boolean
  orders: ErpSellingRefundOrder[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  orders: () => []
})

const sumAmount = computed(() => {
  return sum(props.orders.map((order) => order.totalFee))
})

const emit = defineEmits(['close', 'success'])

const loading = ref(false)
const reason = ref([])
const formRef = ref<InstanceType<typeof ElForm> | null>(null)
const { formItems, modelForm, getFormProps } = useFormItem([
  {
    type: 'select',
    key: 'reasonId',
    label: '驳回原因',
    options: {
      ref: reason,
      label: 'name',
      value: 'id'
    },
    rules: [
      {
        required: true,
        message: '请选择驳回原因',
        trigger: 'change'
      }
    ]
  }
])

async function confirm() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  loading.value = true
  const [err, res] = await to(
    OrderAPI.refundAuditBack({
      num: modelForm.reasonId,
      ids: props.orders.map((order) => ({
        code: order.refOid,
        id: order.id
      }))
    })
  )
  if (!err) {
    ElMessage.success('驳回成功')
    emit('success')
    handleClosed()
  }
  loading.value = false
}

function handleClosed() {
  emit('close')
}

async function init() {
  const [err, res] = await to(RequestAPI.getReason())
  if (!err) {
    reason.value = res.data
  }
}
</script>

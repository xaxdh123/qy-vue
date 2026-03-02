<template>
  <el-dialog
    :model-value="props.open"
    class="[&_.el-dialog\_\_body]:p-0"
    width="550px"
    title="结算并支付宝批量支付"
    destroy-on-close
    draggable
    @opened="init"
    @closed="emit('close')"
  >
    <div class="p-2">
      <div class="text-right p-2">
        合计返现金额：<span class="text-red-500 text-xl">{{
          sumAmount / 100
        }}</span>
        元
      </div>
      <el-divider content-position="left">
        <span class="text-gray-500 text-sm"> 结算明细 </span>
      </el-divider>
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
import { RequestAPI, OrderAPI } from '@api/index'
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
const payment = ref([])
const formRef = ref<InstanceType<typeof ElForm> | null>(null)
const { formItems, modelForm, getFormProps } = useFormItem([
  {
    type: 'select',
    key: 'accountId',
    label: '结算账户',
    options: {
      ref: payment,
      label: 'name',
      value: 'id'
    },
    rules: [
      {
        required: true,
        message: '请选择结算账户',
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
    OrderAPI.refundSettle({
      commission: sumAmount.value,
      num: modelForm.accountId,
      ids: props.orders.map((order) => ({
        code: order.refOid,
        id: order.id
      }))
    })
  )
  if (!err) {
    if(res.code === 200) {
      window.open(res.data)
      emit('success')
      handleClosed()
    }
  }
  loading.value = false
}

function handleClosed() {
  emit('close')
}

async function init() {
  const [err, res] = await to(RequestAPI.getPayment())
  if (!err) {
    payment.value = res.data
  }
}
</script>

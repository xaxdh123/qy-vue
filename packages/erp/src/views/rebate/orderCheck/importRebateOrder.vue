<template>
  <el-dialog
    :model-value="props.open"
    class="[&_.el-dialog\_\_body]:p-0"
    width="550px"
    title="导入到返现单"
    destroy-on-close
    draggable
    @opened="init"
    @closed="emit('close')"
  >
    <div class="p-2">
      <div class="px-6 py-2">
        <el-form v-bind="getFormProps()" ref="formRef" label-position="top">
          <form-items class="w-full" />
        </el-form>
      </div>
    </div>
    <div v-if="errorOrders.length" class="px-8 mb-2">
      <el-alert
        type="error"
        v-for="order in errorOrders"
        :key="order"
        :title="`订单已有返现单: ${order}`"
        @close="handleCloseOrder(order)"
        close-text="取消选中"
      />
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClosed">取消</el-button>
        <el-button type="primary" :loading="loading" @click="confirm">
          确认
        </el-button>
        <el-button v-if="hasError" type="primary" :loading="forceSubmitLoading" @click="forceSubmit">
          强行导入
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup lang="tsx">
import { useFormItem } from '@qiyin/hooks'
import { cloneDeep } from 'lodash-es'
import { OrderAPI, RequestAPI } from '@api/index'
import {
  ElDialog,
  ElForm,
  ElSkeleton,
  ElTable,
  ElButton,
  ElMessage,
  ElAlert
} from 'element-plus'
import { ref, computed } from 'vue'
import to from 'await-to-js'
import type { ErpSellingRebateOrder } from '@api/data-contracts'
import Order from '@/api/__generated__/Order'

type PropsType = {
  open: boolean
  orders: ErpSellingRebateOrder[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  orders: () => []
})

const emit = defineEmits(['close', 'success', 'close-order'])

const orders = ref(props.orders)
const loading = ref(false)
const forceSubmitLoading = ref(false)
const reason = ref([])
const hasError = ref(false)
const errorOrders = ref([])
const formRef = ref<InstanceType<typeof ElForm> | null>(null)
const { formItems, modelForm, getFormProps } = useFormItem([
  {
    type: 'select',
    key: 'num',
    label: '售后原因',
    options: {
      ref: reason,
      label: 'name',
      value: 'oldId'
    },
    rules: [
      {
        required: true,
        message: '请选择售后原因',
        trigger: 'change'
      }
    ]
  },
  {
    type: 'string',
    key: 'keyword',
    label: '备注',
    props: {
      type: 'textarea',
      rows: 4
    }
  }
])

async function confirm() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  if (!orders.value.length) return ElMessage.error('没有选中订单')
  loading.value = true

  let err, res
  ;[err, res] = await to(
    OrderAPI.orderRefundCheck(props.orders.map((order) => order.code))
  )
  if (res.data.length) {
    hasError.value = true
    errorOrders.value = res.data
    loading.value = false
    return
  }

  ;[err, res] = await to(
    OrderAPI.importRefund({
      num: modelForm.num,
      keyword: modelForm.keyword,
      ids: props.orders.map((order) => ({
        code: order.code,
        id: order.id
      }))
    })
  )
  if (!err) {
    ElMessage.success(res.msg)
    handleClosed()
  }
  loading.value = false
}

async function forceSubmit() {
  forceSubmitLoading.value = true
  const [err, res] = await to(
    OrderAPI.importRefund({
      num: modelForm.num,
      keyword: modelForm.keyword,
      ids: props.orders.map((order) => ({
        code: order.code,
        id: order.id
      }))
    })
  )
  if (!err) {
    ElMessage.success(res.msg)
    handleClosed()
  }
  forceSubmitLoading.value = false
}

function handleCloseOrder(code) {
  const index = orders.value.findIndex((order) => order.code === code)
  if (index > -1) orders.value.splice(index, 1)
  emit('close-order', code)
}

function handleClosed() {
  emit('close')
}

async function init() {
  orders.value = cloneDeep(props.orders)
  const [err, res] = await to(RequestAPI.getRefundReason())
  if (!err) {
    reason.value = res.data
  }
}
</script>

<template>
  <qy-dialog
    :model-value="props.open"
    top="50px"
    width="550px"
    title="单号标T"
    destroy-on-close
    draggable
    @opened="init"
    @cancel="emit('close')"
    :layout="false"
  >
    <div v-if="loading">
      <el-skeleton :rows="6" />
    </div>
    <div v-else>
      <el-form
        ref="formRef"
        label-width="90px"
        label-position="top"
        v-bind="getFormProps()"
      >
        <div class="grid grid-cols-3 gap-y-3 gap-x-3">
          <form-items />
        </div>
      </el-form>
      <div>
        <el-form
          ref="inputFormRef"
          v-bind="InputFormProps()"
          label-width="90px"
          label-position="top"
        >
          <div class="grid grid-cols-8 gap-y-3 gap-x-3">
            <div class="col-span-6">
              <input-item prop="orderId" @keydown.enter.prevent="setOrders" />
            </div>
            <div class="mt-[30px] col-span-2">
              <el-button
                type="primary"
                class="w-full"
                :loading="setOrderLoading"
                @click="setOrders"
              >
                录入
              </el-button>
            </div>
          </div>
        </el-form>
        <qy-table border height="280px" :data="orders">
          <cols />
        </qy-table>
        <div class="mt-4">
          <el-button
            type="primary"
            class="w-full"
            :loading="createLoading"
            @click="createMarkOrder"
          >
            开始导入
          </el-button>
        </div>
      </div>
    </div>
  </qy-dialog>
</template>
<script setup lang="tsx">
import { useFormItem, useCol } from '@/hooks'
import { RequestAPI, OrderAPI } from '@api/index'
import {
  ElDialog,
  ElForm,
  ElSkeleton,
  ElTable,
  ElButton,
  ElMessage
} from 'element-plus'
import { ref } from 'vue'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog'

type PropsType = {
  open: boolean
}

type Order = { order: string; id: number }

const props = withDefaults(defineProps<PropsType>(), {
  open: false
})

const emit = defineEmits(['close', 'success'])

const loading = ref(false)
const setOrderLoading = ref(false)
const createLoading = ref(false)
const giftList = ref<any[]>([])
const serverList = ref([])
const warehouseList = ref([])
const designTypeList = ref([])
const orders = ref<Order[]>([])
const inputFormRef = ref<InstanceType<typeof ElForm> | null>(null)
const formRef = ref<InstanceType<typeof ElForm> | null>(null)

const { formItems, modelForm, getFormProps } = useFormItem([
  {
    type: 'string',
    label: '关键字',
    key: 'keyword'
  },
  {
    type: 'inputNumber',
    label: '佣金',
    key: 'commission',
    props: {
      step: 1,
      precision: 2
    }
  },
  {
    type: 'select',
    label: '礼品',
    key: 'gift',
    props: {
      filterable: true,
      clearable: true
    },
    rules: [
      {
        required: true,
        message: '必须选择礼品'
      }
    ],
    options: {
      ref: giftList,
      label: 'outerId',
      value: 'id'
    }
  },
  {
    type: 'inputNumber',
    label: '礼品数量',
    key: 'num',
    value: 1,
    rules: [
      {
        required: true,
        message: '必须提供礼品数量'
      }
    ]
  },
  {
    type: 'select',
    label: '稿件类型',
    key: 'manuscript',
    props: {
      filterable: true,
      clearable: true
    },
    options: {
      ref: designTypeList,
      label: 'name',
      value: 'code'
    }
  },
  {
    type: 'select',
    label: '仓库',
    key: 'warehouse',
    props: {
      filterable: true,
      clearable: true
    },
    options: {
      ref: warehouseList,
      label: 'name',
      value: 'id'
    }
  },
  {
    type: 'select',
    label: 'T单服务商',
    key: 'merchant',
    props: {
      filterable: true,
      clearable: true
    },
    rules: [
      {
        required: true,
        message: '必须提供服务商'
      }
    ],
    options: {
      ref: serverList,
      label: 'name',
      value: 'id'
    }
  }
])

const {
  formItem: inputItem,
  modelForm: InputForm,
  getFormProps: InputFormProps
} = useFormItem([
  {
    type: 'string',
    key: 'orderId',
    label: '单号',
    rules: [
      {
        required: true,
        message: '请输入订单编号',
        trigger: 'change'
      }
    ]
  }
])

const { cols } = useCol([
  {
    label: 'id',
    prop: 'id'
  },
  {
    label: '单号',
    prop: 'order',
    width: 300
  },
  {
    label: '操作',
    render(h, { row }) {
      return (
        <ElButton type="danger" link onClick={() => deleteOrder(row as Order)}>
          删除
        </ElButton>
      )
    }
  }
])

function handleClosed() {
  emit('close')
}

function deleteOrder(row: Order) {
  const index = orders.value.findIndex((order) => order.order === row.order)
  if (index > -1) orders.value.splice(index, 1)
}

function setOrders() {
  inputFormRef.value?.validateField(['orderId'], async (val) => {
    if (!val) return
    setOrderLoading.value = true
    const { orderId } = InputForm
    const index = orders.value.findIndex((order) => order.order === orderId)
    if (index > -1) {
      ElMessage.error('已添加过该单号')
      setOrderLoading.value = false
      return
    }

    const [err, res] = await to(
      RequestAPI.markIncCheck({
        code: orderId
      })
    )
    if (!err) {
      if (res.code === 200) {
        orders.value.push({
          order: orderId,
          id: res.data
        })
        InputForm.orderId = ''
        inputFormRef.value?.resetFields(['orderId'])
      } else {
        ElMessage.error(res.msg)
      }
    }
    setOrderLoading.value = false
  })
}
const SETUP_STORAGE_KEY = 'setup_TD'

function saveSetup() {
  const setup = {
    form: {
      warehouse: modelForm.warehouse,
      manuscript: modelForm.manuscript,
      merchant: modelForm.merchant
    }
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

function loadSetup() {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY))
  } catch (e) {
    ElMessage.error('读取保存失败')
  }
  Object.assign(modelForm, setup.form)
}

function reset() {
  modelForm.warehouse = ''
  modelForm.merchant = ''
  modelForm.commission = 0.0
  modelForm.keyword = ''
  modelForm.gift = ''
  modelForm.num = 1
  modelForm.manuscript = ''
  orders.value = []
}
function createMarkOrder() {
  formRef.value?.validate(async (isValid) => {
    if (!isValid) return
    if (!orders.value.length) return ElMessage.error('请先添加单号')
    createLoading.value = true
    const [err, res] = await to(
      OrderAPI.markInc({
        warehouse: modelForm.warehouse,
        merchant: modelForm.merchant,
        commission: Math.round(modelForm.commission * 100),
        keyword: modelForm.keyword,
        gift: modelForm.gift,
        num: modelForm.num,
        manuscript: modelForm.manuscript,
        ids: orders.value.map((order) => ({
          id: order.id,
          code: order.order
        }))
      })
    )
    if (!err) {
      if (res.code === 200) {
        saveSetup()
        reset()
        emit('success')
      }
    }
    createLoading.value = false
  })
}

async function init() {
  const [gifts, server, warehouse, designType] = await Promise.all([
    RequestAPI.getGifts(),
    RequestAPI.getRebateServer(),
    RequestAPI.getWarehouse(),
    RequestAPI.getDesignType()
  ])
  giftList.value = gifts.data
  serverList.value = server.data
  warehouseList.value = warehouse.data
  designTypeList.value = designType.data
  loadSetup()
}
</script>

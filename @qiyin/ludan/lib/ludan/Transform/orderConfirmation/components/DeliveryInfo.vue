<!-- components/DeliveryInfo.vue -->
<template>
  <div>
    <el-divider> ** 收货信息 ** </el-divider>
    <!-- <div class="text-red-500 mt-1 ml-2 text-[12px]">
      当前订单量较大，仔细确认交期
    </div> -->
    <div class="mb-1 bg-[#2289ff16] flex w-full flex-col px-1">
      <!-- 金额信息 -->
      <div class="my-1">
        <div class="font-bold text-[14px] flex justify-between px-2">
          <!-- <div class="flex-1">确认金额信息:</div> -->
          <div class="text-[14px] text-red-500 text-left flex-1">
            点三标价金额： {{ DStotalFee }}
            <!-- totalFee -->
          </div>
          <div class="text-[14px] text-red-500 text-left flex-1">
            点三收款金额： {{ formattedTotalPay }}
            <!-- totalPay -->
          </div>
        </div>
      </div>
      <div class="pb-2">
        <el-form
          label-width="80px"
          class="[&_.el-form-item\_\_label]:!text-[11px]"
          v-bind="getFormProps()"
          label-position="top"
          :ref="
            (el) => {
              formRef = el
            }
          "
        >
          <div
            class="grid grid-cols-4 items-start [&_.el-form-item]:!mb-0"
          >
            <formItem prop="flowRecvName" />
            <formItem prop="flowRecvPhone" />
            <formItem prop="flowRecvAddress" />
            <formItem prop="flowRecvArea" />
            <el-form-item
              :rules="{
                required: true,
                message: '请选择税费',
                trigger: 'blur'
              }"
              prop="openTicket"
              label="包含税费"
            >
              <div class="flex items-center w-full">
                <div class="flex items-center justify-between">
                  <el-radio-group
                    v-model="modelForm.openTicket"
                    @change="changePayTax"
                  >
                    <el-radio :label="1" size="small" class="!mr-auto"
                      >不开票</el-radio
                    >
                    <el-radio :label="2" size="small"
                      >开票: {{ taxList[1] }}(元)</el-radio
                    >
                  </el-radio-group>
                </div>
              </div>
            </el-form-item>
            <formItem prop="erpOrderPayType" />
            <el-form-item class="flex flex-col">
              <template #label>
                <span class="text-red-400">*</span>
                <span class="font-bold">实收金额</span>
                <el-popover
                  class="box-item"
                  content="实收金额是指订单已经支付的金额"
                  placement="top-start"
                >
                  <template #reference>
                    <span class="ml-[1px] mt-[1px] cursor-pointer">
                      <el-icon><Warning /></el-icon>
                    </span>
                  </template>
                </el-popover>
              </template>
              <formItem prop="erpOrderTotalPay" class="[&_.input]: !w-full" />
            </el-form-item>
            <el-form-item class="ml-1 flex flex-col">
              <template #label>
                <span class="text-red-400">*</span>
                <span class="font-bold">未收金额</span>
                <el-popover
                  class="box-item"
                  content="未收金额是指订单还未支付的金额"
                  placement="top-start"
                >
                  <template #reference>
                    <span class="ml-[1px] mt-[1px] cursor-pointer">
                      <el-icon><Warning /></el-icon>
                    </span>
                  </template>
                </el-popover>
              </template>
              <formItem prop="erpOrderNotPay" class="[&_.input]: !w-full" />
            </el-form-item>
            <el-form-item label="交货时间" prop="orderPlanCompleteTime">
              <div class="flex w-full">
                <el-date-picker
                  type="datetime"
                  size="small"
                  class="!w-auto"
                  v-model="modelForm.orderPlanCompleteTime"
                  @change="updateCompleteTime"
                />
                <!-- <el-button
                  v-if="!defaultForm.recordId"
                  class="ml-1 !px-1"
                  size="small"
                  @click="toggleSubmitRef"
                  :type="submitRef ? 'success' : 'danger'"
                >
                  {{ submitRef ? '已确认' : '请确认' }}
                </el-button> -->
              </div>
            </el-form-item>
            <formItem prop="erpOrderOtherFee" />
            <formItem prop="erpSystemOtherReason" />

            <!-- <formItem prop="erpOrderPayTax" /> -->
            <el-form-item label="收款账户">
              <div class="flex items-start w-full">
                <el-select
                  size="small"
                  v-model="modelForm.erpOrderPayAccount"
                  remote
                  filterable
                  remote-show-suffix
                  :remote-method="remoteMethod"
                  :loading="loading"
                  value-key="value"
                  class="!w-full"
                  placeholder="请选择收款账户"
                >
                  <el-option
                    v-for="item in options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </div>
            </el-form-item>
            <formItem prop="remark" class="col-span-1" />
            <formItem prop="erpOrderRushFee" class="col-span-1" />
            <el-form-item
              class="flex items-start col-span-2 mt-2"
              label="收款凭证"
            >
              <CopyImgUpload
                size="80px"
                :multiple="false"
                :modelValue="defaultForm.erpOrderPayImg"
                :ref="
                  (el) => {
                    patImgRef = el
                  }
                "
              />
            </el-form-item>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import dayjs from 'dayjs'

import { computed, ref } from 'vue'
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { amountFormatter } from '@lib/utils'
import { useFormItem } from '@lib/hooks'
import to from 'await-to-js'
import { FlowAPI, GlobalAPI } from '@api/index'
import { Warning } from '@element-plus/icons-vue'

const configs = ref([])

const patImgRef = ref(null)
const ticketFee = ref(0)
const formRef = ref(null)
const accountList = ref([])
const loading = ref(false)
const options = ref([])
const validatePass2 = (rule, value, callback) => {
  if (value === '' || value === '0.00' || value === 0) {
    callback(new Error('收款金额必填'))
  } else {
    callback()
  }
}
const props = defineProps({
  order: {
    type: Object,
    default: () => ({})
  },
  largeNum: {
    type: Boolean,
    default: false
  },
  submitRef: {
    type: Boolean,
    default: false
  },
  editPayData: {
    type: Number,
    default: 0
  },
  form: {
    type: Object,
    default: () => ({})
  },
  defaultForm: {
    type: Object,
    default: () => ({})
  },
  totalPay: {
    type: Number,
    default: ''
  }
})
// const openTicket = ref()
// 计算属性
const formattedTotalPay = computed(() => {
  return props.form.orderDetail?.payment? (amountFormatter(props.form.orderDetail.payment/ 100)) : (props.totalPay
    ? amountFormatter(props.form.orderDetail.totalPay / 100)
    : 0)
})
const orderPlanCompleteTime = computed(() => {
  return props.order?.orderPlanCompleteTime
    ? dayjs(props.order.orderPlanCompleteTime).format('YYYY-MM-DD HH:mm')
    : '未设置'
})
// 计算属性
const DStotalFee = computed(() => {
  return props.form?.orderDetail?.totalFee
    ? amountFormatter(props.form?.orderDetail?.totalFee / 100)
    : '-'
})

const emit = defineEmits(['update:submit-ref', 'update:edit-pay'])
const querySearch = (queryString, cb) => {
  const results = queryString
    ? accountList.value.filter(createFilter(queryString))
    : accountList.value
  cb(results)
}
const createFilter = (queryString) => {
  return (accountList) => {
    return accountList.value.indexOf(queryString) === 0
  }
}
const remoteMethod = (query) => {
  if (query) {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      options.value = accountList.value.filter((item) => {
        return item.label.toLowerCase().includes(query.toLowerCase())
      })
    }, 200)
  } else if (!query) {
    options.value = accountList.value
  } else {
    options.value = []
  }
}
const handleSelect = (item) => {
  modelForm.erpOrderPayAccount = item.label
}
const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  {
    label: '收货人',
    key: 'flowRecvName',
    value: props.order.flowRecvName,
    props: {
      size: 'small',
      disabled: true
    }
  },
  {
    label: '手机号',
    key: 'flowRecvPhone',
    value: props.order.flowRecvPhone,
    props: {
      size: 'small',
      disabled: true
    }
  },
  {
    label: '收货地址',
    key: 'flowRecvAddress',
    value: props.order.flowRecvAddress,
    props: {
      disabled: true,
      type: 'textarea',
      rows: 2
    },
    rules: []
  },
  {
    label: '详细地址',
    key: 'flowRecvArea',
    value: props.order.flowRecvArea,
    props: {
      disabled: true,
      type: 'textarea',
      rows: 2
    },
    rules: []
  },
  {
    label: '交货时间',
    key: 'orderPlanCompleteTime',
    value: props.order.orderPlanCompleteTime,
    props: {},
    rules: []
  },
  {
    key: 'openTicket',
    value: 1
  },
  {
    label: '其他费用',
    key: 'erpOrderOtherFee',
    value: props.defaultForm.erpOrderOtherFee
      ? props.defaultForm.erpOrderOtherFee / 100
      : '',
    props: {
      onClick: ($event) => {
        $event.currentTarget.select()
      },
      size: 'small',
      onMousewheel: (e) => {
        e.preventDefault()
      },
      onDOMMouseScroll: (e) => {
        e.preventDefault()
      },
      type: 'number',
      onChange: (e) => {
        if (+e > 0) modelForm.erpOrderOtherFee = Number(e).toFixed(2)
      },
      class: '[&_input]:!text-right'
    },
    rules: []
  },
  {
    key: 'erpOrderTotalPay',
    value:  props.form.orderDetail?.payment/ 100 ||(props.editPayData?.toFixed(2) ?? ''),
    props: {
      onClick: ($event) => {
        $event.currentTarget.select()
      },
      size: 'small',
      type: 'number',
      onChange: (e) => {
        let first =
          DStotalFee.value != '-' ? +DStotalFee.value?.replace(/,/g, '') : 0

        modelForm.erpOrderTotalPay = Number(e).toFixed(2)
        if (+e > +first) {
          taxList.value[1] = ((e / 0.92) * 0.08).toFixed(2)
          modelForm.erpOrderNotPay = '0.00'
        } else {
          modelForm.erpOrderNotPay = (+first - e).toFixed(2)
          taxList.value[1] = ((first / 0.92) * 0.08).toFixed(2)
        }
      },
      placeholder: '请输入实收金额',
      class: '[&_input]:text-right w-full '
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value || value == '0.00' || isNaN(value)) {
              ElMessage.error('请输入实收金额')
              reject('请输入实收金额')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入实收金额',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '',
    key: 'erpOrderNotPay',
    value: 0,
    props: {
      onClick: ($event) => {
        $event.currentTarget.select()
      },
      size: 'small',
      type: 'number',
      onChange: (e) => {
        taxList.value[1] = (
          ((+modelForm.erpOrderTotalPay + +e) / 0.92) *
          0.08
        ).toFixed(2)
        modelForm.erpOrderNotPay = Number(e).toFixed(2)
      },
      placeholder: '请输入未收金额',
      class: '[&_input]:text-right w-full '
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value && value !== '0' && value !== '0.00' && value !== 0) {
              ElMessage.error('请输入未收金额')
              reject('请输入未收金额')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入未收金额',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '包含税费',
    key: 'erpOrderPayTax',
    value: 0,
    props: {
      onClick: ($event) => {
        $event.currentTarget.select()
      },
      type: 'number',
      placeholder: '请输入税费',
      class: '[&_input]:text-right w-full '
    },
    rules: [
      {
        required: true,
        message: '请选择税费',
        trigger: 'change'
      }
    ]
  },
  {
    type: 'select',
    label: '收款类型',
    value: props.defaultForm.erpOrderPayType ?? 'GC-PAY-T-ALL',
    key: 'erpOrderPayType',
    options: computed(() => {
      return configs?.value.map((i) => ({
        label: i.globalValue,
        value: i.globalKey
      }))
    }),
    props: {
      placeholder: '请选择收款方式',
      size: 'small'
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value) {
              ElMessage.error('请选择收款方式')
              reject('请选择收款方式') // reject with error message
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请选择收款方式',
        trigger: 'change'
      }
    ]
  },
  {
    type: 'text',
    label: '其他原因',
    key: 'erpSystemOtherReason',
    value: props.defaultForm.erpSystemOtherReason ?? '',
    props: {
      placeholder: '请输入其他原因',
      size: 'small'
    }
  },
  {
    type: 'text',
    label: '备注',
    key: 'remark',
    value: props.defaultForm.remark ?? '',
    props: {
      placeholder: '请输入备注',
      size: 'small'
    }
  },
  {
    label: '加急费用',
    key: 'erpOrderRushFee',
    value: 0,
    props: {
      onClick: ($event) => {
        $event.currentTarget.select()
      },
      size: 'small',
      type: 'number',
      onChange: (e) => {
        modelForm.erpOrderRushFee = Number(e).toFixed(2)
      },
      placeholder: '请输入加急费用',
      class: '[&_input]:text-right w-full '
    },
  },
  {
    type: 'text',
    key: 'erpOrderPayAccount',
    value: props.defaultForm.erpOrderPayAccount ?? ''
  }
])
const taxList = ref([
  0,
  (props.defaultForm.recordId
    ? props.defaultForm.erpOrderPayTax
      ? props.defaultForm.erpOrderPayTax / 100
      : formattedTotalPay.value
      ? (formattedTotalPay.value?.replace(/,/g, '') / 0.92) * 0.08
      : 0
    : formattedTotalPay.value
    ? (formattedTotalPay.value?.replace(/,/g, '') / 0.92) * 0.08
    : 0
  )?.toFixed(2)
])
function changePayTax() {
  modelForm.erpOrderPayTax =
    modelForm.openTicket == 2 ? taxList.value[1] : taxList.value[0]
}
// 方法
const updateCompleteTime = (val) => {
  props.order.orderPlanCompleteTime = val
  updateCompleteTime.value = val
}

const toggleSubmitRef = () => {
  emit('update:submit-ref', !props.submitRef)
}
async function validate() {
  return await formRef.value.validate()
}

async function getForms() {
  await validate()
  // return
  // if(x) {
  return {
    ...modelForm,
    erpOrderRushFee: modelForm.erpOrderRushFee * 100,
    erpOrderTotalFee: formattedTotalPay.value
      ? formattedTotalPay.value?.replace(/,/g, '') * 100
      : 0,
    erpOrderPayTax:
      modelForm.openTicket == 2 ? taxList.value[1] * 100 : taxList.value[0],
    erpOrderPayImg: patImgRef.value.fullPathList.join(',')
  }
  // } else {
  //   return null
  // }
}
async function getFinancialAccount() {
  let [err, res] = await to(
    FlowAPI.getFinanceAccountPage({
      pageSize: 888,
      page: 1,
      time: new Date().getTime()
    })
  )
  if (!err) {
    accountList.value = res.data.records.map((item) => {
      return {
        label: item.accountName + '+' + item.accountNo,
        value: item.accountId
      }
    })
    options.value = accountList.value
  }
}
async function init() {
  let [err, res] = await to(GlobalAPI.getConfig({ num: 34 }))
  configs.value = res.data
  await getFinancialAccount()
}
init()
defineExpose({
  getForms
})
</script>
<style scoped>
:deep(
    input[type='number']::-webkit-inner-spin-button,
    input[type='number']::-webkit-outer-spin-button
  ) {
  -webkit-appearance: none;
  margin: 0;
}
input[type='number'] {
  -moz-appearance: textfield;
}

/deep/.el-form .el-form-item__error {
  top: -8px;
  left: 2% !important;
  transform: translate(0, -50%);
}
</style>

<!-- components/DeliveryInfo.vue -->
<template>
  <div>
    <el-divider> ** 收货信息 ** </el-divider>
    <div class="mb-2 bg-[#f4f7ff] p-2 flex justify-between w-full">
      <!-- 收货地址信息 -->
      <div class="flex flex-col">
        <div>
          <div class="font-bold text-base">确认收货信息:</div>
          <div class="mt-1">
            <div>{{ order.flowRecvName }} {{ order.flowRecvPhone }}</div>
            <div>{{ order.flowRecvAddress }}</div>
            <div>{{ order.flowRecvArea }}</div>
          </div>
        </div>

        <!-- 交货时间 -->
        <div class="mt-10">
          <div class="font-bold text-base">
            确认交货时间：
            <div class="flex items-top w-[400px] h-[60px]">
              <div>
                <el-date-picker
                  type="datetime"
                  class="w-[50%]"
                  :model-value="order.orderPlanCompleteTime"
                  @update:model-value="updateCompleteTime"
                />

                <div v-if="largeNum" class="text-red-500 ml-1 text-sm">
                  当前订单量较大，仔细确认交期
                </div>
              </div>

              <el-button
                v-if="!defaultForm.recordId"
                class="ml-2"
                @click="toggleSubmitRef"
                :type="submitRef ? 'success' : 'danger'"
              >
                {{ submitRef ? '已确认' : '请确认' }}
              </el-button>
            </div>
          </div>
        </div>
      </div>
      <!-- 金额信息 -->
      <div class="w-[55%]">
        <div>
          <div class="font-bold text-base flex justify-between">
            确认金额信息:
            <div class="flex">
              <div class="text-[14px] text-red-500 mr-6">
                点三标价金额： {{ DStotalFee }}
                <!-- totalFee -->
              </div>
              <div class="text-[14px] text-red-500 mr-6">
                点三收款金额： {{ formattedTotalPay }}
                <!-- totalPay -->
              </div>
            </div>
          </div>
        </div>
        <div>
          <el-form
            label-width="100px"
            label-position="left"
            v-bind="getFormProps()"
            :ref="
              (el) => {
                formRef = el
              }
            "
          >
            <div class="grid grid-cols-2 gap-x-2">
              <formItem prop="erpOrderPayType" />
              <span class="flex">
                <el-form-item>
                  <template #label>
                    <span class="text-red-400 mr-1">*</span>
                    <span class="font-bold">实收金额</span>
                    <el-popover
                      class="box-item"
                      content="实收金额是指订单已经支付的金额"
                      placement="top-start"
                    >
                      <template #reference>
                        <span class="ml-1 mt-[1px] cursor-pointer">
                          <el-icon><Warning /></el-icon>
                        </span>
                      </template>
                    </el-popover>
                  </template>
                  <formItem prop="erpOrderTotalPay" />
                </el-form-item>
                <el-form-item class="ml-1">
                  <template #label>
                    <span class="text-red-400 mr-1">*</span>
                    <span class="font-bold">未收金额</span>
                    <el-popover
                      class="box-item"
                      content="未收金额是指订单还未支付的金额"
                      placement="top-start"
                    >
                      <template #reference>
                        <span class="ml-1 mt-[1px] cursor-pointer">
                          <el-icon><Warning /></el-icon>
                        </span>
                      </template>
                    </el-popover>
                  </template>
                  <formItem prop="erpOrderNotPay" />
                </el-form-item>
              </span>
              <formItem prop="erpSystemOtherReason" />
              <formItem prop="erpOrderOtherFee" />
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
                      <el-radio :label="1" size="small">不开票</el-radio>
                      <el-radio :label="2" size="small"
                        >开票: {{ taxList[1] }}(元)</el-radio
                      >
                    </el-radio-group>
                  </div>
                </div>
              </el-form-item>
              <!-- <formItem prop="erpOrderPayTax" /> -->
              <el-form-item label="收款账户">
                <div>
                  <el-select
                    v-model="modelForm.erpOrderPayAccount"
                    remote
                    filterable
                    remote-show-suffix
                    :remote-method="remoteMethod"
                    :loading="loading"
                    value-key="value"
                    style="width: 240px"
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
              <formItem prop="erpOrderRushFee" />
              <el-form-item />
              <formItem prop="remark" />
              <el-form-item label="收款凭证">
                <CopyImgUpload
                  size="100px"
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
  </div>
</template>

<script setup lang="jsx">
import { computed, ref } from 'vue'
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { amountFormatter } from '@qiyin/utils'
import { useFormItem } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
const { mapping, configs, getConfig } = useConfig(34)
import to from 'await-to-js'
import { FlowAPI } from '@api/index'

const patImgRef = ref(null)
const formRef = ref(null)
const accountList = ref([])
const loading = ref(false)
const options = ref([])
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
  },
  afterData: {
    type: Object,
    default: null
  }
})
// const openTicket = ref()
// 计算属性
const formattedTotalPay = computed(() => {
  return props.totalPay
    ? amountFormatter(props.form.orderDetail.totalPay / 100)
    : 0
})
// 计算属性
const DStotalFee = computed(() => {
  return props.form?.orderDetail?.totalFee
    ? amountFormatter(props.form?.orderDetail?.totalFee / 100)
    : '-'
})

const emit = defineEmits(['update:submit-ref', 'update:edit-pay'])
const querySearch = (queryString, cb) => {
  console.log({ queryString })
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
    key: 'openTicket',
    value: props.afterData
      ? props.afterData.erpOrderPayTax
      : props.defaultForm.recordId
        ? +props.defaultForm.erpOrderPayTax
          ? 2
          : 1
        : ''
  },
  {
    label: '其他费用金额',
    key: 'erpOrderOtherFee',
    value: props.defaultForm.erpOrderOtherFee
      ? props.defaultForm.erpOrderOtherFee / 100
      : '',
    props: {
      onClick: ($event) => {
        console.log($event)
        $event.currentTarget.select()
      },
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
      class: '[&_input]:text-right w-full'
    },
    rules: []
  },
  {
    label: '',
    key: 'erpOrderTotalPay',
    value: props.afterData?props.afterData.erpOrderTotalPay: props.defaultForm.recordId
      ? (props.defaultForm.erpOrderTotalPay / 100)?.toFixed(2) ?? ''
      : props.editPayData?.toFixed(2) ?? '',
    props: {
      onClick: ($event) => {
        console.log($event)
        $event.currentTarget.select()
      },
      type: 'number',
      onChange: (e) => {
        let first =
          DStotalFee.value != '-' ? +DStotalFee.value?.replace(/,/g, '') : 0

        modelForm.erpOrderTotalPay = Number(e).toFixed(2)
        console.log({ e }, { first })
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
            console.log('2222value', value)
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
    label: '加急金额',
    key: 'erpOrderRushFee',
    value: props.defaultForm.erpOrderRushFee
      ? props.defaultForm.erpOrderRushFee / 100
      : '',
    props: {
      onClick: ($event) => {
        console.log($event)
        $event.currentTarget.select()
      },
      onMousewheel: (e) => {
        e.preventDefault()
      },
      onDOMMouseScroll: (e) => {
        e.preventDefault()
      },
      type: 'number',
      onChange: (e) => {
        if (+e > 0) modelForm.erpOrderRushFee = Number(e).toFixed(2)
      },
      class: '[&_input]:text-right w-full'
    },
    rules: []
  },
  {
    label: '',
    key: 'erpOrderNotPay',
    value: props.defaultForm.recordId
      ? (props.defaultForm.erpOrderNotPay / 100)?.toFixed(2)
      : 0,
    props: {
      onClick: ($event) => {
        console.log($event)
        $event.currentTarget.select()
      },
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
    value: props.defaultForm.recordId
      ? (props.defaultForm.erpOrderPayTax / 100)?.toFixed(2) ?? ''
      : 0,
    props: {
      onClick: ($event) => {
        console.log($event)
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
    value: props.afterData
      ? props.afterData.erpOrderPayType
      : props.defaultForm.erpOrderPayType ?? '',
    key: 'erpOrderPayType',
    options: computed(() => {
      return configs.value.map((i) => ({
        label: i.globalValue,
        value: i.globalKey
      }))
    }),
    props: {
      placeholder: '请选择收款方式'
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
        message: '请选择必选标志',
        trigger: 'change'
      }
    ]
  },
  {
    type: 'text',
    label: '其他费用原因',
    key: 'erpSystemOtherReason',
    value: props.defaultForm.erpSystemOtherReason ?? '',
    props: {
      placeholder: '请输入其他费用原因'
    }
  },
  {
    type: 'text',
    label: '备注',
    key: 'remark',
    value: props.defaultForm.remark ?? '',
    props: {
      rows: 6,
      type: 'textarea',
      placeholder: '请输入备注'
    }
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
}

const toggleSubmitRef = () => {
  emit('update:submit-ref', !props.submitRef)
}
async function validate() {
  console.log('vali', await formRef.value.validate())
  return await formRef.value.validate()
}

async function getForms() {
  await validate()
  // console.log('213', 'getForms', x)
  // return
  // console.log('1111', modelForm.erpOrderPayTax)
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
  await getConfig()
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
</style>

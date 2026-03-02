<template>
  <div>
    <span class="text-[12px] text-red-500 ml-2" v-if="backMessage">
      提示：{{ backMessage == '店铺名称' ? '请选择' : '请输入'
      }}{{ backMessage }}
    </span>

    <el-form
      v-bind="getFormProps()"
      ref="formRef"
      label-width="110px"
      size="small"
      label-position="top"
    >
    <div class="flex w-full ">
      <ElButton
        size="small"
        type="primary"
        class="px-[8px]"
        plain
        @click="showEdit = !showEdit"
      >
        {{ !showEdit ? '展开' : '收起' }}
        <el-icon class="ml-0 w-[14px] h-[20px]">
          <CaretTop v-if="!showEdit" />
          <CaretBottom v-else />
        </el-icon>
      </ElButton>
      <!-- <formItem prop="flowTbName"  /> -->
      <el-form-item 
      class="h-[0px] ml-1"
      v-show="showEdit" prop="flowTbName" label-position="left" label-width="58" label="客户名">
        <el-input size="small" class="w-[100px]" v-model="modelForm.flowTbName" placeholder="请输入客户名"></el-input>
      </el-form-item>
      <div class="flex-1 flex justify-between">
        <div class="flex justify-start" v-if="!showEdit">
          <div class="w-[60px]">
            <ElSelect
              v-model="prod"
              placeholder="打样/大货"
              size="small"
              @change="getMark"
            >
              <ElOption
                v-for="i in flagsFixed"
                :key="i.globalKey"
                :label="i.globalValue"
                :value="i.globalKey"
              ></ElOption>
            </ElSelect>
          </div>
          <div class="w-[60px]">
            <ElSelect
              v-model="order"
              placeholder="新单/返单/..."
              size="small"
              @change="getMark"
            >
              <ElOption
                v-for="i in flagsType"
                :key="i.globalKey"
                :label="i.globalValue"
                :value="i.globalKey"
              ></ElOption>
            </ElSelect>
          </div>
          <div class="w-[110px]">
            <ElSelect
              v-model="markOtherRef"
              placeholder="加急.."
              size="small"
              collapse-tags
              collapse-tags-tooltip
              multiple
              @change="getMark"
            >
              <ElOption
                v-for="i in flagsOther"
                :key="i.globalKey"
                :label="i.globalValue"
                :value="i.globalKey"
              ></ElOption>
            </ElSelect>
          </div>
        </div>
        <Received
          ref="receivedRef"
          :detail="modelForm"
          :showAddressFlag="showEdit"
          @addressData="getShowData"
        />
      </div>
    </div>
    <div class="grid grid-cols-4 text-[10px] order-info" v-if="!showEdit">
      <div>
        <span> 单号 </span>
        <span>
          {{ modelForm['systemOrderNoInfo'] }}
        </span>
      </div>
      <div class="col-span-2">
        <span> 地址 </span>
        <span>
          {{ showAddressInfo?.flowRecvName }}
          {{ showAddressInfo?.flowRecvPhone }}
          {{ showAddressInfo?.flowRecvAddress }}
          {{ showAddressInfo?.flowRecvArea }}
        </span>
      </div>
      <div>
        <span> 客户 </span>
        <span>
          {{ modelForm.flowTbName }}
        </span>
      </div>
      <div>
        <span> 店铺 </span>
        <span>
          {{ modelForm.flowStoreName }}
        </span>
      </div>
      <div>
        <span>快递 </span>
        <span class="">
          {{ extractRemark(modelForm.isPostage).text }}
          <img
            class="w-[12px] mb-[-2px]"
            v-if="extractRemark(modelForm.isPostage).hasUrl"
            src="./imgIcon.svg"
            alt=""
          />
        </span>
      </div>
      <div>
        <span> 运单 </span>
        <span>
          {{ modelForm.flowLogisticsNo }}
        </span>
      </div>
      <div>
        <span> 物流 </span>
        <span>
          {{ modelForm.flowLogisticsInfo }}
        </span>
      </div>
      <div>
        <span> 交期 </span>
        <span>
          {{ YYYYMM(modelForm['orderPlanCompleteTime']) }}
        </span>
      </div>
      <div>
        <span> 付款 </span>
        <span>
          {{ extractRemark(modelForm.payType).text }}
          <img
            class="w-[12px] mb-[-2px]"
            v-if="extractRemark(modelForm.payType).hasUrl"
            src="./imgIcon.svg"
            alt=""
          />
        </span>
      </div>
      <div>
        <span> 样品 </span>
        <span>
          {{ extractRemark(modelForm.flowSampleInfo).text }}
          <img
            class="w-[12px] mb-[-2px]"
            v-if="extractRemark(modelForm.flowSampleInfo).hasUrl"
            src="./imgIcon.svg"
            alt=""
          />
        </span>
      </div>
    </div>
      <div
      
      v-show="showEdit"
        class="grid gap-x-1 gap-y-2 grid-cols-5 [&_.el-form-item\_\_label]:!pb-0 [&_.el-form-item\_\_error]:!mt-[-1px] [&_.el-form-item\_\_error]:!text-[10px] [&_.el-form-item\_\_label]:!mb-0 [&_.el-form-item]:!mb-0 [&_.el-form-item\_\_label]:!text-[11px] items-start mt-1 mx-auto"
      >
        <formItem prop="systemOrderNoInfo" />
        <formItem prop="mark" />
        <formItem prop="markOrder" />
        <formItem prop="markOther" class="col-span-1" />
        <!-- <formItem prop="flowTbName" /> -->
        <formItem prop="flowStoreName" />
        <formItem prop="isPostage" class="col-span-2" />
        <formItem prop="flowLogisticsNo" />
        <formItem prop="flowLogisticsInfo" />
        <formItem prop="orderPlanCompleteTime" />
        <formItem prop="payType" class="col-span-2" />
        <formItem prop="flowSampleInfo" class="col-span-2" />
      </div>
    </el-form>
  </div>
</template>

<script setup lang="jsx">
import Received from '../components/received'
import { YYYYMM } from '@qiyin/utils/format'
import to from 'await-to-js'
import { CaretTop, CaretBottom } from '@element-plus/icons-vue'
import { GlobalAPI, FlowAPI, ShopAPI } from '@api/index'
import { useFormItem } from '@qiyin/hooks'
import { ElButton, dayjs, ElSelect, ElOption, ElInput } from 'element-plus'
import materialremark from '../components/remarkImage/index.vue'
import { TRIGGER_SYMBOL } from '@qiyin/components/productPreview/useTrigger'
import { emitter } from '../mitt'

import { useToggle } from '@vueuse/core'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
const [triggerCounter, toggle] = useToggle()
const receivedRef = ref(null)
provide(TRIGGER_SYMBOL, triggerCounter)

const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})
const route = useRoute()
const generated = ref(false)
const showEdit = ref(true)
const showAddress = ref(false)
const showAddressInfo = ref('')
const shopList = ref([])
const shopOptions = computed(() => shopList.value)
const productionSelect = ref([])
const emit = defineEmits(['set-orderNoInfo'])
const formRef = ref(null)
const inputV = ref('')
const inputPre = ref('无')
const inputVBaoYou = ref('')
const backMessage = ref('')
const inputPreBaoYou = ref('包邮')
const inputVPay = ref('')
const payRef = ref(null)
const baoyouRef = ref(null)
const yangpingRef = ref(null)
const inputPrePay = ref('支付宝')
const flagsFixed = ref([])
const flagsType = ref([])
const flagsOther = ref([])

const order = ref('GC-FLOW-NEW')
const prod = ref('MARK-MAIN-DY')
const markOtherRef = ref([])
const box = ref(false)
const modelForm_content = [
  {
    label: '订单编号',
    key: 'systemOrderNoInfo',
    type: 'string',
    props: {
      size: 'small'
    },
    rules: [
      {
        required: true,
        message: '订单编号',
        trigger: 'change'
      }
    ],
    render(h, { row }) {
      return (
        <div class="flex">
            {/* disabled={!!modelForm.systemOrderNoInfo} */}
          <ElInput size="small" disabled v-model={modelForm.systemOrderNoInfo}></ElInput>
          <ElButton
            class="!p-[2px]"
            size="small"
            type="primary"
            disabled={unref(generated)}
            onClick={getNewOrderNo}
          >
            生成
          </ElButton>
        </div>
      )
    }
  },
  {
    label: '必选标志',
    key: 'mark',
    value: 'MARK-MAIN-DY,GC-FLOW-NEW',
    type: 'select',
    render(h, { row }) {
      return (
        <div class="flex w-full">
          <ElSelect
            modelValue={prod.value}
            placeholder="打样/大货"
            size="small"
            onUpdate:modelValue={(val) => {
              prod.value = val
              getMark()
            }}
          >
            {flagsFixed.value?.map((i) => (
              <ElOption
                key={i.globalKey}
                label={i.globalValue}
                value={i.globalKey}
              ></ElOption>
            ))}
          </ElSelect>
        </div>
      )
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!prod.value) {
              reject('选择必选标志') // reject with error message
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
  // {
  //   label: '识别地址',
  //   key: 'getAddress',
  //   type: 'select',
  //   render(h, { row }) {
  //     return (
  //       <div class="flex justify-center items-center">
  //         <ElButton
  //           type="primary"
  //           class="!px-1 mt-[1px]"
  //           size="small"
  //           onClick={smartParse}
  //         >
  //           智能识别地址
  //         </ElButton>
  //       </div>
  //     )
  //   }
  // },
  {
    label: '订单类型',
    key: 'markOrder',
    type: 'select',
    value: 'GC-FLOW-NEW',
    render(h, { row }) {
      return (
        <div class="flex w-full">
          <ElSelect
            size="small"
            modelValue={order.value}
            placeholder="新单/返单/..."
            onUpdate:modelValue={(val) => {
              order.value = val
              getMark()
            }}
          >
            {flagsType.value?.map((i) => (
              <ElOption
                key={i.globalKey}
                label={i.globalValue}
                value={i.globalKey}
              ></ElOption>
            ))}
          </ElSelect>
        </div>
      )
    },
    // options: computed(() => {
    //   return flagsFixed.value.map((i) => ({
    //     label: i.globalValue,
    //     value: i.globalKey
    //   }))
    // }),
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!order.value) {
              reject('选择订单类型') // reject with error message
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请选择订单类型',
        trigger: 'change'
      }
    ]
  },
  {
    label: '收件人姓名',
    key: 'flowRecvName',
    type: 'string',
    props: {
      size: 'small'
    }
  },
  {
    label: '物流信息',
    props: { size: 'small' },
    key: 'flowLogisticsInfo',
    type: 'string'
  },
  {
    label: '店铺名称',
    key: 'flowStoreName',
    type: 'string',
    render(h, { modelForm }) {
      return (
        <el-select
          v-model={modelForm.flowStoreName}
          placeholder="请选择店铺"
          filterable
          size="small"
          class="!min-w-[0] w-full"
          onChange={handleSelect}
        >
          {shopOptions.value.map((shop) => (
            <el-option label={shop.label} value={shop.value} key={shop.value} />
          ))}
        </el-select>
      )
    },
    rules: [
      {
        required: true,
        // message: '店铺',
        validator: (rule, value) => {
          // if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
          if (!value) throw new Error('请选择店铺')
          return true
        },
        trigger: 'change'
      }
    ]
  },
  {
    label: '收件人电话',
    key: 'flowRecvPhone',
    type: 'string',
    props: {
      size: 'small'
    },
    rules: [
      {
        required: true,
        validator: (rule, value) => {
          if (value?.includes('*')) throw new Error('不能含*')
          return true
        }
      }
    ]
  },
  {
    label: '物流单号',
    key: 'flowLogisticsNo',
    type: 'string',
    props: { size: 'small' }
  },
  // {
  //   label: '关联单号',
  //   key: 'repeatedFlowOrderNo',
  //   type: 'string',
  //   props: { size: 'small' },
  //   rules: [
  //     {
  //       required: true,
  //       validator: (rule, value) => {
  //         if (!value) throw new Error('请输入补差单号')
  //         return true
  //       }
  //     }
  //   ]
  // },
  {
    label: '客户名',
    key: 'flowTbName',
    props: {
      size: 'small'
    },
    type: 'string',
    rules: [
      {
        required: true,
        
        validator: (rule, value) => {
          // if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
          if (!value) throw new Error('客户名')
          return true
        }
      }
    ]
  },
  // {
  //   label: '收货省市区',
  //   key: 'flowRecvAddress',
  //   type: 'string',
  //   props: {
  //     size: 'small'
  //   },
  // },
  {
    label: '发货时间',
    key: 'orderPlanCompleteTime',
    type: 'date',
    props: {
      type: 'date',
      size: 'small'
    }
    // rules: [
    //   {
    //     validator: (rule, value) => {
    //       if (dayjs(new Date(value)).isBefore(dayjs().add(1, 'd')))
    //         throw new Error('生产工期不能小于一天')
    //       return true
    //     }
    //   }
    // ]
  },
  {
    label: '其他标志',
    key: 'markOther',
    type: 'select',
    render(h, { row }) {
      return (
        <div class="flex w-full">
          <ElSelect
            size="small"
            modelValue={markOtherRef.value}
            placeholder="加急.."
            onUpdate:modelValue={(val) => {
              markOtherRef.value = val
              getMark()
            }}
            multiple
            collapse-tags
            collapse-tags-tooltip
          >
            {flagsOther.value?.map((i) => (
              <ElOption
                key={i.globalKey}
                label={i.globalValue}
                value={i.globalKey}
              ></ElOption>
            ))}
          </ElSelect>
        </div>
      )
    }
  },
  // {
  //   label: '收货详细地址',
  //   key: 'flowRecvArea',
  //   props: {
  //     size: 'small'
  //   },
  //   type: 'string',
  //   rules: [
  //     {
  //       required: true,
  //       validator: (rule, value) => {
  //         if (value?.includes('*')) throw new Error('不能含 *')
  //         return true
  //       }
  //     }
  //   ]
  // },
  {
    label: '样品信息',
    key: 'flowSampleInfo',
    type: 'radio',
    value: '无',
    render(h, { modelForm, Component }) {
      return (
        <div class="flex w-full justify-between items-start">
          <el-select
            modelValue={inputPre.value}
            placeholder="请选择"
            size="small"
            onUpdate:modelValue={(value) => {
              inputPre.value = value
            }}
            class="!w-[50%]"
            onChange={inputfun}
          >
            <el-option label="有样品" value="有" />
            <el-option label="无样品" value="无" />
          </el-select>
          <div class="flex items-center w-1/2 ml-1">
            <Component class="flex !flex-nowrap" />
            <div class="w-full">
              <materialremark
                ref={(el) => (yangpingRef.value = el)}
                rows={1}
                class="
                   [&_.el-textarea/_/_inner]:!h-[24px]
                   [&_.el-textarea/_/_inner]:!min-h-[20px]
                   [&_.el-textarea/_/_inner]:!py-0
                  "
                size="small"
                defaultValue={inputV.value}
                onChange={(data) => {
                  console.log('样品---', data)
                  inputV.value = data
                  inputfun()
                }}
              />
            </div>
          </div>
        </div>
      )
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!modelForm.flowSampleInfo && !inputPre.value) {
              reject('请填写样品信息') // reject with error message
            } else {
              resolve()
            }
          })
        },
        required: true,
        trigger: 'change'
      }
    ]
  },
  {
    label: '快递信息',
    key: 'isPostage',
    type: 'radio',
    value: '包邮',
    render(h, { modelForm, Component }) {
      return (
        <div class="w-full flex items-start showMore">
          <el-select
            modelValue={inputPreBaoYou.value}
            onUpdate:modelValue={(value) => {
              inputPreBaoYou.value = value
            }}
            placeholder="请选择快递"
            size="small"
            class="!w-[50%]"
            onChange={inputfunBaoYou}
          >
            <el-option label="包邮" value="包邮" />
            <el-option label="不包邮" value="不包邮" />
          </el-select>
          <div class="flex w-[50%] ml-1">
            <Component class="flex !flex-nowrap" />
            <div class="w-full">
              <materialremark
                ref={(el) => (baoyouRef.value = el)}
                rows={1}
                size="small"
                defaultValue={inputVBaoYou.value}
                onChange={(data) => {
                  inputVBaoYou.value = data
                  inputfunBaoYou()
                }}
              />
            </div>
          </div>
        </div>
      )
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!modelForm.isPostage?.length && !inputPreBaoYou.value) {
              reject('请填写快递信息') // reject with error message
            } else {
              resolve()
            }
          })
        },
        required: true,
        trigger: 'change'
      }
    ]
  },
  {
    label: '付款方式',
    key: 'payType',
    type: 'radio',
    value: '支付宝',
    render(h, { modelForm, Component }) {
      return (
        <div class="w-full flex justify-between">
          <el-select
            placeholder="请选择"
            modelValue={inputPrePay.value}
            onUpdate:modelValue={(value) => {
              inputPrePay.value = value
            }}
            size="small"
            class="!w-[50%]"
            onChange={inputfunPay}
          >
            <el-option label="支付宝" value="支付宝" />
            <el-option label="微信" value="微信" />
            <el-option label="对公" value="对公" />
            <el-option label="线下付款" value="线下付款" />
          </el-select>

          <div class="flex w-[50%] ml-1">
            <Component class="flex !flex-nowrap" />
            <div class="w-full">
              <materialremark
                rows={1}
                size="small"
                ref={(el) => (payRef.value = el)}
                defaultValue={inputVPay.value}
                onChange={(data) => {
                  inputVPay.value = data
                  inputfunPay()
                }}
              />
            </div>
          </div>
        </div>
      )
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!inputPrePay.value) {
              reject('请填写付款方式') // reject with error message
            } else {
              resolve()
            }
          })
        },
        required: true,
        trigger: 'change'
      }
    ]
  }
]
const showModel = ref([
  {
    label: '单号',
    key: 'systemOrderNoInfo'
  },
  {
    label: '地址',
    key: 'addressInfo'
  },
  // {
  //   label: '品类',
  //   key: 'mark',
  // },
  // {
  //   label: '类型',
  //   key: 'markOrder',
  //   type: 'select',
  // },
  // {
  //   label: '标志',
  //   key: 'markOther',
  // },
  {
    label: '客户',
    key: 'flowTbName'
  },
  {
    label: '店铺',
    key: 'flowStoreName'
  },
  {
    label: '快递',
    key: 'isPostage'
  },
  {
    label: '运单',
    key: 'flowLogisticsNo'
  },
  {
    label: '物流',
    key: 'flowLogisticsInfo'
  },
  {
    label: '交期',
    key: 'orderPlanCompleteTime'
  },
  {
    label: '付款',
    key: 'payType'
  },
  {
    label: '样品',
    key: 'flowSampleInfo'
  }
  // {
  //   label: '关联单号',
  //   key: 'repeatedFlowOrderNo',
  // },
])
const { modelForm, formItems, formItem, getFormProps, reset } = useFormItem(
  modelForm_content,
  {
    form: {
      selectFlags: [],
      _generateCompleteTime: null
    }
  }
)
function handleAddressConfirm(val) {
  if (val.flowRecvAddress) modelForm.flowRecvAddress = val.flowRecvAddress
  if (val.flowRecvArea) modelForm.flowRecvArea = val.flowRecvArea
  if (val.flowRecvName) modelForm.flowRecvName = val.flowRecvName
  if (val.flowRecvPhone) modelForm.flowRecvPhone = val.flowRecvPhone
}
onMounted(() => {
  emitter.emit('get-order-form', modelForm)
  emitter.on('getOrder', async (data) => {
    box.value = data.order
    // await selectProduct()
  })
  getShop()
})
function getShowData(e) {
  showAddressInfo.value = e
}
function extractRemark(str) {
  // 检查格式 [url:xxxxx]aaaa:备注 并提取
  // 提取 []、中间文本、以及最后一个冒号后的备注
  const regex = /^\[url:(.+?)\]([^:]*)[:]([^:]*)$/
  const match = str?.match(regex)
  if (match) {
    const mid = match[2].trim()
    const remark = match[3].trim()
    return {
      // match[2]为中间文本, match[3]为最后一个:后的内容
      text: remark,
      desc: mid,
      hasUrl: true,
      url: `[url:${match[1]}]`,
    }
  }
  // console.log({ match })
  return {
    text: str,
    desc: '',
    hasUrl: false,
    url: [],
  }
}

async function getNewOrderNo() {
  let [err, res] = await to(FlowAPI.createSystemNo())
  if (!err) {
    console.log(res)
    modelForm.systemOrderNoInfo = res.data
  }
}
emitter.on('BCDCover', (data) => {
  modelForm.flowTbName = data.flowTbName
  modelForm.flowStoreName = data.flowStoreName
})
emitter.on('orderCover', (data) => {
  flagsFixed.value?.map((itemFlag) => {
    if (data.flowMarkList?.split(',').includes(itemFlag.globalKey)) {
      prod.value = itemFlag.globalKey
    }
  })

  const keyArr = [
    'flowLogisticsNo',
    'flowLogisticsInfo',
    'flowStoreName'
    // 'systemOrderNoInfo'
  ]
  keyArr.map((itemK) => {
    if (data[itemK]) modelForm[itemK] = data[itemK]
  })

  modelForm.flowRecvName = data.flowRecvName
  modelForm.flowRecvPhone = data.flowRecvPhone
  modelForm.flowRecvAddress = data.flowRecvAddress
  modelForm.flowRecvArea = data.flowRecvArea
  // modelForm.flowSampleInfo = data.flowSampleInfo
  // modelForm.isPostage = data.isPostage
  // modelForm.payType = data.payType
  modelForm.flowTbName = data.flowTbName

  // inputPre.value = data.flowSampleInfo
  // inputPreBaoYou.value = data.isPostage
  // inputPrePay.value = data.payType
  if (data.flowSampleInfo) {
    let flowSampleInfoBack = extractRemark(data.flowSampleInfo)
    inputPre.value = flowSampleInfoBack.text
    if (flowSampleInfoBack.hasUrl) {
      inputV.value = `${flowSampleInfoBack.url}${flowSampleInfoBack.desc}`
    }
  }
  if (data.isPostage) {
    let isPostageBack = extractRemark(data.isPostage)
    inputPreBaoYou.value = isPostageBack.text
    if (isPostageBack.hasUrl) {
      inputVBaoYou.value = `${isPostageBack.url}${isPostageBack.desc}`
    }
  }
  if (data.payType) {
    let payTypeBack = extractRemark(data.payType)
    inputPrePay.value = payTypeBack.text
    if (payTypeBack.hasUrl) {
      inputVPay.value = `${payTypeBack.url}${payTypeBack.desc}`
    }
  }
   inputfunBaoYou()
  inputfun()
  inputfunPay()
})

emitter.on('orderAsync', (data) => {
  const keyArr = [
    'flowLogisticsNo',
    'flowLogisticsInfo',
    'flowStoreName',
    'systemOrderNoInfo',
    'flowRecvName',
    'flowRecvPhone',
    'flowRecvAddress',
    'flowRecvArea',
    'isPostage',
    'payType',
    'flowTbName',
    'orderPlanCompleteTime'
  ]
  keyArr.map((itemK) => {
    if (data[itemK]) modelForm[itemK] = data[itemK]
  })
  if (data.flowSampleInfo) {
    let flowSampleInfoBack = extractRemark(data.flowSampleInfo)
    inputPre.value = flowSampleInfoBack.text
    if (flowSampleInfoBack.hasUrl) {
      inputV.value = `${flowSampleInfoBack.url}${flowSampleInfoBack.desc}`
    }
  }
  if (data.isPostage) {
    let isPostageBack = extractRemark(data.isPostage)
    inputPreBaoYou.value = isPostageBack.text
    if (isPostageBack.hasUrl) {
      inputVBaoYou.value = `${isPostageBack.url}${isPostageBack.desc}`
    }
  }
  if (data.payType) {
    let payTypeBack = extractRemark(data.payType)
    inputPrePay.value = payTypeBack.text
    if (payTypeBack.hasUrl) {
      inputVPay.value = `${payTypeBack.url}${payTypeBack.desc}`
    }
  }

  inputfunBaoYou()
  inputfun()
  inputfunPay()
  //  三大 标志
  if (data.mark) {
    // 将data.mark数据切割为数组
    const markArr = String(data.mark).split(',').filter(Boolean)
    // console.log({ markArr })
    prod.value = markArr.find(key => flagsFixed.value.some(flag => flag.globalKey === key)) ?? ''
    order.value = markArr.find(key => flagsType.value.some(flag => flag.globalKey === key)) ?? ''
    markOtherRef.value = flagsOther.value.filter(key => flagsOther.value.some(flag => flag.globalKey === key))

    getMark()
  }
  if (route.query.afterSold && data.flowMarkList) {
    // 将data.mark数据切割为数组
   
    const flowMarkList = String(data.flowMarkList).split(',').filter(Boolean)
    // console.log('22222', flowMarkList, flagsFixed.value, flowMarkList.find(key => flagsFixed.value.some(flag => flag.globalKey === key)))
    prod.value = flowMarkList.find(key => flagsFixed.value.some(flag => flag.globalKey === key)) ?? ''
    markOtherRef.value = flagsOther.value.filter(key => flagsOther.value.some(flag => flag.globalKey === key))
    order.value = 'GC-FLOW-AS'
    // markOtherRef.value = markArr.slice(0, -2)
    getMark()
  }
  if(data.afterSold) {showEdit.value = true} else {
    showEdit.value = false
  }
})
function getMark() {
  modelForm.mark = [...markOtherRef.value, prod.value, order.value].join(',')
  emitter.emit('mark', modelForm.mark)
}
function getFlagDisplayName(flagKeys) {
  if (!flagKeys || (Array.isArray(flagKeys) && flagKeys.length === 0)) {
    return ''
  }

  const allFlags = [
    ...flagsFixed.value,
    ...flagsType.value,
    ...flagsOther.value
  ]

  // Ensure flagKeys is an array of keys, whether it was initially a string or an array
  const keys = Array.isArray(flagKeys) ? flagKeys : String(flagKeys).split(',')

  const displayNames = keys
    .map((key) => {
      const flag = allFlags.find((f) => f.globalKey === key)
      return flag ? flag.globalValue : ''
    })
    .filter(Boolean) // Remove any empty strings if a key wasn't found

  return displayNames.join(',')
}

watch(
  () => modelForm.systemOrderNoInfo,
  () => {
    emitter.emit('set-orderNoInfo', modelForm.systemOrderNoInfo?.trim())
  }
)

/**
 *
 * 关联订单号 覆盖订单的货品 并记录覆盖值  与货品动态对应
 *  productionSelect 记录值    通过底部货品的 select记录
 *
 */
function selectProduct() {}

emitter.on('ProdcutForms', (data) => {
  productionSelect.value = data
    .map((val) => val?.select)
    .filter((val) => val && JSON.stringify(val) !== '{}')
})

function smartParse() {
  showAddress.value = true
}
function shopSearch(queryString, cb) {
  const results = queryString
    ? shopList.value.filter(createFilter(queryString))
    : shopList.value
  cb(results)
}
const createFilter = (queryString) => {
  return (restaurant) => {
    return (
      restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0
    )
  }
}
const handleSelect = (item) => {
  console.log(item)
}
function inputfun(data) {
  if (!inputPre.value.length) return
  if (inputV.value.length) {
    modelForm.flowSampleInfo = inputV.value + ':' + inputPre.value
  } else {
    modelForm.flowSampleInfo = inputPre.value
  }
}

function inputfunBaoYou() {
  if (!inputPreBaoYou.value.length) return
  if (inputVBaoYou.value.length) {
    modelForm.isPostage = inputVBaoYou.value + ':' + inputPreBaoYou.value
  } else {
    modelForm.isPostage = inputPreBaoYou.value
  }
}

function inputfunPay() {
  if (!inputPrePay.value.length) return
  if (inputVPay.value.length) {
    modelForm.payType = inputVPay.value + ':' + inputPrePay.value
  } else {
    modelForm.payType = inputPrePay.value
  }
}

emitter.on('quoteExpressName', (expressData) => {
  modelForm.flowLogisticsInfo = expressData
})

emitter.on('changeType', (data) => {
  // console.log(data)
  prod.value = flagsFixed.value[data == '打样' ? 0 : 1].globalKey
  // console.log('1231', prod.value)
  getMark()
})
async function init() {
  let [err, res] = await to(
    GlobalAPI.getConfig({ num: 4, time: new Date().getTime() })
  )
  let [err2, res2] = await to(
    GlobalAPI.getConfig({ num: 29, time: new Date().getTime() })
  )
  let [err3, res3] = await to(GlobalAPI.getConfig({ num: 12 }))
  flagsFixed.value = res?.data
  flagsType.value = res2?.data
  flagsOther.value = res3?.data
  backMessage.value = ''
  emitter.on('orderOriginChanged', (bool) => {
    generated.value = bool
  })
}

init()
async function validate() {
  receivedRef.value.validate((valid, validateMessage) => {})
  return await formRef.value.validate((valid, validateMessage) => {
    if (valid) {
      backMessage.value = ''
    } else {
      for (const key in validateMessage) {
        if (validateMessage[key] && validateMessage[key].length > 0) {
          backMessage.value = validateMessage[key][0].message
          break
        }
      }
    }
  })
}
async function getShop() {
  let [err, res] = await to(
    ShopAPI.getErpShopList({
      page: 1,
      pageSize: 999
    })
  )
  if (!err) {
    shopList.value = res.data.records.map((item) => {
      return {
        label: item.shopName,
        value: item.shopName
      }
    })
  }
}
defineExpose({
  modelForm: async () => {
    await receivedRef.value.validate()
    let received = await receivedRef.value.getForm()
    // console.log({ received })
    let infoData = {
      ...modelForm,
      ...received
    }
    // console.log({ infoData })
    return infoData
  },
  getFormData: async () => {
    let received = await receivedRef.value.getForm()
    // console.log({ received })
    let infoData = {
      ...modelForm,
      ...received
    }
    // console.log({ infoData })
    return infoData
  },
  clearFrom: () => {
    reset()
    showAddressInfo.value = ''
    order.value = 'GC-FLOW-NEW'
    prod.value = 'MARK-MAIN-DY'
    markOtherRef.value = []
    backMessage.value = ''
    // inputV.value = []
    // inputVBaoYou.value = []
    // inputVPay.value = []
    getMark()
    if (payRef.value && typeof payRef.value.deleteImage === 'function') {
      payRef.value.deleteImage()
    }
    if (baoyouRef.value && typeof baoyouRef.value.deleteImage === 'function') {
      baoyouRef.value.deleteImage()
    }
    if (
      yangpingRef.value &&
      typeof yangpingRef.value.deleteImage === 'function'
    ) {
      yangpingRef.value.deleteImage()
    }
  },
  validate,
  setCompleteTime(date) {
    modelForm.orderPlanCompleteTime = date
  }
})

function setDefaultValue(data) {
  try {
    data.props =
      typeof data.props == 'string' ? JSON.parse(data.props) : data.props
  } catch {
    data.props = {}
  }
  if (Array.isArray(data.props?.logisticList)) {
    data.logisticName = data.props.logisticList[0].logisticName
  }
  data.fullAddress = `${data.receiverState ?? ''}${data.receiverCity ?? ''}${
    data.receiverDistrict ?? ''
  }`
  const mappings = {
    refOid: 'systemOrderNoInfo',
    openBuyerNick: 'flowTbName',
    storeName: 'posName',
    logisticName: 'flowLogisticsInfo',

    posName: 'flowStoreName',
    logisticsOrderNo: 'flowLogisticsNo',
    latestDeliveryTime: 'orderPlanCompleteTime',

    fullAddress: 'flowRecvAddress',
    receiverTown: 'flowRecvArea',
    posCode: 'posCode'

    // thirdUserNick: 'thirdUserNick',
    // refFullArea: 'flowRecvAddress',
    // receiverAddress: 'flowRecvArea',
    // receiverMobile: 'flowRecvPhone',
  }

  const keys = Object.keys(mappings)
  for (const key of keys) {
    const modelKey = mappings[key]
    modelForm[modelKey] = data[key] ?? ''
  }
  let day = 5
  if (data.orderProds?.length) {
    const length = data.orderProds.reduce((acc, cur) => {
      if (cur.thirdLineProdProp) {
        return (
          acc + (JSON.parse(cur.thirdLineProdProp).cusProps?.工艺?.length ?? 0)
        )
      } else {
        return acc
      }
    }, 0)
    day += length * 0.5
  }

  modelForm.orderPlanCompleteTime = dayjs().add(day, 'day').toDate()
  modelForm._generateCompleteTime = day
}

watchEffect(() => {
  const localData = window.localStorage.getItem('transformData')
    ? JSON.parse(window.localStorage.getItem('transformData'))
    : null
  if (!props.detail) {
    if (!localData && !route.query.afterSold) {}  //reset()
  } else {
    setDefaultValue(props.detail)
  }
})
</script>
<style scoped>
.el-form-item.is-error .shadowIm .el-input__wrapper {
  box-shadow: 0 0 0 1px #dcdfe6 !important;
}

.el-radio {
  margin-right: 6px !important;
}

.el-form-item .el-select,
.el-form-item .el-date-editor,
.el-form-item .el-autocomplete {
  min-width: 0px !important;
  width: 100%;
}

:deep(.el-form .el-form-item__error) {
  /* top: -13px;
  left: 53px !important;
  transform: translate(0, -50%); */
}


:deep(.el-select) {
  min-width: auto !important;
  height: auto !important;
}

:deep(.el-form-item__content) {
  line-height: 0px !important;
}

:deep(.el-input__prefix) {
  display: none;
}

:deep(.el-tooltip__trigger) {
  min-width: 0 !important;
}
.order-info > div {
  white-space: nowrap; /* 防止文本换行 */
  overflow: hidden; /* 隐藏溢出的内容 */
  text-overflow: ellipsis; /* 显示省略号来表示溢出的内容 */
}
.order-info > div > span:first-child {
  color: #333;
}
.order-info > div > span:nth-child(2) {
  color: #999;
}
</style>

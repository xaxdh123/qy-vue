<template>
  <div>
    <div class="mx-auto flex justify-end">
      <div class="mr-2" v-if="order !== 'GC-FLOW-NEW' && order !== ''">
        <el-checkbox v-model="box">只要产品</el-checkbox>
      </div>
      <el-button
        type="danger"
        class="w-[14vw] mr-[14vw]"
        @click="selectProduct"
        v-if="order !== 'GC-FLOW-NEW' && order !== ''"
      >
        选择关联生产订单
      </el-button>
      <el-button type="primary" class="w-40" @click="smartParse">
        智能识别地址
      </el-button>
    </div>
    <el-form v-bind="getFormProps()" ref="formRef" label-width="110px">
      <div
        class="grid gap-x-1 grid-cols-3 xl:grid-cols-2 sm:grid-cols-1 items-start mt-2 mx-auto"
      >
        <formItem prop="systemOrderNoInfo" />
        <formItem prop="mark" />
        <formItem prop="flowRecvName" />
        <formItem prop="flowLogisticsInfo" />
        <formItem prop="flowStoreName" />
        <formItem prop="flowRecvPhone" />
        <formItem prop="flowLogisticsNo" />
        <formItem prop="flowTbName" />
        <formItem prop="flowRecvAddress" />
        <formItem prop="orderPlanCompleteTime" />
        <formItem prop="thirdUserNick" />
        <formItem prop="flowRecvArea" class="row-span-2" />
        <el-alert
          title="提示"
          class="w-full col-span-2 sm:col-span-1"
          description="订单来源于点三平台,部分信息(如收件人姓名 电话 等)会进行脱敏隐藏,请自行确认后进行修改"
          show-icon
          :closable="false"
        />
        <formItem prop="flowSampleInfo" />
        <formItem prop="isPostage" />
        <formItem prop="payType" />
      </div>
    </el-form>
  </div>
</template>

<script setup lang="jsx">
import { GlobalAPI, FlowAPI, ShopAPI } from '@api/index'
import to from 'await-to-js'
import { useFormItem, useCreateInstance } from '@/hooks'
import {
  ElAutocomplete,
  ElButton,
  ElInput,
  ElAlert,
  dayjs,
  ElSelect,
  ElOption,
  ElMessage
} from 'element-plus'
import qyDialog from '@qiyin/components/qyDialog'
import materialremark from '@qiyin/components/remarkImage/index.vue'
import orderProduct from '@/views/box/orders/index.vue'
import ProdTable from '@/components/prodPreview'
import { TRIGGER_SYMBOL } from '@qiyin/components/productPreview/useTrigger'
import { emitter } from '../mitt'
import useStateStore from '@/store/modules/state'
import design from '@/components/designMsg/index.vue'
import { useRoute } from 'vue-router'
import { useToggle } from '@vueuse/core'
import { addressParse } from '@qiyin/utils'
import { nextTick } from 'vue'
import { computed } from 'vue'
const [triggerCounter, toggle] = useToggle()
const useState = useStateStore()

provide(TRIGGER_SYMBOL, triggerCounter)

const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})

const createInstance = useCreateInstance()
const route = useRoute()
const productionSelect = ref([])
const emit = defineEmits(['set-orderNoInfo', 'getOrderNo'])
const formRef = ref(null)
const shopList = ref([])
const shopOptions = computed(() => shopList.value)
const yangpingRef = ref(null)
const baoyouRef = ref(null)
const payRef = ref(null)
const inputV = ref('')
const inputPre = ref('')
const inputVBaoYou = ref('')
const inputPreBaoYou = ref('')
const inputVPay = ref('')
const inputPrePay = ref('')
const flagsFixed = ref([])
const flagsType = ref([])
const order = ref('')
const backMessage = ref('')
const prod = ref()
const box = ref(false)
const { modelForm, formItems, formItem, getFormProps, reset } = useFormItem(
  [
    {
      label: '订单编号',
      key: 'systemOrderNoInfo',
      type: 'string',
      value: '',
      rules: [
        {
          asyncValidator: (rule, value) => {
            return new Promise((resolve, reject) => {
              if (!modelForm.systemOrderNoInfo) {
                reject('请输入订单编号') // reject with error message
              } else {
                resolve()
              }
            })
          },
          required: true,
          message: '请输入订单编号',
          trigger: 'change'
        }
      ],
      render(h, { row }) {
        return (
          // disabled={!!modelForm.systemOrderNoInfo}
          <div class="flex w-full">
            <ElInput
              size="small"
              disabled
              class="flex-1"
              v-model={modelForm.systemOrderNoInfo}
            ></ElInput>
            <ElButton class="!p-[8px]" type="primary" onClick={getNewOrderNo}>
              生成
            </ElButton>
          </div>
        )
      }
    },
    {
      label: '必选标志',
      key: 'mark',
      type: 'select',
      render(h, { row }) {
        return (
          <div class="flex w-full">
            <ElSelect
              class="mr-2 flex-1"
              modelValue={prod.value}
              placeholder="打样/大货"
              onUpdate:modelValue={(val) => {
                prod.value = val
                getMark()
              }}
            >
              {flagsFixed.value.map((i) => (
                <ElOption
                  key={i.globalKey}
                  label={i.globalValue}
                  value={i.globalKey}
                ></ElOption>
              ))}
            </ElSelect>
            <ElSelect
              class="flex-1"
              modelValue={order.value}
              placeholder="新单/返单/..."
              onUpdate:modelValue={(val) => {
                order.value = val
                getMark()
              }}
            >
              {flagsType.value.map((i) => (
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
              if (!prod.value || !order.value) {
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
    {
      label: '收件人姓名',
      key: 'flowRecvName',
      type: 'string',
      rules: [
        {
          required: true,
          validator: (rule, value) => {
            if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            if (value?.includes('*')) throw new Error('不能包含 * 符号')
            if (!value) throw new Error('请输入收件人姓名')
            return true
          }
        }
      ]
    },
    { label: '物流信息', key: 'flowLogisticsInfo', type: 'string' },

    {
      label: '店铺名称',
      key: 'flowStoreName',
      type: 'string',
      render(h, { modelForm, Component }) {
        return (
          <el-select
            v-model={modelForm.flowStoreName}
            placeholder="请选择店铺"
            filterable
            class="!min-w-[0] w-full"
            onChange={handleSelect}
          >
            {shopOptions.value.map((shop) => (
              <el-option
                label={shop.label}
                value={shop.value}
                key={shop.value}
              />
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
      rules: [
        {
          required: true,
          validator: (rule, value) => {
            if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            if (value?.includes('*')) throw new Error('不能包含 * 符号')
            if (!value) throw new Error('请输入收件人电话')
            return true
          }
        }
      ]
    },
    { label: '物流单号', key: 'flowLogisticsNo', type: 'string' },
    {
      label: '客户名',
      key: 'flowTbName',
      type: 'string',
      rules: [
        {
          required: true,
          validator: (rule, value) => {
            // if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            if (value?.includes('*')) throw new Error('不能包含 * 符号')
            if (!value) throw new Error('请输入客户名称')
            return true
          }
        }
      ]
    },
    {
      label: '收货省市区',
      key: 'flowRecvAddress',
      type: 'string',
      rules: [
        {
          required: true,
          validator: (rule, value) => {
            if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            if (value?.includes('*')) throw new Error('不能包含 * 符号')
            if (!value) throw new Error('请输入收货省市区')
            return true
          }
        }
      ]
    },
    {
      label: '预估发货时间',
      key: 'orderPlanCompleteTime',
      type: 'date',
      props: {
        type: 'datetime'
      },
      rules: [
        {
          validator: (rule, value) => {
            if (dayjs(new Date(value)).isBefore(dayjs().add(1, 'd')))
              throw new Error('生产工期不能小于一天')
            return true
          }
        }
      ]
    },
    { label: '跟单员', key: 'thirdUserNick', type: 'string' },
    {
      label: '收货详细地址',
      key: 'flowRecvArea',
      type: 'string',
      props: {
        type: 'textarea',
        rows: 5
      },
      rules: [
        {
          required: true,
          validator: (rule, value) => {
            if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            if (value?.includes('*')) throw new Error('不能包含 * 符号')
            if (!value) throw new Error('请输入收货详细地址')
            return true
          }
        }
      ]
    },
    {
      label: '样品信息',
      key: 'flowSampleInfo',
      type: 'radio',
      render(h, { modelForm, Component }) {
        return (
          <div class="w-full flex">
            <el-radio-group
              class="w-[110px]  h-[32px]"
              modelValue={inputPre.value}
              onUpdate:modelValue={(value) => {
                inputPre.value = value
              }}
              onChange={inputfun}
            >
              <el-radio label="有" class="mr-0">
                有样品
              </el-radio>
              <el-radio label="无">无样品</el-radio>
            </el-radio-group>
            <div class="w-full">
              <materialremark
                ref={(el) => (yangpingRef.value = el)}
                rows={6}
                class="qiyin-erp-createorder-noerrpr"
                size="small"
                defaultValue={inputV.value}
                onChange={(data) => {
                  inputV.value = data
                  inputfun()
                }}
              />
            </div>
          </div>
        )
      },
      rules: [
        {
          asyncValidator: (rule, value) => {
            if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            return new Promise((resolve, reject) => {
              if (!modelForm.flowSampleInfo && !inputPre.value) {
                reject('请选择样品信息') // reject with error message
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
      render(h, { modelForm, Component }) {
        return (
          <div class="w-full flex qiyin-erp-createorder-noerrpr">
            <el-radio-group
              class="w-[110px] flex  h-[64px]"
              modelValue={inputPreBaoYou.value}
              onUpdate:modelValue={(value) => {
                inputPreBaoYou.value = value
              }}
              onChange={inputfunBaoYou}
            >
              <el-radio label="包邮" class="mr-0">
                包邮
              </el-radio>
              <el-radio label="不包邮">不包邮</el-radio>
            </el-radio-group>
            <materialremark
              ref={(el) => (baoyouRef.value = el)}
              size="small"
              defaultValue={inputVBaoYou.value}
              onChange={(data) => {
                inputVBaoYou.value = data
                inputfunBaoYou()
              }}
            />
          </div>
        )
      },
      rules: [
        {
          asyncValidator: (rule, value) => {
            if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            return new Promise((resolve, reject) => {
              if (!modelForm.isPostage?.length && !inputPreBaoYou.value) {
                reject('请选择快递信息') // reject with error message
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
      render(h, { modelForm, Component }) {
        return (
          <div class="w-full flex qiyin-erp-createorder-noerrpr">
            <el-radio-group
              class="w-[110px] flex  h-[120px]"
              modelValue={inputPrePay.value}
              onUpdate:modelValue={(value) => {
                inputPrePay.value = value
              }}
              onChange={inputfunPay}
            >
              <el-radio label="支付宝" class="mr-0">
                支付宝
              </el-radio>
              <el-radio label="微信">微信</el-radio>
              <el-radio label="对公">对公</el-radio>
              <el-radio label="线下付款">线下付款</el-radio>
            </el-radio-group>

            <materialremark
              size="small"
              ref={(el) => (payRef.value = el)}
              defaultValue={inputVPay.value}
              onChange={(data) => {
                inputVPay.value = data
                inputfunPay()
              }}
            />
          </div>
        )
      },
      rules: [
        {
          asyncValidator: (rule, value) => {
            if (order.value === 'GC-FLOW-BCD') return Promise.resolve(true)
            return new Promise((resolve, reject) => {
              if (!modelForm.payType?.length && !inputPrePay.value) {
                reject('请选择付款方式') // reject with error message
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
  ],
  {
    form: {
      selectFlags: [],
      _generateCompleteTime: null
    }
  }
)

onMounted(() => {
  emitter.on('orderAsync', async (data) => {
    const keyArr = [
      'flowLogisticsNo',
      'flowLogisticsInfo',
      'flowStoreName',
      'systemOrderNoInfo',
      'flowRecvName',
      'flowRecvPhone',
      'flowRecvAddress',
      'flowRecvArea',
      'flowTbName',
      'orderPlanCompleteTime'
    ]
    setTimeout(() => {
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
      //  三大 标志
      if (data.mark) {
        // 将data.mark数据切割为数组
        const markArr = String(data.mark).split(',').filter(Boolean)
        // console.log({ markArr })
        prod.value =
          markArr.find((key) =>
            flagsFixed.value.some((flag) => flag.globalKey === key)
          ) ?? ''
        order.value =
          markArr.find((key) =>
            flagsType.value.some((flag) => flag.globalKey === key)
          ) ?? ''
        // markOtherRef.value = markArr.slice(0, -2)
      }
      if (route.query.afterSold && data.flowMarkList) {
        // 将data.mark数据切割为数组
        const markArr = String(data.flowMarkList).split(',').filter(Boolean)
        // console.log({ markArr })
        prod.value =
          markArr.find((key) =>
            flagsFixed.value.some((flag) => flag.globalKey === key)
          ) ?? ''
        order.value = 'GC-FLOW-AS'
        // markOtherRef.value = markArr.slice(0, -2)
      }
      getMark()
      keyArr.forEach((itemK) => {
        modelForm[itemK] = data[itemK]
      })

      // console.log('modelForm', modelForm)
      inputfunBaoYou()
      inputfun()
      inputfunPay()
    }, 100)
  })
  emitter.emit('get-order-form', modelForm)
})
function shopSearch(queryString, cb) {
  const results = queryString
    ? shopList.value.filter(createFilter(queryString))
    : shopList.value
  // call callback function to return suggestions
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

async function getNewOrderNo() {
  let [err, res] = await to(FlowAPI.createSystemNo())
  if (!err) {
    // console.log(res)
    modelForm.systemOrderNoInfo = res?.data ?? ''
  }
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
      url: `[url:${match[1]}]`
    }
  }
  // console.log({ match })
  return {
    text: str,
    desc: '',
    hasUrl: false,
    url: []
  }
}
emitter.on('orderCover', (data) => {
  // if (data.totalPay) {
  //   //  设置 订单 实
  //   emitter.emit('set-orderDetail', {
  //     payment: data.totalPay
  //   })
  // }
  //  flowLogisticsNo 物流单号  flowLogisticsInfo 物流信息  flowStoreName 店铺名  systemOrderNoInfo 订单 编号
  //  flowMarkList  必选标志 里面 有打样 / 大货
  flagsFixed.value?.forEach((itemFlag) => {
    if (data.flowMarkList?.split(',').includes(itemFlag.globalKey)) {
      prod.value = itemFlag.globalKey
    }
  })
  const keyArr = [
    'flowLogisticsNo',
    'flowLogisticsInfo',
    'flowStoreName'
    // 'systemOrderNoInfo',
  ]
  keyArr.forEach((itemK) => {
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
  // console.log({ modelForm })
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
    console.log({ isPostageBack })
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

function getMark() {
  modelForm.mark = prod.value + ',' + order.value
  if (order.value === 'GC-FLOW-NEW') {
    emitter.emit('mark', false)
  } else if (order.value === '') {
    emitter.emit('mark', false)
  } else {
    emitter.emit('mark', true)
  }
}

watch(
  () => modelForm.systemOrderNoInfo,
  (newVal, oldVal) => {
    // console.log({ newVal })
    emitter.emit('set-orderNoInfo', {
      systemOrderNoInfo: (newVal ?? '').trim()
    })
  }
)

/**
 *
 * 关联订单号 覆盖订单的货品 并记录覆盖值  与货品动态对应
 *  productionSelect 记录值    通过底部货品的 select记录
 *
 */
function selectProduct() {
  const btnLoading = ref(false)
  const loadingHuoqu = ref(false)
  const select = ref({})
  const { destroy } = createInstance(
    <qyDialog
      width={'80vw'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title="关联生产单"
      onCancel={() => destroy()}
      onConfirm={async () => {
        if (order.value == 'GC-FLOW-BCD') {
          modelForm.flowStoreName = select.value.flowStoreName
          modelForm.flowTbName = select.value.flowTbName
          destroy()
        } else {
          btnLoading.value = true
          huoqu()
          destroy()
          btnLoading.value = false
        }
      }}
    >
      <orderProduct
        isSelect
        productionSelect={productionSelect.value}
        onRowEmit={(data) => {
          Object.assign(select.value, data)
          emit('getOrderNo', data.flowProduceNo)
        }}
      ></orderProduct>
    </qyDialog>
  )
  async function huoqu() {
    if (!select.value?.flowProduceNo) {
      return ElMessage.warning('选择大单')
    }
    loadingHuoqu.value = true
    const [err, res] = await to(
      FlowAPI.getDetailsByNo({ no: select.value.flowProduceNo })
    )
    loadingHuoqu.value = false

    const data = res?.data
    if (order.value == 'GC-FLOW-BCD') return
    const { destroy } = createInstance(
      <qyDialog
        title="写入生产订单信息"
        width="90vw"
        layout={false}
        onCancel={() => {
          destroy()
        }}
      >
        <div>
          {!box.value && (
            <div class={'flex  items-stretch'}>
              <div class="w-full mr-6  p-4 rounded-t-none bg-[#f4f7ff] shadow rounded-lg">
                <div class={'text-lg font-bold text-center'}>订单信息</div>
                <ElDescriptions
                  direction="horizontal"
                  column={4}
                  size="small"
                  border
                >
                  <ElDescriptionsItem label="收件人姓名">
                    {data.flowRecvName}
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="收件人电话">
                    {data.flowRecvPhone}
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="收货省市区">
                    {data.flowRecvAddress}
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="收货详细地址">
                    {data.flowRecvArea}
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="样品信息">
                    <span class="break-all whitespace-pre-wrap">
                      {data.flowSampleInfo}
                    </span>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="快递信息">
                    <span class="break-all whitespace-pre-wrap">
                      {data.isPostage}
                    </span>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="付款信息">
                    <span class="break-all whitespace-pre-wrap">
                      {data.payType}
                    </span>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="货品备注">
                    {data.flowProductRemark}
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="客户名">
                    {data.flowTbName}
                  </ElDescriptionsItem>
                </ElDescriptions>
              </div>
              <div
                class={
                  ' hover:bg-blue-400 hover:text-white  w-[80px] self-auto pl-1 text-blue-400 bg-blue-50 border border-solid  border-blue-400 cursor-pointer rounded flex items-center  justify-center'
                }
                onClick={() => {
                  orderCover('orderCover')
                  orderCover('flowProductRemark')
                }}
              >
                覆盖
                <ElIcon>
                  <Right />
                </ElIcon>
              </div>
            </div>
          )}
          {!box.value && (
            <div class={'flex mt-8 items-stretch'}>
              <div class="w-full mr-6  p-4 rounded-t-none bg-[#f4f7ff] shadow rounded-lg ">
                <div class={'text-lg font-bold text-center'}>设计信息</div>
                <ElScrollbar height={250}>
                  <design
                    produceFlowId={data.produceFlowId}
                    design={data.designList}
                    orderNo={data.systemOrderNoInfo}
                    isDetail
                    isCover
                  />
                </ElScrollbar>
              </div>
              <div
                class={
                  ' hover:bg-blue-400 hover:text-white  w-[80px] self-auto pl-1 text-blue-400 bg-blue-50 border border-solid  border-blue-400 cursor-pointer rounded flex items-center  justify-center'
                }
                onClick={() => {
                  orderCover('designCover')
                }}
              >
                覆盖
                <ElIcon>
                  <Right />
                </ElIcon>
              </div>
            </div>
          )}
          <div class={'flex mt-8 items-stretch'}>
            <div class="w-full mr-6  p-4 rounded-t-none bg-[#f4f7ff] shadow rounded-lg">
              <div class={'text-lg font-bold text-center'}>货品信息</div>
              <ProdTable
                class="mb-2 "
                name={data.flowProductName}
                flowProductRemark={data.flowProductRemark}
                treeProd={[JSON.parse(data.product)]}
              />
            </div>
            <div
              class={
                ' hover:bg-blue-400 hover:text-white  w-[80px] self-auto pl-1 text-blue-400 bg-blue-50 border border-solid  border-blue-400 cursor-pointer rounded flex items-center  justify-center'
              }
              onClick={() => {
                orderCover('designProdcut')
                orderCover('flowProductRemark')
                {
                  /* refresh.value = !refresh.value
                const detail = JSON.parse(data.product)
                modelForm.finishedProductCode = detail.prod_code
                modelForm.productCateCode = data.flowProductCate
                detailDeafult.value = detail

                productDetail.value = [detail[PARAMS_LABEL.MODEL]]
                quoteOrderCode.value = ''
                ElMessage.success('覆盖成功') */
                }
              }}
            >
              覆盖
              <ElIcon>
                <Right />
              </ElIcon>
            </div>
          </div>{' '}
        </div>
      </qyDialog>
    )

    function orderCover(tag) {
      if (tag === 'flowProductRemark') {
        if (data.flowProductRemark) {
          emitter.emit('flowProductRemark', {
            flowProductRemark: data.flowProductRemark
          })
        }
        return
      }
      if (tag === 'designProdcut') {
        emitter.emit(tag, { data, select: select.value })
      } else {
        emitter.emit(tag, data)
      }
      ElMessage.success('覆盖成功')
    }
  }
}

emitter.on('ProdcutForms', (data) => {
  productionSelect.value = data
    .map((val) => val?.select)
    .filter((val) => val && JSON.stringify(val) !== '{}')
})

function smartParse() {
  const address = ref('')
  const btnLoading = ref(false)
  const { destroy } = createInstance(
    <qyDialog
      width={600}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title="地址智能识别"
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        await handleConfirm()
        btnLoading.value = false
      }}
    >
      <div class="rounded bg-gray-100 text-gray-400 text-xs px-4 py-3 text-center">
        地址、姓名、电话、邮编用空格分开
      </div>
      <ElInput
        class="mt-2"
        type="textarea"
        rows={6}
        v-model={address.value}
      ></ElInput>
    </qyDialog>
  )

  async function handleConfirm() {
    const [
      err,
      {
        data: { express_extract: val }
      }
    ] = await to(addressParse(address.value))
    if (err) {
      return ElMessage.error('地址解析错误')
    }
    modelForm.flowRecvAddress = `${val.prov ?? ''}${val.city ?? ''}${
      val.district ?? ''
    }${val.town ?? ''}`
    modelForm.flowRecvArea = `${val.addr_info ?? ''}`
    modelForm.flowRecvName = `${val.per ?? ''}`
    modelForm.flowRecvPhone = `${val.tel ?? ''}`
    destroy()
  }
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
async function init() {
  let [err, res] = await to(GlobalAPI.getConfig({ num: 4 }))
  let [err2, res2] = await to(GlobalAPI.getConfig({ num: 29 }))
  if (res.data) flagsFixed.value = res.data
  if (res2.data) flagsType.value = res2.data
  await getShop()
}

init()
async function validate() {
  return await formRef.value.validate()
}

defineExpose({
  modelForm,
  clearFrom: () => {
    reset()
    // showAddressInfo.value = ''
    order.value = 'GC-FLOW-NEW'
    prod.value = 'MARK-MAIN-DY'
    // markOtherRef.value = []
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
  getFormData: async () => {
    // console.log({ received })
    let infoData = {
      ...modelForm
    }
    // console.log({ infoData })
    return infoData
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
  console.log('xx-订单信息', data)
  if (data.receiverName) {
    modelForm.flowRecvName = data.receiverName
  }
  if (data.receiverPhone) {
    modelForm.flowRecvPhone = data.receiverPhone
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
// function parseRemarkField(fieldValue) {
//   if (!fieldValue) return { remark: '', main: '' }
//   const splitIndex = fieldValue.indexOf(']:')
//   if (splitIndex !== -1) {
//     return {
//       remark: fieldValue.slice(0, splitIndex + 1),
//       main: fieldValue.slice(splitIndex + 2)
//     }
//   }
//   return { remark: '', main: fieldValue }
// }
watchEffect(() => {
  const localData = window.localStorage.getItem('transformData')
    ? JSON.parse(window.localStorage.getItem('transformData'))
    : null
  if (!props.detail) {
    if (!localData && !route.query.afterSold) {
    } //reset()
  } else {
    //  数据 来源 是另外一个 报价单
    console.log('数据 来源 是另外一个 报价单', props.detail)
    if (props.detail && 'systemOrderNoInfo' in props.detail) {
      // console.log('props.detail', props.detail)
      let flagArr = props.detail.mark.split(',')
      Object.assign(modelForm, props.detail)
      // prod.value = flagArr[0]
      // order.value = flagArr[1]
      prod.value =
        flagArr.find((key) =>
          flagsFixed.value.some((flag) => flag.globalKey === key)
        ) ?? ''
      order.value =
        flagArr.find((key) =>
          flagsType.value.some((flag) => flag.globalKey === key)
        ) ?? ''
      getMark()

      // const { remark: payRemark, main: payMain } = parseRemarkField(
      //   props.detail?.payType
      // )
      // inputVPay.value = payRemark
      // inputPrePay.value = payMain

      // const { remark: sampleRemark, main: sampleMain } = parseRemarkField(
      //   props.detail?.flowSampleInfo
      // )
      // inputV.value = sampleRemark
      // inputPre.value = sampleMain

      // const { remark: postageRemark, main: postageMain } = parseRemarkField(
      //   props.detail?.isPostage
      // )
      // inputVBaoYou.value = postageRemark
      // inputPreBaoYou.value = postageMain
      if (data.flowSampleInfo) {
        let flowSampleInfoBack = extractRemark(data.flowSampleInfo)
        inputPre.value = flowSampleInfoBack.text
        if (flowSampleInfoBack.hasUrl) {
          inputV.value = `${flowSampleInfoBack.url}${flowSampleInfoBack.desc}`
        }
      }
      if (data.isPostage) {
        let isPostageBack = extractRemark(data.isPostage)
        console.log({ isPostageBack })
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
    } else {
      setDefaultValue(props.detail)
    }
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
.el-form-item :deep(.el-select) {
  min-width: 0 !important;
}
</style>
<style>
.el-form-item.is-error .qiyin-erp-createorder-noerrpr .el-textarea__inner {
  box-shadow: 0 0 0 1px var(--el-border-color) inset !important;
}
</style>

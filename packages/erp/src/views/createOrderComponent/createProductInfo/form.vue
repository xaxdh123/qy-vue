<template>
  <div class="p-4 rounded-t-none bg-[#f4f7ff] shadow rounded-lg">
    <el-alert
      class="mb-2"
      v-if="props.msg"
      :title="props.msg"
      :type="props.formStatus"
      :closable="false"
    />
    <div class="flex sm:flex-col">
      <div class="w-3/12 sm:w-full">
        <!-- <div class="flex justify-between items-center mb-9 mt-3">
          <h2 class="text-gray-800 mr-2">录入货品信息</h2>

          <div>
            <ElInput
              class="w-[120px]"
              v-model.trim="quoteOrderCode"
              @keydown.enter.prevent="huoquQuote"
              placeholder="填写报价单,回车搜索"
            >
              <template #append>
                <el-button :icon="Search" @click="huoquQuote" />
              </template>
            </ElInput>
          </div>
        </div> -->

        <el-form :model="modelForm" v-bind="getFormProps()" ref="formRef">
          <!-- <div class="text-right mb-1 flex justify-between">
            <div class="text-sm text-gray-400 truncate w-90%">
              推荐：“{{ presetProductName }}”
            </div>
            <el-button type="primary" text size="small" @click="inValue"
              >填入</el-button
            >
          </div> -->
          <div class="flex items-center w-full mb-4">
            <div class="w-full text-bold flex items-center">
              <div class="text-[24px] flex min-h-[40px] leading-[30px] w-full">
                <div class="w-[80px] flex items-center">货品:</div>
                <span v-if="!editStatus" class="flex items-center w-full">
                  <div
                    class="w-[220px] h-[40px] text-[24px] text-ellipsis overflow-hidden leading-[40px]"
                  >
                    {{ modelForm.finishedProductName ?? '未命名' }}
                  </div>
                  <el-icon
                    class="cursor-pointer text-[18px]"
                    @click="changeEdit()"
                    ><EditPen
                  /></el-icon>
                </span>
                <el-input
                  @keydown.enter="editStatus = false"
                  class="!h-[40px] flex-1"
                  placeholder="请输入货品名称,按回车结束。"
                  v-model="modelForm.finishedProductName"
                  :ref="(el) => (productNameRef = el)"
                  @blur="editStatus = false"
                  v-if="editStatus"
                >
                </el-input>
              </div>
            </div>
          </div>
          <el-alert type="error" :closable="false" size="small" class="!mb-1"
            >提示: 订单可能存在多个货品,可下拉切换</el-alert
          >
          <div class="flex">
            <span class="mt-1 w-70 mb-6">选择原始货品: </span>
            <el-select
              v-model="InputValue"
              class="w-full"
              placeholder="请选择货品"
              :disabled="!props.orderDetail?.orderProds ?? undefined"
              @change="handleSelect"
            >
              <el-option
                v-for="opt in props.orderDetail?.orderProds ?? []"
                :label="opt.thirdLineProdName"
                :value="opt.thirdLineProdName"
              >
              </el-option>
            </el-select>
          </div>
          <!-- <form-item prop="finishedProductName" /> -->

          <form-items excludes="finishedProductName,repeatedFlowOrderNo" />

          <div class="text-red-500 text-[12px] text-center my-2">
            ** 提示: 详细核对备注信息, 不要删除原有,如需更多备注:自行补充即可 **
          </div>
          <div v-if="productRemark.length">
            <div
              v-for="item in productRemark.filter(
                (val) => (val.remark || val.imageRemark) && !val.delete
              )"
              :key="item"
            >
              <div class="flex items-center mt-2">
                <div
                  class="text-[11px] font-normal whitespace-pre !leading-0 mr-2 w-[80px]"
                >
                  <div class="text-overflow">
                    {{ item.widgetName }}
                  </div>
                  <div class="text-overflow">
                    {{ item.attrName }}
                  </div>
                </div>
                <div class="w-[75%] remarktext">
                  <materialremark
                    class="bg-blue-50 w-full"
                    size="small"
                    :autosize="true"
                    :rows="1"
                    :defaultValue="item.remark"
                    width="260"
                    @change="
                      (data) => {
                        item.remark = data
                        item.imageRemark = remarkFormatter(data)
                        remarkProduct(item)
                      }
                    "
                  />
                </div>
              </div>
              <div class="w-full h-[160px] mt-2" v-if="item.imageRemark">
                <el-image
                  class="object-contain w-full h-full"
                  :src="item.imageRemark"
                ></el-image>
              </div>
            </div>
          </div>
          <div v-else>
            <el-empty description="暂无备注" />
          </div>
        </el-form>
      </div>
      <div class="w-9/12 pl-4 sm:w-full sm:pl-0">
        <div class="flex w-full">
          <el-popover
            ref="popoverRef"
            popper-style="--el-popover-padding: 0px"
            trigger="click"
            :width="600"
            placement="right"
          >
            <template #reference>
              <div
                class="space-y-1 w-[66px] h-[66px] rounded-lg flex flex-col justify-center bg-[var(--el-color-primary)] mb-4 mr-4 text-center font-bold text-white cursor-pointer shadow"
              >
                <div>查 找</div>
                <div>货 品</div>
              </div>
            </template>
            <template #default>
              <div class="max-h-[90vh] overflow-y-auto">
                <select-prod
                  @select="selectProduct"
                  :data="props.cates"
                ></select-prod>
              </div>
            </template>
          </el-popover>

          <div class="w-11/12">
            <div class="flex sm:flex-col sm:gap-y-2">
              <div class="flex w-4/12 sm:w-full">
                <span
                  class="mt-1 text-nowrap"
                  >当前系统货品:
                </span>
                <el-select
                  v-model="productOrigin"
                  class="w-full"
                  @change="
                    () => {
                      getProductDetail()
                    }
                  "
                >
                  <el-option
                    v-for="r in recommand"
                    :key="r.finishedProductCode"
                    :label="r.finishedProductName"
                    :value="r.finishedProductCode"
                  />
                </el-select>
                <el-popover
                  ref="popoverRef2"
                  trigger="click"
                  :width="300"
                  placement="right"
                >
                  <template #reference>
                    <el-button class="ml-1">选择部件</el-button>
                  </template>
                  <template #default>
                    <el-tree
                      default-expand-all
                      style="max-width: 300px"
                      :data="widgets"
                      :props="defaultProps"
                    >
                      <template #default="{ node, data }">
                        <div class="flex justify-between w-full">
                          <span>{{ data.label }}</span>
                          <div class="flex items-center">
                            <span
                              class="text-xs text-blue-500 mr-1"
                              v-if="data.flag === 'fromProd'"
                              >配件</span
                            >
                            <el-button
                              size="small"
                              class="ml-1"
                              @click="handleNodeClick(data)"
                              >选择</el-button
                            >
                          </div>
                        </div>
                      </template>
                    </el-tree>
                  </template>
                </el-popover>
              </div>
              <div class="flex w-4/12 sm:w-full">
                <span class="mt-1 text-end w-3/12 text-nowrap">产品搜索: </span>
                <div class="w-3/4 mx-2">
                  <el-input
                    v-model="autoCompleteInput"
                    clearable
                    class="w-full"
                    placeholder="未找到匹配货品,点击搜索"
                    @keydown.enter="handleKeydown"
                  />
                </div>
                <el-button @click="handleKeydown" :loading="loadingQueren">
                  确认
                </el-button>
              </div>

              <div class="w-4/12 ml-2 sm:w-full sm:ml-0">
                <el-input
                  v-model.trim="autoProduction"
                  clearable
                  class="w-[240px]"
                  placeholder="输入商品编码"
                  @keydown.enter="handleKeydownProduction"
                />
              </div>
            </div>
            <div class="flex my-2 justify-between">
              <span class="text-[14px]"
                >基础信息:{{ initProductSimpleInfo }} 货品数量:{{
                  initProductRealNum
                }}
                <el-button
                  size="small"
                  class="ml-4"
                  type="primary"
                  @click="pushValue"
                  ><el-icon><BottomLeft /></el-icon>填充尺寸数量</el-button
                >
              </span>
              <span class="text-red-500 text-[12px]">
                ** 提示:
                左侧货品简略信息,右侧配置产品详情;数据仔细核对后再提交生产,提交后无法修改
                **</span
              >
            </div>
          </div>
        </div>

        <div
          v-if="productDetail"
          v-loading="loading"
          class="col-span-6 border-solid border-gray-200 border rounded p-2 min-h-[600px] bg-white"
        >
          <product
            ref="productRef"
            saveable
            save-prefix="erp-createOrder"
            resetabled
            widget-name-editable
            :key="refresh"
            :default-data="detailDeafult"
            :product-detail="productDetail"
            :regular-attr="wareAttrRelList"
            @attributeChange="attrChange"
            @craft-change="craftChange"
            @remark-change="craftRemark"
          />
        </div>
        <div
          v-else
          class="col-span-6 border-solid border-gray-200 border rounded p-2 min-h-[600px] bg-white"
        >
          <el-empty class="h-[780px]" description="请先选择货品" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import {
  useBottomBar,
  useConfig,
  useFormItem,
  useCreateInstance
} from '@/hooks'
import { FlowAPI, RequestAPI, S3API } from '@api/index'
import {
  ElButton,
  ElDescriptions,
  ElDescriptionsItem,
  ElForm,
  ElFormItem,
  ElMessage,
  ElScrollbar
} from 'element-plus'
import product, {
  getAttrs,
  getShortPath,
  isCraftItem,
  KEY_TYPE_ENUM,
  safeParse
} from '@qiyin/components/productPreview'
import materialremark from '@qiyin/components/remarkImage/index.vue'
import { nestedWidgets } from '@qiyin/utils'
import { omit, uniq } from 'lodash-es'
import { useRequest } from 'vue-request'
import { nextTick, watch, inject, defineEmits } from 'vue'
import qyDialog from '@qiyin/components/qyDialog'
import selectProd from './selectProduct.vue'
import { TRIGGER_SYMBOL } from '@qiyin/components/productPreview/useTrigger'
import { getShortestProduct } from '@qiyin/components/productPreview'
import { useToggle } from '@vueuse/core'
import { emitter } from '../mitt'
import ProdTable from '@/components/prodPreview'
import design from '@/components/designMsg/index.vue'
import to from 'await-to-js'
import { PARAMS_LABEL } from '@qiyin/components/productPreview/constants'
import { DArrowRight, Right, Search } from '@element-plus/icons-vue'

const [triggerCounter, toggle] = useToggle()

provide(TRIGGER_SYMBOL, triggerCounter)

const props = defineProps({
  defaultQuoteOrderCode: {
    type: String,
    default: ''
  },
  childrenArray: {
    type: Array,
    default: () => []
  },
  S3Data: {
    type: Object,
  },
  parentIndex: {
    type: String,
    default: ''
  },
  quoteData: {
    // 外部 报价 数据
    type: Object,
    default: () => ({})
  },
  searchValue: {
    type: String,
    default: ''
  },
  orderDetail: {
    type: Object,
    default: () => ({})
  },
  defaultData: {
    type: Object,
    default: () => ({})
  },
  orderForm: {
    type: Object,
    default: () => ({})
  },
  index: {
    type: String,
    default: 0
  },
  cates: {
    type: Array,
    default: () => []
  },
  msg: {
    type: String,
    default: void 0
  },
  formStatus: {
    type: String,
    defautl: void 0
  },
  tabIndex: {
    type: String,
    default: 0
  },
  show: {
    type: Boolean,
    defautl: false
  },
  copyOrigin: {
    type: Object,
    default: () => ({
      id: 1
    })
  },
  createPro: {
    type: Object,
    default: () => ({})
  }
})

const refresh = ref(false)

const quoteOrderCode = ref(props.defaultQuoteOrderCode)
const initProductSimpleInfo = ref('')
const initProductRealNum = ref('')
const productOrigin = ref('')
const productDetail = ref(null)
const productRef = ref(null)
const productName = ref('')
const autoCompleteInput = ref('')
const autoProduction = ref('')
const InputValue = ref('')
const recommand = ref(null)
const inited = ref(false)
const popoverRef = ref()
const popoverRef2 = ref()
const widgets = ref([])
const loading = ref(false)
const wareAttrRelList = ref([])
const productNameRef = ref(null)

const defaultProps = {
  children: 'children',
  label: 'label'
}

const isSLDisabled = ref(false)
const { run } = useRequest(RequestAPI.getGoodsDetails, { manual: true })
const { run: Ware } = useRequest(S3API.getSellingWareByMatch, { manual: true })
const { configs, mapping, getConfig } = useConfig(2)
const emit = defineEmits(['set-prod', 'updateStatus', 'clearCopy', 'clearQuoteData'])

const editStatus = ref(false)
const orderForm = ref(props.orderForm)
const loadingQueren = ref(false)
const loadingHuoqu = ref(false)
const productRemark = ref([])

const productAttrInfo = ref([])
const createInstance = useCreateInstance()
const isShow = ref(props.show)

const detailDeafult = ref()

// 外部传入 因为新建货品时 没有emitter事件 导致数据丢失
watch(
  () => props.orderForm,
  () => {
    orderForm.value = props.orderForm
  }
)
watch(
  () => props.show,
  () => {
    isShow.value = props.show
  }
)

// 里面货品重重选择后 外面的select记录值删除
watch(
  () => detailDeafult.value,
  () => {
    if (detailDeafult.value === null) {
      emit('set-select', {
        index: props.index,
        select: {}
      })
    }
  }
)

emitter.on('clearAutoProduction', (data) => {
  autoProduction.value = ''
})
emitter.on('flowProductRemark', (data) => {
  modelForm.flowProductRemark = data.flowProductRemark
})


const presetProductName = computed(() => {
  return (
    props.index +
    1 +
    '-' +
    (props.orderDetail?.storeName ?? '？') +
    '-' +
    (props.orderDetail?.openBuyerNick ?? '？') +
    '-' +
    (productDetail?.value?.[0]?.finishedProductName ?? '？') +
    '-' +
    (props.orderDetail?.thirdOrderNo ?? '？')
  )
})

watch(
  () => presetProductName.value,
  () => {
    emit('set-prod', {
      index: props.index,
      productRef: () => productRef.value,
      form: modelForm,
      finishedProductName:productDetail?.value?.[0]?.finishedProductName,
      presetProductName: presetProductName.value,
      quoteOrderCode: quoteOrderCode.value,
      autoProduction: autoProduction.value
    })
  }
)
function changeEdit(params) {
  editStatus.value = true
  nextTick(() => {
    productNameRef.value.focus()
  })
}
function inValue() {
  modelForm.finishedProductName = presetProductName.value
}

onMounted(() => {
  if (props.copyOrigin?.id !== 1) {
    Object.assign(modelForm, props.copyOrigin.form)
    autoProduction.value = props.copyOrigin.autoProduction
    quoteOrderCode.value = props.copyOrigin.quoteOrderCode
    presetProductName.value = props.copyOrigin.presetProductName
    productOrigin.value = props.copyOrigin.productDetail?.prod_name
    if (props.copyOrigin.productDetail) {
      productDetail.value = [props.copyOrigin.productDetail[PARAMS_LABEL.MODEL]]
      detailDeafult.value = props.copyOrigin.productDetail
    }
  }
  emit('set-prod', {
    index: props.index,
    productRef: () => productRef.value,
    form: modelForm,
    presetProductName: presetProductName.value,
    quoteOrderCode: quoteOrderCode.value,
    autoProduction: autoProduction.value
  })
})

const currentProd = computed(() => {
  return (
    props.orderDetail?.orderProds?.find(
      (prod) => prod.thirdLineProdName === productName.value
    ) || productName.value
  )
})

const prodProps = computed(() => {
  if (!currentProd.value || isManualInput()) return {}
  return JSON.parse(currentProd.value?.thirdLineProdProp)
})
const formRef = ref(null)

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  {
    label: '货品名称',
    key: 'finishedProductName',
    type: 'string',
    props: {
      placeholder: '请输入辨识度的货品名称'
    }
    // rules: [
    //   {
    //     asyncValidator: (rule, value) => {
    //       return new Promise((resolve, reject) => {
    //         if (!value) {
    //           // ElMessage.error('请输入货品名称')
    //           reject('请输入辨识度的货品名称')
    //         } else {
    //           resolve()
    //         }
    //       })
    //     },
    //     required: true,
    //     message: '请输入辨识度的货品名称',
    //     trigger: 'change'
    //   }
    // ]
  },
  // {
  //   label: '关联生产单',
  //   key: 'repeatedFlowOrderNo',
  //   type: 'string',
  //   render(h, { modelForm, Component }) {
  //     return (
  //       <div class={'flex w-full '}>
  //         <Component class="w-full mr-2" />
  //         <ElButton type="primary" onClick={huoqu} loading={loadingHuoqu.value}>
  //           获取
  //         </ElButton>
  //       </div>
  //     )
  //   }
  // },
  {
    label: '货品编号',
    key: 'finishedProductCode',
    type: 'string',
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value) {
              // ElMessage.error('请输入货品名称')
              reject('请输入货品编号')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入货品编号',
        trigger: 'change'
      }
    ]
  },
  {
    label: '货品分类',
    key: 'productCateCode',
    type: 'string',
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.productCateCode}
            classs="flex-1"
          ></el-input>
          <el-button
            type="primary"
            onClick={() => {
              modelForm.productCateCode = 'PC-LH'
            }}
          >
            设为礼盒
          </el-button>
        </div>
      )
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value) {
              // ElMessage.error('请输入货品名称')
              reject('请输入货品分类')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入货品分类',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '货品数量',
    key: 'productRealNum',
    type: 'string',
    props: {
      formatter: (val) => {
        return val.replace(/[^0-9]/, '')
      },
      parser: (val) => {
        return val.replace(/[^0-9]/gi, '')
      }
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          console.log('数量', value)
          return new Promise((resolve, reject) => {
            if (!value) {
              // ElMessage.error('请输入货品名称')
              reject('请输入货品数量')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入货品数量',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '基础信息',
    key: 'productSimpleInfo',
    type: 'string',
    
    props: {
      disabled: true
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value) {
              reject('请输入基础信息')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入基础信息',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '材质信息',
    key: 'productSimpleMaterial',
    type: 'string',
    
    props: {
      disabled: true
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value) {
              reject('请输入材质信息')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入材质信息',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '工艺信息',
    key: 'productSimpleCraft',
    
    props: {
      disabled: true
    },
    type: 'string'
  },
  {
    label: '货品备注',
    key: 'flowProductRemark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 4
    },
    value: `客服备注：${props?.orderDetail?.sellerMemo ?? ''}\n买家留言：${
      props?.orderDetail?.buyerMemo ?? ''
    }\n本地备注：${props?.orderDetail?.remark ?? ''}`
  }
])

async function validate() {
  if (props.childrenArray.length) return
  if (
    !modelForm.productSimpleMaterial ||
    !modelForm.productSimpleInfo ||
    !modelForm.productRealNum ||
    !modelForm.productCateCode ||
    !modelForm.finishedProductCode
  ) {
    if (props.parentIndex) {
      emit('updateStatus', {
        index: props.parentIndex,
        status: 'warning'
      })
    }
    emit('updateStatus', {
      index: props.tabIndex,
      status: 'warning',
      text: '请输入完整的信息'
    })
  } else {
    // emit('updateStatus', {index: props.tabIndex, status:'', text: ''})
  }
  await formRef?.value.validate()
  // return valid
}
function clearProduct(index) {
  detailDeafult.value = ''
  productDetail.value = ''
  reset()
    // nextTick(() => {
    //   emit('set-prod', {
    //     index: props.index,
    //     productRef: () => productRef.value,
    //     form: modelForm,
    //     finishedProductName:productDetail?.value?.[0]?.finishedProductName,
    //     presetProductName: presetProductName.value,
    //     quoteOrderCode: quoteOrderCode.value,
    //     autoProduction: autoProduction.value
    //   })
    // })
}
defineExpose({
  clearProduct,
  formRef,
  validate,
  prodution: () => {
    validate()
    return productRef?.value?.getForm({ removeProperty: ['__parent'] })
  },
  modelForm
})

const isManualInput = () => typeof currentProd.value === 'string'

watch(currentProd, async () => {
  if (currentProd.value) {
    const name = isManualInput()
      ? currentProd.value
      : currentProd.value.thirdLineProdName
    await getRecommand(name)
    productOrigin.value = recommand.value[0]?.finishedProductCode || ''
    if (productOrigin.value) await getProductDetail()
  }
})

watch(
  () => props.orderDetail,
  async () => {
    // 输入的数据变化时 初始化数据
    init()
  }
)
async function selectProduct(code) {
  detailDeafult.value = ''
  productDetail.value = ''
  modelForm.quoteOrderCode = ''
  emit('clearQuoteData', props.tabIndex)
  popoverRef.value.hide()
  productOrigin.value = code[0]

  await getProductDetail()
  getRecommand(productDetail.value[0].finishedProductName)
}

function remarkFormatter(v, img = true) {
  if (!v) return
  const match = v.match(/(\[url\:([^\]]+)\])(.*)/)
  if (match) return match[img ? 2 : 3]
  return img ? null : v
}

function handleNodeClick(data) {
  popoverRef2.value.hide()
  productDetail.value = [data.model]
}

// 外面覆盖值
watch(
  () => props.defaultData,
  () => {
    if(props.defaultData && props.defaultData.product) {
      const detail = JSON.parse(props.defaultData.product)
      // console.log({ detail }, props.defaultData)
      modelForm.finishedProductCode = detail.prod_code
      modelForm.productCateCode = props.defaultData.flowProductCate
      detailDeafult.value = detail
      
      productDetail.value = [detail[PARAMS_LABEL.MODEL]]
      // quoteOrderCode.value = ''
      if(props.defaultData.quoteOrderCode) {
        modelForm.quoteOrderCode = props.defaultData.quoteOrderCode
        quoteOrderCode.value = props.defaultData.quoteOrderCode
      }
      if(props.defaultData.sellingWareCode) modelForm.sellingWareCode = props.defaultData.sellingWareCode
    } else {
      // detailDeafult.value = ''
      // productDetail.value = ''
    }
  },
  { immediate: true, deep: true }
)
function pushValue() {
  nextTick(() => {
    // 数量
    productRef.value.setValue(
      `${productDetail.value[0].finishedProductCode}.BA-SL`,
      initProductRealNum.value
    )
    if (!prodProps.value) {
      return
    }
    for (let item in prodProps.value.cusProps) {
      if (item === '尺寸') {
        // 转键值对
        let numData = prodProps.value.cusProps[item]
          .match(/\d+(\.\d+)?/g)
          .reduce(
            (res, item, index) => (
              (res[index][res[index]['label']] = item), res
            ),
            [{ label: 'BA-C' }, { label: 'BA-K' }, { label: 'BA-G' }]
          )

        let unit = prodProps.value.cusProps[item].match(
          /[\u4e00-\u9fa5\a-zA-Z]+/g
        )
          ? prodProps.value.cusProps[item]
              .match(/[\u4e00-\u9fa5\a-zA-Z]+/g)
              .join('')
          : ''

        // numData = [{label:'长',长:'数值'},...] 长宽高
        numData.forEach((val) => {
          val[val.label] =
            unit === 'cm'
              ? val[val.label] * 10
              : unit === 'm'
                ? val[val.label] * 1000
                : val[val.label]

          productRef.value.setValue(
            `${productDetail.value[0].finishedProductCode}.${val.label}`,
            val[val.label]
          )
        })
      }
      if (item === '款数') {
        productRef.value.setValue(
          `${productDetail.value[0].finishedProductCode}.BA-KS`,
          prodProps.value.cusProps[item]
        )
      }
    }
  })
}

function setProductInfo() {
  if (!productDetail.value) return
  modelForm.finishedProductCode = productDetail.value[0].finishedProductCode
  modelForm.productCateCode = productDetail.value[0].productCateCode
  if (!inited.value) {
    modelForm.productRealNum = currentProd.value?.thirdLineProdNum ?? 0
    initProductRealNum.value = currentProd.value?.thirdLineProdNum ?? 0
    modelForm.productSimpleInfo = Object.entries(
      omit(prodProps.value.cusProps, ['材质', '工艺'])
    )
      .map(([key, val]) => `${key}:${val}`)
      .join(',')
    initProductSimpleInfo.value = modelForm.productSimpleInfo
    modelForm.productSimpleMaterial = prodProps.value.cusProps?.['材质']
    modelForm.productSimpleCraft = prodProps.value.cusProps?.['工艺']
  } else {
    productRemark.value = []
    productAttrInfo.value = []

    modelForm.productRealNum =
      productDetail.value[0]?.proprietaryAttrList.filter(
        (val) => val.attrCode === 'BA-SL'
      )[0]?.attrValueDefault

    const [detail] = productDetail.value
    modelForm.productSimpleInfo =
      detail.proprietaryAttrList
        ?.map((attr) => `${attr.attrName}:${attr.attrValueDefault}`)
        .join(',') ?? ''
    modelForm.productSimpleMaterial =
      detail.materialAttrList
        ?.map((attr) => attr.spuVoList.map((spu) => spu.materialSpuName))
        .flat(1)
        .join(',') ?? ''
    modelForm.productSimpleCraft =
      detail.craftAttrList
        ?.map((attr) => attr.craftVoList.map((craft) => craft.effectCraftName))
        .flat(1)
        .join(',') ?? ''
  }
}

async function getProductDetail(runapi) {
  if (!runapi) {
    autoProduction.value = ''
  }
  modelForm.sellingWareCode = ''
  loading.value = true
  // console.log('数据：', props.S3Data)
  const res = await (runapi
    ? Ware({ refSkuIds:  props.S3Data?.refSkuId, refSpuIds: props.S3Data?.refSpuId }) //autoProduction.value })
    : run({ code: productOrigin.value }))
    // console.log('数据：', res)
  if(!res?.data) return  
  if(runapi && res && props.S3Data) {
    let findIndex =  res.data.wareAttrRelList.findIndex(itemR => {
      return itemR.attrCode == 'BA-SL' && !itemR.effectCraftCode
    })
    isSLDisabled.value = findIndex > -1 ? true : false
    if(!isSLDisabled.value) {
      res?.data?.productDetailsVo?.proprietaryAttrList?.forEach(itemM => {
        if(itemM.attrCode == 'BA-SL') itemM.attrValueDefault = (props.S3Data?.num ?? itemM.attrValueDefault).toString()
      })
    }
  }
  if(res?.data?.sellingWareCode) {
    // emit('changeSellingWareCode', res.data.sellingWareCode)
    autoProduction.value = res.data.sellingWareCode
    modelForm.sellingWareCode = res.data?.sellingWareCode
  }
  const allProduct = runapi ? res.data.productDetailsVo : res.data
  wareAttrRelList.value = runapi ? res.data.wareAttrRelList : []
  const nestWidgets = nestedWidgets(
    allProduct?.widgetList || [],
    allProduct.finishedProductCode
  )
  productDetail.value = [
    {
      ...allProduct,
      children: nestWidgets
    }
  ]
  function trans(widget, list = []) {
    const ret = {
      label: widget.finishedProductName,
      code: widget.finishedProductCode,
      model: widget,
      craftAttr: [],
      materialAttr: [],
      children: []
    }
    list.push(ret)

    if (widget.children?.length) {
      widget.children.forEach((i) => trans(i, ret.children))
    }
    from(widget.proprietaryAttrList ?? [], ret.children)
    // getAttrs(ret, widget)
    return list
  }

  function getAttrs(ret, widget) {}

  function from(attrList, list) {
    attrList.forEach((attr) => {
      if (attr.productVoList) {
        attr.productVoList.forEach((prod) => {
          const ret = {
            label: prod.finishedProductName,
            code: prod.finishedProductCode,
            model: prod,
            flag: 'fromProd',
            children: []
          }
          list.push(ret)
          from(prod.proprietaryAttrList ?? [], ret.children)
        })
      }
      if (attr.attrList?.length) {
        from(attr.attrList, list)
      }
    })
  }

  widgets.value = trans(productDetail.value[0])

  nextTick(() => {
    setProductInfo()
    setTimeout(() => {
      emitter.emit('select-product', {
        widgets: widgets.value,
        widgetForms: modelForm
      })
    })

    productRemark.value = []
    productAttrInfo.value = []
  })
  loading.value = false
}

watch(
  () => props.quoteData,
  () => {
    // console.log('props.quoteData', props.quoteData)
    if (props.quoteData && JSON.stringify(props.quoteData) != '{}') {
      let newObj = (modelForm.finishedProductCode = props.quoteData.prod_code)
      modelForm.productCateCode =
        props.quoteData[PARAMS_LABEL.MODEL].productCateCode

      detailDeafult.value = props.quoteData
      productDetail.value = [props.quoteData[PARAMS_LABEL.MODEL]]

      refresh.value = !refresh.value
    }
  },
  {
    immediate: true
  }
)
function getProductInfo() {
  nextTick(() => {
    const res = productRef?.value?.getRawForm()

    let ret = {
      [KEY_TYPE_ENUM.FROM_MK]: [],
      [KEY_TYPE_ENUM.FROM_CRAFT]: []
    }

    function trans(widget) {
      const attrs = [
        ...(widget?.craft_attr ?? []),
        ...(widget?.mate_attr ?? []),
        ...(widget?.own_attr ?? [])
      ]

      from(attrs)

      if (widget.widget_list.length) {
        widget.widget_list.forEach((val) => {
          trans(val)
        })
      }
    }

    function from(attrItemList) {
      attrItemList.forEach((attrItem) => {
        if (
          [KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
            attrItem.attr_type
          )
        ) {
          if (
            attrItem.attr_type === KEY_TYPE_ENUM.FROM_MK ||
            (attrItem.attr_type === KEY_TYPE_ENUM.FROM_CRAFT &&
              attrItem.select_craft_list.length)
          ) {
            ret[attrItem.attr_type].push(attrItem)
            // 来源工艺属性的属性值来源于产品
            attrItem.select_craft_list.forEach((iitem) => {
              if (iitem?.own_attr?.length) {
                iitem.own_attr.forEach((val) => {
                  if (val.attr_type === KEY_TYPE_ENUM.FROM_PRODUCT) {
                    val.select_product_list.forEach((item) => {
                      trans(item)
                    })
                  }
                })
              }
            })
          }
          from([
            ...safeParse(attrItem.mate_attr),
            ...safeParse(attrItem.own_attr),
            ...safeParse(attrItem.required_attr)
          ])
        }

        if (attrItem.select_attr_list.length) {
          from(attrItem.select_attr_list)
        }

        if (attrItem.select_product_list.length) {
          attrItem.select_product_list.forEach((prod) => trans(prod))
        }
      })
    }

    trans(res[0])

    let mate = []
    let craft = []

    ret[KEY_TYPE_ENUM.FROM_CRAFT].forEach((val) => {
      val.select_craft_list.forEach((item) => {
        craft.push({
          imageRemark: remarkFormatter(item.remark),
          remark: item.remark,
          path: getShortPath(item).join('.'),
          attrName: item.effect_craft_name,
          widgetName: getShortestProduct(val).prod_name
        })
      })
    })

    ret[KEY_TYPE_ENUM.FROM_MK].forEach((val) => {
      val.select_sku_list.forEach((item) => {
        mate.push({
          imageRemark: remarkFormatter(item.remark),
          remark: item.remark,
          path: getShortPath(val).join('.'),
          attrName: item.material_spu_name,
          widgetName: getShortestProduct(val).prod_name
        })
      })
      return
    })

    modelForm.productSimpleMaterial = uniq(
      ret['GC-FROM-MK']
        .map((val) => {
          if (val.select_sku_list.length) {
            return val.select_sku_list
              .map(
                (item) => item.material_spu_name + ':' + item.material_sku_name
              )
              .join(',')
          }
        })
        .filter((val) => val)
    ).join(',')

    modelForm.productSimpleCraft = uniq(
      ret['GC-FROM-CRAFT']
        .map((val) => {
          if (val.select_craft_list.length) {
            return val.select_craft_list
              .map((item) => item.effect_craft_name)
              .join(',')
          }
        })
        .filter((val) => val)
    ).join(',')
    modelForm.compCraft = uniq(
      ret['GC-FROM-CRAFT']
        .map((val) => {
          if (val.select_craft_list.length) {
            return val.select_craft_list
              .map((item) => item.effect_craft_name)
              .join(',')
          }
        })
        .filter((val) => val)
    ).join(',')
    productRemark.value = [...safeParse(mate), ...safeParse(craft)].filter(
      (val) => val
    )
    return ret
  })
}

function attrChange(data, attrContent, attrItem) {
  // console.log(1, data, attrContent, attrItem)
  getProductInfo()
 
  
  if (data[0].own_attr.length) {
      if(!props.S3Data) {
         modelForm.productRealNum = (data[0]?.own_attr.filter(
            (val) => val.attr_code === 'BA-SL'
          )[0]?.attr_value)
      } else {
        // console.log((data[0]?.own_attr.filter(
        //     (val) => val.attr_code === 'BA-SL'
        //   )[0]?.attr_value),  props.S3Data.num)
        
        let numberReal = props.S3Data.num
        if(isSLDisabled.value) {      //   禁用
          let number = (data[0]?.own_attr.filter(
            (val) => val.attr_code === 'BA-SL'
          )[0]?.attr_value)?? 1
          modelForm.productRealNum = number * props.S3Data.num
        } else {
            modelForm.productRealNum = (data[0]?.own_attr.filter(
              (val) => val.attr_code === 'BA-SL'
            )[0]?.attr_value) ??numberReal
          
        }
    }
    modelForm.productSimpleInfo =
      data[0].own_attr
        .filter(
          (val) =>
            val.attr_code !== 'BA-SL' &&
            val.attr_type !== KEY_TYPE_ENUM.FROM_PRODUCT
        )
        ?.map((attr) => `${attr.attr_name}:${attr.attr_value}`)
        .join(',') ?? ''
  }
}
function craftChange(data, craftItem, value) {
  getProductInfo()
}

function remarkProduct(item) {
  productRef.value.setValueRemark(item.path, item.remark)
}

function craftRemark(craftItem) {
  getProductInfo()
}

const handleSelect = (item) => {
  productName.value = item
}

const handleKeydown = async () => {
  console.log('handleKeydown')
  detailDeafult.value = null
  productName.value = autoCompleteInput.value
  quoteOrderCode.value = ''
  refresh.value = !refresh.value
}

const handleKeydownProduction = async () => {
  detailDeafult.value = null
  wareAttrRelList.value = []
  // productName.value = autoCompleteInput.value
  await getProductDetail(RequestAPI.getGoodsDetails)
  quoteOrderCode.value = ''
  productOrigin.value = ''

  refresh.value = !refresh.value
}

let hasBeenRun = ref(false)
watch(
  () => props.searchValue,
  async (newValue, oldValue) => {
    if (!hasBeenRun.value && newValue && !productDetail.value) {
      const [autoProd, name] = newValue.split(':')
      autoProduction.value = autoProd
      modelForm.finishedProductName = name

      hasBeenRun.value = true
      if (newValue) {
        await handleKeydownProduction()
      }
    }
  },
  {
    immediate: true
  }
)
async function init() {
  await getConfig()
}

init()

onActivated(() => {
  init()
})

async function getRecommand(name) {
  loadingQueren.value = true
  const [err, res] = await to(RequestAPI.getLikeProduct({ name }))
  if (!err) {
    recommand.value = res.data
  }
  loadingQueren.value = false
}
</script>
<style>
/* .remarktext .input-wrapper .el-textarea__inner{
  background-color: #eff6ff !important;
} */
</style>

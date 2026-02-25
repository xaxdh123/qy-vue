<template>
  <div class="p-1 rounded-t-none bg-[#2289ff16] shadow rounded-lg">
    <el-alert
      class="mb-2 p-1"
      v-if="props.msg"
      :title="props.msg"
      :type="props.formStatus"
      :closable="false"
    />
    <div class="flex flex-col">
      <div class="flex-1 w-min-[400px]">
        <el-form
          :model="modelForm"
          v-bind="getFormProps()"
          size="small"
          ref="formRef"
          class="[&_.el-form-item]:!mb-0 [&_.el-form-item\_\_label]:!mb-0 [&_.el-form-item\_\_label]:!text-[11px] w-full"
          label-position="top"
        >
          <div class="flex items-center w-full mb-1">
            <div class="text-bold flex items-center flex-1">
              <div
                class="text-[20px] flex min-h-[30px] leading-[30px] w-full items-center"
              >
                <div class="w-[80px] flex items-center">
                  <div class="w-[40px] text-[18px]">货品</div>
                  <el-popover
                    content="详细核对备注信息, 不要删除原有,如需更多备注:自行补充即可"
                    placement="top-start"
                    popper-class="!text-red-600"
                    trigger="click"
                  >
                    <template #reference>
                      <el-icon class="cursor-pointer !text-[16px]"
                        ><InfoFilled
                      /></el-icon>
                    </template>
                  </el-popover>
                  ：
                </div>
                <span class="flex items-center flex-1">
                  <div
                    class="flex items-center w-full"
                    style="border-bottom: 1px rgba(64, 158, 255, 0.6) solid"
                  >
                    <div
                      class="flex-1 h-[30px] text-[14px] text-ellipsis overflow-hidden leading-[34px]"
                    >
                      {{ modelForm.finishedProductName ?? '未命名' }}
                    </div>
                    <el-icon
                      class="cursor-pointer text-[16px]"
                      @click="changeEdit()"
                      ><EditPen
                    /></el-icon>
                  </div>

                  <el-popover
                    ref="popoverRef"
                    popper-style="--el-popover-padding: 0px"
                    trigger="click"
                    :width="300"
                    placement="top-start"
                    offset="-100"
                  >
                    <template #reference>
                      <el-button size="small" plain type="primary" class="ml-1"
                        >查找</el-button
                      >
                    </template>
                    <template #default>
                      <div class="h-[70vh] w-full">
                        <div class="flex h-full">
                          <div class="w-[300px] h-full overflow-hidden">
                            <select-prod
                              @select="selectProduct"
                              :data="props.cates"
                            ></select-prod>
                          </div>
                        </div>
                      </div>
                    </template>
                  </el-popover>
                </span>
              </div>
            </div>
            <ElButton
              size="small"
              class="px-[6px] ml-1"
              type="primary"
              plain
              @click="showProductInfo = !showProductInfo"
            >
              <!-- {{ !showProductInfo ? '展开' : '收起' }} -->
                切换
              <el-icon class="ml-0 w-[14px] h-[20px]">
                <CaretTop v-if="!showProductInfo" />
                <CaretBottom v-else />
              </el-icon>
            </ElButton>
          </div>
          <div v-if="!showProductInfo">
            <div class="grid grid-cols-4 pt-2 gap-x-1">
              <!-- <form-items excludes="finishedProductName,repeatedFlowOrderNo" /> -->
              <formItem prop="finishedProductCode" />
              <formItem prop="productCateCode" />
              <formItem prop="productRealNum" />
              <formItem prop="quoteOrderCode" />
              <formItem prop="productSimpleInfo" />
              <formItem prop="productSimpleMaterial" />
              <formItem prop="productSimpleCraft" />
              <formItem prop="sellingWareCode" />
              <formItem prop="flowProductRemark" class="col-span-4" />
            </div>
            <!-- 这里不知道展示什么 ， 正常都是不会出现先隐藏 -->
            <div v-if="productRemark.length && !showProductInfo">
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
                  <div class="remarktext">
                    <materialremark
                      class="bg-blue-50 w-full"
                      size="small"
                      :autosize="true"
                      :rows="1"
                      :inputTypeString="inputTypeString"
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
            <!-- <div v-else class="mb-[6px]">
            <el-empty  class="h-[100px]" image-size="60"  description="暂无备注" />
          </div> -->
          </div>
        </el-form>
      </div>
      <div
        class=" md:pl-0 md:w-full"
        v-show="showProductInfo"
      >
        <div
          v-if="productDetail"
          v-loading="loading"
          class="col-span-6 border-solid border-gray-200 border rounded p-2 bg-white"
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
          class="col-span-6 border-solid border-gray-200 border rounded p-2 h-[240px] bg-white"
        >
          <el-empty class="h-[240px]" description="请先选择货品" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import {
  useFormItem
} from '@qiyin/hooks'
import { RequestAPI, S3API } from '@api/index'
import { ElButton, ElForm  } from 'element-plus'
import {
  EditPen,
  InfoFilled
} from '@element-plus/icons-vue'
import product, {
  getShortPath,
  KEY_TYPE_ENUM,
  safeParse
} from '@qiyin/components/productPreview'
import materialremark from '../components/remarkImage/index.vue'
import { nestedWidgets } from '@qiyin/utils'
import {
  CaretBottom,
  CaretTop
} from '@element-plus/icons-vue'
import { omit, uniq } from 'lodash-es'
import { useRequest } from 'vue-request'
import { nextTick, watch } from 'vue'
import selectProd from './selectProduct.vue'
import { TRIGGER_SYMBOL } from '@qiyin/components/productPreview/useTrigger'
import { getShortestProduct } from '@qiyin/components/productPreview'
import { useToggle } from '@vueuse/core'
import { emitter } from '../mitt'
import to from 'await-to-js'
import { PARAMS_LABEL } from '@qiyin/components/productPreview/constants'
const [triggerCounter, toggle] = useToggle()

provide(TRIGGER_SYMBOL, triggerCounter)

const props = defineProps({
  defaultQuoteOrderCode: {
    type: String,
    default: ''
  },
  showEditStatus: {
    type: Boolean,
    defaultValue: false
  },
  S3Data: {
    type: Object
  },
  childrenArray: {
    type: Array,
    default: () => []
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
const isSLDisabled = ref(false)

const refresh = ref(false)

const showProductInfo = ref(false)

const quoteOrderCode = ref(props.defaultQuoteOrderCode)
const initProductSimpleInfo = ref('')
const inputTypeString = ref('textarea')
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
const { run } = useRequest(RequestAPI.getGoodsDetails, { manual: true })
const { run: Ware } = useRequest(S3API.getSellingWareByMatch, { manual: true })
// const { configs, mapping, getConfig } = useConfig(2)
const emit = defineEmits([
  'set-prod',
  'updateStatus',
  'clearCodeNull',
  'clearQuoteData',
  'clearDetailDeafult'
])

const editStatus = ref(false)
const orderForm = ref(props.orderForm)
const loadingQueren = ref(false)
const productRemark = ref([])

const productAttrInfo = ref([])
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
watch(
  () => props.showEditStatus,
  () => {
    if(props.showEditStatus) showProductInfo.value = true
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
  // editStatus.value = true
  ElMessageBox.prompt('请输入货品名称', '编辑货品名称', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^.{1,50}$/,
    inputErrorMessage: '货品名称长度应在1-50个字符之间',
    inputValue: modelForm.finishedProductName // 设置默认值为当前货品名称或预设名称
  }).then(({ value }) => {
    modelForm.finishedProductName = value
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
    value: props.S3Data?.title,
    props: {
      placeholder: '请输入'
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
  {
    label: '货品编号',
    key: 'finishedProductCode',
    value: props.S3Data?.outerId
      ? !props.S3Data.outerId.startsWith('SW-')
        ? 'SW-' + props.S3Data.outerId
        : props.S3Data.outerId
      : '',
    type: 'string',
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value) {
              // ElMessage.error('请输入货品名称')
              reject('请输入')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入',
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
            size="small"
          ></el-input>
          {/* <el-button
            class="!pr-1 !pl-1"
            type="primary"
            size="small"
            onClick={() => {
              modelForm.productCateCode = 'PC-LH'
            }}
          >
            设为礼盒
          </el-button> */}
        </div>
      )
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!value) {
              // ElMessage.error('请输入货品名称')
              reject('请输入')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入分类',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '货品数量',
    key: 'productRealNum',
    type: 'string',
    value: props.S3Data?.num || '',
    props: {
      formatter: (val) => {
        return val.replace(/[^0-9]/g, '')
      },
      parser: (val) => {
        return val.replace(/[^0-9]/g, '')
      }
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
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
        message: '请输入数量',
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
              reject('请输入基础')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入基础',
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
              reject('请输入材质')
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请输入材质',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '工艺信息',
    key: 'productSimpleCraft',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '报价单号',
    key: 'quoteOrderCode',
    type: 'string',
    value: quoteOrderCode.value
  },
  {
    label: '商品编码',
    key: 'sellingWareCode',
    type: 'string'
  },
  {
    label: `本地备注:(客服备注:${
      props?.orderDetail?.sellerMemo ?? '无；'
    }买家留言:${props?.orderDetail?.buyerMemo ?? '无'})`,
    key: 'flowProductRemark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 5
    },
    render(h, { row }) {
      const pre = () => {
        return `客服备注:${props?.orderDetail?.sellerMemo ?? ''}\n买家留言:${
          props?.orderDetail?.buyerMemo ?? ''
        }\n本地备注:`
      }
      return (
        <div class="flex items-center w-full">
          <materialremark
            rows={3}
            size="small"
            inputTypeString={inputTypeString.value}
            defaultValue={modelForm.flowProductRemark?.replace(pre(), '')}
            onChange={(data) => {
              modelForm.flowProductRemark = pre() + data
            }}
          />
        </div>
      )
    }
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
// 外面覆盖值
watch(
  () => props.defaultData,
  () => {
    // console.log(222, props.defaultData)
    if (props.defaultData && props.defaultData.product) {
      const detail = JSON.parse(props.defaultData.product)
      // console.log({ detail }, props.defaultData)
      modelForm.finishedProductCode = detail.prod_code
      modelForm.productCateCode = props.defaultData.flowProductCate
      detailDeafult.value = detail

      productDetail.value = [detail[PARAMS_LABEL.MODEL]]
      // quoteOrderCode.value = ''
      if (props.defaultData.quoteOrderCode) {
        modelForm.quoteOrderCode = props.defaultData.quoteOrderCode
        quoteOrderCode.value = props.defaultData.quoteOrderCode
      }
      if (props.defaultData.sellingWareCode)
        modelForm.sellingWareCode = props.defaultData.sellingWareCode
    } else {
      // detailDeafult.value = ''
      // productDetail.value = ''
    }
  },
  { immediate: true, deep: true }
)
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
  async (val) => {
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
  const res = await (runapi
    ? Ware({
        refSkuIds: props.S3Data.refSkuId,
        refSpuIds: props.S3Data.refSpuId
      }) //autoProduction.value })
    : run({ code: productOrigin.value }))
  // console.log('数据：', res)
  if (!res?.data) return
  if (runapi && res && props.S3Data) {
    let findIndex = res.data.wareAttrRelList.findIndex((itemR) => {
      return itemR.attrCode == 'BA-SL' && !itemR.effectCraftCode
    })
    isSLDisabled.value = findIndex > -1 ? true : false
    if (!isSLDisabled.value) {
      res?.data?.productDetailsVo?.proprietaryAttrList?.forEach((itemM) => {
        if (itemM.attrCode == 'BA-SL')
          itemM.attrValueDefault = (
            props.S3Data?.num ?? itemM.attrValueDefault
          ).toString()
      })
    }
  }
  if (res?.data?.sellingWareCode) {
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
    if (props.quoteData && JSON.stringify(props.quoteData) != '{}') {
      let newObj = (modelForm.finishedProductCode = props.quoteData.prod_code)
      modelForm.productCateCode =
        props.quoteData[PARAMS_LABEL.MODEL].productCateCode

      detailDeafult.value = props.quoteData
      productDetail.value = [props.quoteData[PARAMS_LABEL.MODEL]]
      refresh.value = !refresh.value
    } else {
      // productDetail.value = ''
      // detailDeafult.value = ''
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
  getProductInfo()
  //  禁用状态不同步
  if (data[0].own_attr.length) {
    if (!props.S3Data) {
      // if (!modelForm.productRealNum)
        modelForm.productRealNum = data[0]?.own_attr.filter(
          (val) => val.attr_code === 'BA-SL'
        )[0]?.attr_value
    } else {
      let numberReal = props.S3Data.num
      if (isSLDisabled.value) {
        //   禁用
        let number =
          data[0]?.own_attr.filter((val) => val.attr_code === 'BA-SL')[0]
            ?.attr_value ?? 1
        modelForm.productRealNum = number * props.S3Data.num
      } else {
        // if (!modelForm.productRealNum)
          modelForm.productRealNum =
            data[0]?.own_attr.filter((val) => val.attr_code === 'BA-SL')[0]
              ?.attr_value ?? numberReal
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
const handleKeydownProduction = async () => {
  detailDeafult.value = null
  wareAttrRelList.value = []
  // productName.value = autoCompleteInput.value
  await getProductDetail(RequestAPI.getGoodsDetails)
  emit('clearDetailDeafult', props.tabIndex)
  quoteOrderCode.value = ''
  productOrigin.value = ''

  refresh.value = !refresh.value
}

let hasBeenRun = ref(false)
watch(
  () => props.searchValue,
  async (newValue, oldValue) => {
    if (!hasBeenRun.value && newValue && !productDetail.value) {
      autoProduction.value = newValue.split(':')[0]
      modelForm.finishedProductName = newValue.split(':')[1]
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
  // await getConfig()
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
<style scoped>
:deep(.el-form .el-form-item__error) {
  top: -13px;
  left: 53px !important;
  transform: translate(0, -50%);
}
.position-container {
  transform: translate(-50%, -50%);
}
</style>

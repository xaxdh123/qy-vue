<template>
  <div class="relative">
    <div v-if="quoteType === '1'" class="md:flex md:flex-row-reverse">
      <div
        class="flex md:flex-col justify-between items-center mobile2XL:flex-col"
      >
        <div class="w-8/12 md:w-full h-[88px] mobile2XL:hidden">
          <div v-show="showDefaultSettings" class="flex space-x-4 p-2">
            <el-form-item
              v-for="config in props.configs"
              :key="config.intermediateBoxCode"
              :label="config.intermediateBoxName"
            >
              <el-input v-model="formParams[config.intermediateBoxCode]" />
            </el-form-item>
            <el-button type="primary" @click="save">保存</el-button>
          </div>
          <div v-show="!showDefaultSettings" class="flex mobile2XL:hidden">
            <div class="flex items-center">
              <customize-count
                :loading
                :recommends
                :pricesheet-list
                @set-new-quote="(num) => setNewQuote(num)"
                @set-new-quote-multiple="
                  (multiples) => emit('system-product-batch-quotes', multiples)
                "
              />
              <region-and-express
                class="ml-1"
                ref="regionAndExpressRef"
                v-model:region="selectedRegion"
                v-model:express="selectedExpress"
                @recalculate-freight="recalculateFreight"
              />
            </div>
          </div>
        </div>
        <div
          class="flex flex-col mobile2XL:hidden md:flex-row-reverse mobile2XL:flex-col-reverse mobile2XL:w-4/12 items-center text-center pl-2 pb-2 md:w-full"
        >
          <el-button
            type="primary"
            class="w-full md:w-auto mobile2XL:!h-16"
            :loading="loading"
            @click="quote"
          >
            <div class="inline-flex mobile2XL:block mobile2XL:space-y-2">
              <div>商品</div>
              <div>报价</div>
            </div>
          </el-button>
          <div class="flex mt-1 md:mt-0">
            <el-button
              text
              class="mobile2XL:hidden"
              type="primary"
              size="small"
              @click="showDefaultSettings = !showDefaultSettings"
              >{{ showDefaultSettings ? '报价' : '切换' }}</el-button
            >
            <share
              :ware="props.ware"
              :quotate-res="quotateRes"
              :product-ref="props.productRef"
            />
            <el-button
              type="success"
              text
              class="!ml-0 mobile2XL:!hidden"
              :disabled="
                !productCaches.filter((i) => i.show).length &&
                !singleProductCaches.filter((i) => i.show).length
              "
              @click="showAdvertising"
              size="small"
              >详情</el-button
            >
            <el-button
              type="primary"
              size="small"
              text
              class="!ml-0"
              @click="handleClear"
              >清空[{{ props.hotkeyClear }}]</el-button
            >
            <el-button
              @click="handleUndo"
              :disabled="productCaches.length === 0"
              class="!ml-0"
              type="warning"
              text
              size="small"
            >
              撤销
            </el-button>
            <el-button
              size="small"
              type="primary"
              text
              class="!ml-0 mobile2XL:!hidden"
              @click="openDialog"
              >批量报价</el-button
            >
          </div>
          <div class="hidden mobile2XL:block">
            <el-button
              link
              type="info"
              size="small"
              class="mb-5"
              @click="moreSettingDialog(formParams)"
              >更多功能</el-button
            >
          </div>
        </div>
      </div>
      <div class="relative w-full h-full">
        <div v-if="quoteDetail">
          <el-segmented
            class="[&_.el-segmented]:!min-h-[26px]"
            v-model="selectQuoteDetail"
            :options="
              quoteDetail.map((i) => ({
                label: i.strategyTreeType,
                value: i
              }))
            "
            block
          >
            <template #default="{ item }">
              <div class="flex text-[0.7rem] flex-col justify-center">
                <div class="flex items-center justify-center">
                  {{ item.label }}(<span>
                    {{
                      quoteDataType === 'qy'
                        ? item.value?.totalPrice
                        : item.value?.priceWithoutTax
                    }}</span
                  >)
                  <div
                    v-if="item.value.isOptimal"
                    class="icon-[bxs--star] ml-1 text-yellow-300 text-md"
                    role="img"
                    aria-hidden="true"
                  ></div>
                </div>
              </div>
            </template>
          </el-segmented>
        </div>
        <el-input
          class="w-full"
          readonly
          v-model="result"
          type="textarea"
          :rows="7"
        />

        <el-button
          class="absolute right-1 hidden mobile2XL:block"
          :class="[quoteDetail && quoteDetail.length ? 'top-9' : 'top-1']"
          circle
          :icon="Tools"
          @click="toolsDialog"
        ></el-button>
        <span
          class="absolute flex mobile2XL:hidden text-blue-600 bg-white/70 underline cursor-pointer bottom-1 right-5 text-xs"
        >
          <span
            class="mr-2"
            @click="setQuoteResult(quoteDataType === 'qy' ? 'diansan' : 'qy')"
          >
            {{ quoteDataType === 'qy' ? '起印格式' : '标准报价结果' }}
          </span>
          <set-quote-template
            :quote-template="quoteTemplate"
            :quote-data-type
            :standard-template="standardTemplate"
            :categories="props.categories"
            :default-template="defaultTemplate"
            :default-standard-template="defaultBaseTemplate"
            @set-template="(val) => (quoteTemplate = val)"
            @set-standard-template="(val) => (standardTemplate = val)"
          />
        </span>
      </div>
    </div>
    <div v-else>
      <el-button type="primary" class="w-full" :loading="loading" @click="quote"
        >商品报价</el-button
      >
    </div>
  </div>
  <div class="justify-between mt-1 hidden mobile2XL:flex">
    <div>
      <el-switch
        :model-value="quoteDataType === 'qy'"
        class="ml-2 self-start"
        inline-prompt
        style="--el-switch-on-color: #13ce66; --el-switch-off-color: #409eff"
        active-text="起印格式"
        inactive-text="标准报价"
        @change="setQuoteResult(quoteDataType === 'qy' ? 'diansan' : 'qy')"
      />
      <customize-count-mini
        :load-nums
        :recommends
        :quote-num-history
        :single-product-caches
        @set-new-quote="(num) => setNewQuote(num)"
        @set-new-quote-multiple="
          (multiples) => emit('system-product-batch-quotes', multiples)
        "
      />
    </div>
    <div>
      <el-button
        @click="handleUndo"
        :disabled="productCaches.length === 0"
        class="!ml-0 w-16 mobile:w-12"
        size="small"
      >
        撤销
      </el-button>
      <el-button
        @click="handleClear"
        size="small"
        class="w-16 mobile:w-14 mobile:!ml-1"
      >
        清空[{{ props.hotkeyClear }}]
      </el-button>
      <el-button
        size="small"
        type="primary"
        class="w-16 mobile:w-14 mobile:!ml-1"
        :disabled="!productCaches.length"
        @click="showAdvertising"
      >
        详情
      </el-button>
      <el-button
        size="small"
        type="primary"
        class="w-16 mobile:w-14 mobile:!ml-1"
        :loading="loading"
        @click="quote"
      >
        报价
      </el-button>
    </div>
  </div>

  <multipleOffers
    v-model="dialogFlag"
    :prod="prodData"
    @close="dialogFlag = false"
  ></multipleOffers>

  <div
    v-if="advertisingFlag"
    class="fixed inset-0 z-50 flex items-center justify-center"
  >
    <div class="relative">
      <img
        class="w-full min-w-[600px] h-[450px] sm:min-w-0"
        @mouseenter="kanguang"
        @mouseleave="kanguang2"
        src="@/assets/images/gg.png"
        alt="广告图片"
      />

      <div class="absolute top-2 right-4 flex items-center text-gray-400">
        {{ time }}秒后自动关闭
        <el-icon
          class="text-white text-2xl cursor-pointer"
          @click="closeAdvertising"
        >
          <Close />
        </el-icon>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx" name="QuoteForm">
import to from 'await-to-js'
import QuoteCachesDialog from './quoteCaches'
import {
  useStorage,
  useDraggable,
  useMagicKeys,
  useLocalStorage
} from '@vueuse/core'
import qwebchannel from '@qiyin/utils/qwebchannel'
import { MaterialAPI, QuoteAPI, GlobalAPI } from '@api/index'
import { nextTick, provide, watch } from 'vue'
import { useClipboard } from '@vueuse/core'
import { useCreateInstance, usePermission, useUserCache } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import useUndoQuote from './useUndoQuote'
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElTag
} from 'element-plus'
import multipleOffers from '../multipleOffers'
import { copy, getSystem } from '@qiyin/utils'
import { cloneDeep, isEqual, uniq } from 'lodash-es'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
import setQuoteTemplate from './template'
import share from './share'
import quoteDetailComp from './quoteCaches/quoteDetail'
import { PARAMS_LABEL } from '@qiyin/components/productPreview/constants'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
import RegionAndExpress from './components/regionAndExpress.vue'
import { Tools } from '@element-plus/icons-vue'
import customizeCount from './components/customizeCount'
import customizeCountMini from './components/customizeCountMini'
import hotkeySetup from './components/hotkeySetup'
const route = useRoute()

const props = defineProps({
  configs: {
    type: Array,
    default: () => []
  },
  productRef: {
    type: Object,
    default: null
  },
  c28: {
    type: Array,
    default: () => []
  },
  hotkey: {
    type: String,
    default: 'F1'
  },
  hotkeyClear: {
    type: String,
    default: 'F4'
  },
  fillQuoteOrderHotkey: {
    type: String,
    default: 'F3'
  },
  configParams: {
    type: Object,
    default: null
  },
  categories: Array,
  ware: Object
})

const quoteType = inject('quoteType')

const createInstance = useCreateInstance()

const emit = defineEmits([
  'clear',
  'loading',
  'set-hotkey',
  'system-product-batch-quotes',
  'quoteDetailSuccess'
])

const formParams = defineModel({})
const code = route.query.code || ''
const defaultFormParams = useLocalStorage(`defaultFormParams-${code}`, {})
const showDefaultSettings = ref(false)
const result = ref('')
const recommends = ref([])
const quoteNums = ref([])
const dialogFlag = ref(false)
const prodData = ref(null)
const loadedQuoteNums = ref([])
const quotateRes = ref()
const quoteDetail = ref([])
const selectQuoteDetail = ref()
const loading = ref(false)
const selectedRegion = ref()
const selectedExpress = ref()
const freight = ref()
const pricesheetList = ref()
const isShowAdvertising = ref(false)
const advertisingFlag = ref(false)
const isSystemProductBatchQuotes = ref(false)
const time = ref(5)
const isQt = ref(false)
/**
 * 多款报价缓存
 */
const productCaches = ref([])
/**
 * 单款报价缓存
 */
const singleProductCaches = ref([])
const estimatedDeliveryTimeRef = ref(null)

const msg = usePopperMessage()

const { hasRole } = usePermission()

const isQuoter = hasRole('quoter') || hasRole('admin')

provide('isQuoter', isQuoter)
provide('isManager', hasRole('manager'))

const defaultTemplate = `$[quoteSnapshotCode] $[name]_$[combType]_$[produceType]
材质：$[mate]
部件：$[widget]
工艺：$[craft]
含税价：$[amount]
数量: $[count]
款数: $[ks]
规格：$[size]$[specParams] $[price] 单价:$[fee] 其他费用:$[otherFee]
-----------------------------------------------
体积：$[volume]
重量：$[weight]
运费: $[freight]
不含税价：$[noTaxAmount]
$[size] $[noTaxPrice] 不含税单价：$[noTaxFee] 其他费用:$[otherFee]
预计$[deliveryTime]天发货`

const defaultBaseTemplate = `$[name]_$[produceType]
材质：$[mate]
工艺：$[craft]
规格：$[size] $[count] $[ks]
总价：$[noTaxAmount]元
重量：$[weight]
报价单号：$[quoteSnapshotCode]
-----------------------------------------------
预计$[deliveryTime]天发货`

const standardTemplate = ref(defaultBaseTemplate)
const quoteTemplate = ref(defaultTemplate)
const quoteDataType = ref('')

const quoteNumHistory = useStorage('quote-num-history', [], localStorage, {
  serializer: {
    read: (v) => (v ? JSON.parse(v) : []),
    write: (v) => JSON.stringify(v)
  }
})

defineExpose({
  clearQuote() {
    handleClearCache()
  },
  setResult(quoteDetail, showSpecPrice, showQuoteSnapshotCode) {
    isSystemProductBatchQuotes.value = true
    quotateRes.value = quoteDetail
    freight.value = ''
    result.value =
      quoteDataType.value === 'qy'
        ? quoteTemplateProcess(quoteDetail, showQuoteSnapshotCode)
        : 标准报价结果(quoteDetail, showSpecPrice, showQuoteSnapshotCode)
    return result.value
  },
  copyResult,
  quote
})

const loadNums = computed(() => {
  return singleProductCaches.value.map((i) => i.num)
})

function copyResult(result) {
  if (quoteDataType.value === 'qy') {
    copy(removeText(result))
  } else {
    copy(
      removeText(
        result
          .split('\n')
          .filter((i) => !i.startsWith('重量'))
          .join('\n')
      )
    )
  }
}

function setLoading(status) {
  loading.value = status
  emit('loading', status)
}

function save() {
  if (Object.keys(formParams.value).length > 0) {
    defaultFormParams.value = { ...formParams.value }
    ElMessage.success('保存成功')
  }
}

watch(
  () => props.configs,
  () => {
    if (Object.keys(defaultFormParams.value).length > 0) {
      Object.assign(formParams.value, defaultFormParams.value)
    } else {
      for (const config of props.configs) {
        formParams.value[config.intermediateBoxCode] =
          config.intermediateBoxValue
      }
    }
  },
  { immediate: true }
)

watch(
  () => props.configParams,
  () => {
    if (props.configParams) {
      Object.assign(formParams.value, props.configParams)
    } // 如果 configParams 变为 null 或 undefined，则回退到使用 configs 的值
    else {
      if (Object.keys(defaultFormParams.value).length > 0) {
        Object.assign(formParams.value, defaultFormParams.value)
      } else {
        for (const config of props.configs) {
          formParams.value[config.intermediateBoxCode] =
            config.intermediateBoxValue
        }
      }
    }
  }
)

watch(result, () => {
  if (!result.value) {
    pricesheetList.value = null
  }
})

watch(selectQuoteDetail, () => {
  if (!selectQuoteDetail.value) {
    return
  }
  resetResultTotalPrice(selectQuoteDetail.value)
  msg('mouse', '复制成功')
})

function handleClearCache() {
  loadedQuoteNums.value = []
  result.value = ''
  recommends.value = getDefaultrecommends(quoteNums.value)
  singleProductCaches.value = []
  productCaches.value = []
  quoteDetail.value = []
}

async function quoteMethod(data) {
  const codeBody = {}
  for (const code of ['strategyCode', 'dotCode', 'expressCode']) {
    if (selectedExpress.value[code]) {
      codeBody[code] = selectedExpress.value[code]
      break
    }
  }
  const rawForm = props.productRef.getForm()
  const isLH = rawForm[0][PARAMS_LABEL.MODEL].productCateCode === 'PC-LH'
  const method = isLH ? QuoteAPI.giftBoxQuote : QuoteAPI.productQuotes
  const [err, res] = await to(method(data))
  if (!err) {
    return res
  } else {
    throw new Error(err)
  }
}

async function fetchQuoteDetailsAndFreight({
  quoteSnapshotCode,
  priceDetail,
  weight
}) {
  const getDetail = QuoteAPI.getProductQuoteDiffResult({
    cacheKey: priceDetail,
    quoteSnapshotCode: quoteSnapshotCode
  })

  let getFreightCall
  if (
    !selectedRegion.value ||
    (!selectedExpress.value?.expressCode &&
      !selectedExpress.value?.dotCode &&
      !selectedExpress.value?.dotCode)
  ) {
    regionAndExpressRef.value?.setNotice(true)
    getFreightCall = Promise.resolve({
      data: 0
    })
  } else {
    getFreightCall =
      Number(weight) > 0
        ? QuoteAPI.getFreight({
            quoteOrderCode: quoteSnapshotCode,
            expressCode: selectedExpress.value?.expressCode || '',
            expressName: selectedExpress.value?.express?.expressName || '',
            networkDotCode: selectedExpress.value?.dotCode || '',
            networkDotName: selectedExpress.value?.dot?.logisticsDotName || '',
            strategyCode: selectedExpress.value?.strategyCode || '',
            strategyName:
              selectedExpress.value?.strategy?.costStrategyName || '',
            weight: weight,
            costDeliveryAreaRel: {
              deliveryAddressId:
                selectedRegion.value[selectedRegion.value.length - 1] || '',
              deliveryAddressName:
                regionAndExpressRef.value?.selectedRegionLabel || ''
            }
          })
        : Promise.resolve({
            data: 0
          })
  }

  const [err, res] = await to(Promise.all([getDetail, getFreightCall]))
  estimatedDeliveryTimeRef.value = res[0].data[0].estimatedDeliveryTime || null

  return {
    quoteDetail: res[0].data,
    freight: res[1].data
  }
}

function quote() {
  isSystemProductBatchQuotes.value = false
  const value = props.productRef.getProductRef().getPropertyAttrInputValue()
  const rows = value?.split(/\r?\n|\r/).map((i) => i.trim()) ?? ''

  if (!rows || rows.length === 1) {
    multipleQuote()
  } else {
    batchQuote(rows)
  }
  // props.productRef.getProductRef().clearPropertyAttrInputValue()
}

function handleUndo() {
  const res = productCaches.value.at(-1).quotateRes
  productCaches.value = productCaches.value.filter((i) => i.quotateRes !== res)
  if (!productCaches.value.length) {
    quoteDetail.value = []
    selectQuoteDetail.value = null
    quotateRes.value = null
    result.value = ''
    return
  }

  quoteDetail.value = productCaches.value.at(-1).quoteDetail
  selectQuoteDetail.value = quoteDetail.value.find((i) => i.isOptimal)
  quotateRes.value = productCaches.value.at(-1).quotateRes
  setQuoteResult(quoteDataType.value)
}

async function batchQuote(rows) {
  if (loading.value) return
  let err, res
  const map = {
    cutLongLayer: 0,
    cutShortLayer: 0,
    cutSpace: 1
  }
  const forms = []
  for (const row of rows) {
    const [form] = props.productRef.getRealForm({
      removeProperty: [PARAMS_LABEL.INITED, PARAMS_LABEL.PARENT]
    })
    const attrValue = row.split('*').map((i) => i.trim())
    form.own_attr.forEach((i, index) => {
      i.attr_value = attrValue[index] ? attrValue[index] : i.attr_value
    })
    forms.push(form)
  }
  let quotes = forms.map((productForm) => {
    return {
      ...productForm,
      ...Object.entries(formParams.value).reduce(
        (acc, cur) => ({
          ...acc,
          [cur[0]]: quoteType === '2' ? map[cur[0]] : cur[1]
        }),
        {}
      )
    }
  })

  setLoading(true)

  quotes.forEach((item) => {
    item.sellingWareName = props.ware.sellingWareName
    item.sellingWareCode = props.ware.sellingWareCode
  })

  if (isQt.value && window.pyBridge) {
    window.pyBridge.on_web_button_clicked(
      JSON.stringify({
        event: 'quoteMethod',
        data: quotes
      })
    )
    productCaches.value.push({
      form: quotes[quotes.length - 1]
    })
    console.log('batchQuote', 'quoteMethod', quotes)
  }
  // console.log('quote', quotes)
  ;[err, res] = await to(
    quoteMethod(
      quotes.map((i) => {
        return pakoEncode(JSON.stringify(i))
      })
    )
  )
  if (!err) {
    quotateRes.value = res.data

    const [detailsErr, detailsRes] = await to(
      fetchQuoteDetailsAndFreight(res.data)
    )
    // console.log(detailsErr, detailsRes)
    if (!detailsErr) {
      quoteDetail.value = detailsRes.quoteDetail
      selectQuoteDetail.value = detailsRes.quoteDetail.find((i) => i.isOptimal)
      freight.value = detailsRes.freight

      ElMessage.success('商品报价成功，报价结果已复制到剪切板')
      setQuoteResult(quoteDataType.value)
      forms.forEach((form) => {
        if (!isQt.value && !window.pyBridge) {
          productCaches.value.push({
            quotateRes: res.data,
            form: form,
            quoteDetail: detailsRes.quoteDetail,
            index:
              (productCaches.value[productCaches.value.length - 1]?.index ??
                0) + 1,
            show: true,
            formatDetail: result.value,
            num: +form.own_attr.find((i) => i.attr_code === 'BA-SL').attr_value
          })
        }
      })

      emit('quoteDetailSuccess', true)
      pricesheetList.value = res.data
    } else {
      if (!detailsRes || !detailsRes.quoteDetail) {
        ElMessage.error('获取详情失败')
      } else if (
        detailsRes.freight === undefined ||
        detailsRes.freight === null
      ) {
        ElMessage.error('获取运费失败')
      } else {
        ElMessage.error('获取运费或详情失败')
      }
    }
  }

  setLoading(false)
  setTimeout(() => {
    props.productRef.getProductRef().propertyAttrInputFocus()
  }, 300)
}

/**
 * 多款报价
 * @param {*} quoteCount
 */
async function multipleQuote() {
  if (loading.value) return
  let err, res
  const map = {
    cutLongLayer: 0,
    cutShortLayer: 0,
    cutSpace: 1
  }
  const [form] = props.productRef.getRealForm({
    removeProperty: [PARAMS_LABEL.INITED, PARAMS_LABEL.PARENT]
  })
  let quotes = [
    ...productCaches.value.filter((i) => i.show !== false).map((i) => i.form),
    form
  ].map((productForm) => {
    return {
      ...productForm,
      ...Object.entries(formParams.value).reduce(
        (acc, cur) => ({
          ...acc,
          [cur[0]]: quoteType === '2' ? map[cur[0]] : cur[1]
        }),
        {}
      )
    }
  })

  quotes = await mergeSameSpecQuote(quotes)

  if (isQt.value && window.pyBridge) {
    window.pyBridge.on_web_button_clicked(
      JSON.stringify({
        event: 'quoteMethod',
        data: quotes
      })
    )
    productCaches.value.push({
      form: quotes[quotes.length - 1]
    })
    console.log('multipleQuote', 'quoteMethod', quotes)
  }

  if (!quotes) return

  setLoading(true)

  quotes.forEach((item) => {
    item.sellingWareName = props.ware.sellingWareName
    item.sellingWareCode = props.ware.sellingWareCode
  })
  // console.log('quote', quotes)
  ;[err, res] = await to(
    quoteMethod(
      quotes.map((i) => {
        return pakoEncode(JSON.stringify(i))
      })
    )
  )
  if (!err) {
    quotateRes.value = res.data

    const [detailsErr, detailsRes] = await to(
      fetchQuoteDetailsAndFreight(res.data)
    )
    console.log(detailsErr, 3321)
    if (!detailsErr) {
      quoteDetail.value = detailsRes.quoteDetail
      selectQuoteDetail.value = detailsRes.quoteDetail.find((i) => i.isOptimal)
      freight.value = detailsRes.freight

      const getAttrValue = (code) => {
        return form.own_attr.find((i) => i.attr_code === code)?.attr_value
      }
      if (quoteType === '2') {
        const detail = `规格：${getAttrValue('BA-C(CM)')}*${getAttrValue(
          'BA-K(CM)'
        )}厘米
              ${getAttrValue('BA-QSSZ')}-${getAttrValue('BA-ZZSSZ')}
              ${getAttrValue('BA-FS')}份 工艺：颜色[
              ${form.craft_attr[0].select_craft_list[0].effect_craft_name}]`
        copyResult(detail)
        const num = 2.5
        const fenshu = Math.ceil(res.data.totalPrice / num)
        const { destroy } = createInstance(
          <qyDialog
            width="500px"
            onCancel={() => destroy()}
            style={{
              '--content-padding': '12px'
            }}
            align-center
            title={`总价${(fenshu * num).toFixed(2)}元`}
            model-value={true}
          >
            <div class="flex items-center justify-between border border-gray-200 border-solid rounded p-3">
              <div>{detail}</div>
              <el-button
                onClick={() => {
                  copyResult(detail)
                }}
              >
                复制
              </el-button>
            </div>

            <div class="mt-4 flex items-center space-x-2 bg-red-100 text-red-500 px-4 py-2 rounded text-xs">
              <span
                class="icon-[material-symbols--info-outline] text-lg"
                role="img"
                aria-hidden="true"
              ></span>
              <span>
                点击上方复制按钮，将产品信息粘贴到订单备注里，若订单没有备注则无法安排哦！
              </span>
            </div>

            <div class="mt-4 space-y-2  rounded p-2 border border-solid border-gray-200">
              <div class="text-center">
                <div class="text-md">
                  拍下面链接,
                  <span class="text-xl font-bold mx-1 text-red-500">
                    {fenshu}
                  </span>
                  份
                </div>
                <a
                  class="text-blue-500 underline text-lg"
                  target="_blank"
                  href={
                    route.query.shop === 'fc'
                      ? 'https://item.taobao.com/item.htm?id=664965299273'
                      : 'https://item.taobao.com/item.htm?id=737791196507'
                  }
                >
                  <span class="break-words">
                    {route.query.shop === 'fc'
                      ? 'https://item.taobao.com/item.htm?id=664965299273'
                      : 'https://item.taobao.com/item.htm?id=737791196507'}
                  </span>
                </a>
              </div>
            </div>
          </qyDialog>
        )
      } else {
        ElMessage.success('商品报价成功，报价结果已复制到剪切板')
        setQuoteResult(quoteDataType.value)
        copyResult(removeText(result.value))
        if (!isQt.value && !window.pyBridge) {
          productCaches.value.push({
            quotateRes: res.data,
            form,
            quoteDetail: detailsRes.quoteDetail,
            index:
              (productCaches.value[productCaches.value.length - 1]?.index ??
                0) + 1,
            show: true,
            formatDetail: result.value,
            num: +getAttrValue('BA-SL')
          })
        }
        emit('quoteDetailSuccess', true)
        pricesheetList.value = res.data
      }
    } else {
      ElMessage.error('获取运费或详情失败')
    }
  }

  setLoading(false)

  setTimeout(() => {
    props.productRef.getProductRef().propertyAttrInputFocus()
  }, 300)
}

/**
 * 单款报价
 * @param {*} quoteCount
 */
async function singleQuote(quoteCount) {
  handleClear()
  if (loading.value) return
  const map = {
    cutLongLayer: 0,
    cutShortLayer: 0,
    cutSpace: 1
  }

  const rawForm = props.productRef.getForm()

  let str = rawForm[0].prod_code + '.BA-SL'
  let num
  rawForm[0].own_attr.forEach((item) => {
    if (item.attr_code === 'BA-SL') {
      num = item.attr_value
    }
  })

  await new Promise((resolve) => setTimeout(resolve, 50))
  const [form] = props.productRef.getRealForm({
    removeProperty: [PARAMS_LABEL.INITED, PARAMS_LABEL.PARENT]
  })

  // 递归修改数量函数
  const updateQuoteCount = (ownAttr, count) => {
    ownAttr.forEach((attr) => {
      // 修改当前属性的BA-SL值
      if (attr.attr_code === 'BA-SL') {
        attr.attr_value = count
      }

      // 如果attr_type是GC-FROM-PRODUCT，则需要处理其select_product_list
      if (
        attr.attr_type === 'GC-FROM-PRODUCT' &&
        attr.select_product_list &&
        Array.isArray(attr.select_product_list)
      ) {
        attr.select_product_list.forEach((product) => {
          if (product.own_attr && Array.isArray(product.own_attr)) {
            // 递归处理配件的own_attr
            updateQuoteCount(product.own_attr, count)
          }
        })
      }
    })
  }

  // 调用递归函数更新数量
  updateQuoteCount(form.own_attr, quoteCount)

  // const BASLAttr = form.own_attr.find((attr) => attr.attr_code === 'BA-SL')
  // BASLAttr.attr_value = quoteCount

  const quotes = [form].map((productForm) => {
    return {
      ...productForm,
      ...Object.entries(formParams.value).reduce(
        (acc, cur) => ({
          ...acc,
          [cur[0]]: quoteType === '2' ? map[cur[0]] : cur[1]
        }),
        {}
      )
    }
  })

  quotes.map((item) => {
    item.sellingWareName = props.ware.sellingWareName
    item.sellingWareCode = props.ware.sellingWareCode
  })

  // if (isQt.value && window.pyBridge) {
  //   window.pyBridge.on_web_button_clicked(
  //     JSON.stringify({
  //       event: 'quoteMethod',
  //       data: quotes
  //     })
  //   )
  //   console.log(111111, 'quoteMethod', quotes)
  //   return
  // }

  setLoading(true)
  setTimeout(() => {
    props.productRef.setValue(str, num)
  }, 100)
  console.log(quotes)
  const [err, res] = await to(
    quoteMethod(
      quotes.map((i) => {
        return pakoEncode(JSON.stringify(i))
      })
    )
  )
  // console.log(123132213, res)

  if (!err) {
    let weight = res.data.weight
    let quoteSnapshotCode = res.data.quoteSnapshotCode
    let getFreightCall
    if (
      !selectedRegion.value ||
      (!selectedExpress.value?.expressCode &&
        !selectedExpress.value?.dotCode &&
        !selectedExpress.value?.dotCode)
    ) {
      regionAndExpressRef.value?.setNotice(true)
      getFreightCall = Promise.resolve({
        data: 0
      })
    } else {
      regionAndExpressRef.value?.setNotice(false)
      getFreightCall =
        Number(weight) > 0
          ? QuoteAPI.getFreight({
              quoteOrderCode: quoteSnapshotCode,
              expressCode: selectedExpress.value?.expressCode || '',
              expressName: selectedExpress.value?.express?.expressName || '',
              networkDotCode: selectedExpress.value?.dotCode || '',
              networkDotName:
                selectedExpress.value?.dot?.logisticsDotName || '',
              strategyCode: selectedExpress.value?.strategyCode || '',
              strategyName:
                selectedExpress.value?.strategy?.costStrategyName || '',
              weight: weight,
              costDeliveryAreaRel: {
                deliveryAddressId:
                  selectedRegion.value[selectedRegion.value.length - 1] || '',
                deliveryAddressName:
                  regionAndExpressRef.value?.selectedRegionLabel || ''
              }
            })
          : Promise.resolve({
              data: 0
            })
    }

    const [err1, res1] = await to(getFreightCall)
    if (!err1) {
      freight.value = res1.data
    }

    productCaches.value = []
    ElMessage.success('商品报价成功，报价结果已复制到剪切板')
    pricesheetList.value = res.data
    copyResult(res.data.priceDetail)
    quotateRes.value = res.data
    const formatDetail =
      quoteDataType.value === 'qy'
        ? quoteTemplateProcess(res.data)
        : 标准报价结果(res.data)

    const cache = {
      raw: cloneDeep(rawForm[0]),
      quotateRes: res.data,
      form,
      show: true,
      num: +quoteCount,
      formatDetail
    }
    cache.raw.own_attr.forEach((item) => {
      if (item.attr_code === 'BA-SL') {
        item.attr_value = res.data.priceNum
      }
    })

    singleProductCaches.value.push(cache)

    result.value = formatDetail

    const index = recommends.value.findIndex((i) => i.num === quoteCount)

    const row = {
      raw: rawForm[0],
      quotateRes: res.data,
      form,
      show: true,
      num: +quoteCount,
      formatDetail
    }
    if (index <= -1) {
      recommends.value.push(row)
    } else {
      recommends.value[index] = row
    }
  }

  setLoading(false)
}

async function mergeSameSpecQuote(quotes) {
  if (quotes.length === 1) return quotes
  const formatAttr = (attr) => `${attr.attr_name}:${attr.attr_value}`
  const filterKS = (ownAttrs) =>
    ownAttrs.filter((attr) => attr.attr_code !== 'BA-KS')
  const lastQuote = quotes[quotes.length - 1]

  const lastQuoteSpec = filterKS(lastQuote.own_attr).map(formatAttr)

  const index = quotes.slice(0, -1).findIndex((quote) => {
    const quoteSpec = filterKS(quote.own_attr).map(formatAttr)

    return isEqual(quoteSpec, lastQuoteSpec)
  })
  if (index <= -1) return quotes

  try {
    await ElMessageBox({
      title: '有相同规格报价',
      message: (
        <div>
          <div>
            <div>当前报价</div>
            <div class="bg-blue-100 text-blue-400 px-2 py-0.5 rounded text-xs">
              {lastQuote.own_attr.map(formatAttr).join(' | ')}
            </div>
          </div>
          <div class="mt-2">
            <div>相同规格报价</div>
            <div class="bg-blue-100 text-blue-400 px-2 py-0.5 rounded text-xs">
              {quotes[index].own_attr.map(formatAttr).join(' | ')}
            </div>
          </div>
        </div>
      ),
      showCancelButton: true,
      confirmButtonText: '合并款数报价',
      cancelButtonText: '取消报价',
      beforeClose: (action, instance, done) => {
        if (action === 'confirm') {
          done()
        } else {
          done()
          throw new Error()
        }
      }
    })
  } catch (err) {
    return false
  }

  const lastQuoteKS = lastQuote.own_attr.find(
    (attr) => attr.attr_code === 'BA-KS'
  )
  const quoteKS = quotes[index].own_attr.find(
    (attr) => attr.attr_code === 'BA-KS'
  )

  lastQuoteKS.attr_value = +lastQuoteKS.attr_value + +quoteKS.attr_value

  productCaches.value = productCaches.value.filter(
    (i) => !isEqual(filterKS(i.form.own_attr), filterKS(quotes[index].own_attr))
  )
  quotes.splice(index, 1)
  return quotes
}

function handleDeleteProduct(index) {
  ElMessageBox.confirm('确认删除该缓存商品吗?', '警告', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const p = productCaches.value.find((i) => i.index === index)
    p.show = false
    ElMessage.success('删除成功')
  })
}

function showCacheDialog() {
  createInstance((destroy) => {
    return (
      <QuoteCachesDialog
        product-caches={
          productCaches.value.length
            ? productCaches.value
            : singleProductCaches.value
        }
        strategy-type-name={selectQuoteDetail.value?.strategyTreeType}
        strategy-type-code={selectQuoteDetail.value?.strategyTreeTypeCode}
        open
        onClose={() => {
          destroy()
        }}
        onDeleteProduct={handleDeleteProduct}
      />
    )
  })
}
let countDown = null
const showAdvertising = () => {
  if (isShowAdvertising.value) {
    advertisingFlag.value = true
    time.value--
    countDown = setInterval(() => {
      time.value--
      if (time.value == 0) {
        clearInterval(countDown)
        advertisingFlag.value = false
        showCacheDialog()
        time.value = 5
      }
    }, 1000)
  } else {
    showCacheDialog()
  }
}
const closeAdvertising = () => {
  advertisingFlag.value = false
  clearInterval(countDown)
  if (time.value != 5) {
    showCacheDialog()
  }
  time.value = 5
}
const kanguang = () => {
  clearInterval(countDown)
}
const kanguang2 = () => {
  countDown = setInterval(() => {
    time.value--
    if (time.value == 0) {
      clearInterval(countDown)
      advertisingFlag.value = false
      showCacheDialog()
      time.value = 5
    }
  }, 1000)
}
async function syncTemplate() {
  let err, res
  ;[err, res] = await to(
    QuoteAPI.getUserCommodity({
      key: `templateCache:${route.query.code}`
    })
  )
  if (!err && res.data.length) {
    quoteTemplate.value = res.data[0].sellingWareCateName
  }

  ;[err, res] = await to(
    QuoteAPI.getUserCommodity({
      key: `standardTemplateCache:${route.query.code}`
    })
  )
  if (!err && res.data.length) {
    standardTemplate.value = res.data[0].sellingWareCateName
  }
}

const regionAndExpressRef = ref()

function handleClear() {
  emit('quoteDetailSuccess', false)
  emit('clear')
  quoteNumHistory.value = []
  productCaches.value = []
  loadedQuoteNums.value = []
  singleProductCaches.value = []
  result.value = ''
  quoteDetail.value = null
  pricesheetList.value = null
}

// 添加重新计算运费的方法
async function recalculateFreight() {
  if (!quotateRes.value || !quotateRes.value.quoteSnapshotCode) {
    ElMessage.warning('请先进行商品报价')
    return
  }

  if (!selectedRegion.value || selectedRegion.value.length === 0) {
    ElMessage.warning('请先选择区域')
    regionAndExpressRef.value?.setNotice(true)
    return
  }

  if (!selectedExpress.value || !selectedExpress.value.expressCode) {
    ElMessage.warning('请先选择快递')
    regionAndExpressRef.value?.setNotice(true)
    return
  }

  try {
    loading.value = true
    const { quoteDetail: newQuoteDetail, freight: newFreight } =
      await fetchQuoteDetailsAndFreight(quotateRes.value)
    // 更新运费和报价详情
    quoteDetail.value = newQuoteDetail
    selectQuoteDetail.value = newQuoteDetail.find((i) => i.isOptimal)
    freight.value = newFreight

    // 更新显示结果
    setQuoteResult(quoteDataType.value)
    ElMessage.success('运费计算成功')
    regionAndExpressRef.value?.setNotice(false)
  } catch (error) {
    console.error('重新计算运费失败:', error)
    ElMessage.error('重新计算运费失败')
  } finally {
    loading.value = false
  }
}
const setResult = (val) => {
  result.value = val
  // copyResult(removeText(val))
}
async function init() {
  syncTemplate()
  let err, res
  ;[err, res] = await to(GlobalAPI.getGlobalList([66]))
  if (!err) {
    quoteNums.value = res.data.map((i) => i.globalValue)
    recommends.value = getDefaultrecommends(quoteNums.value)
  }
  ;[err, res] = await to(
    QuoteAPI.getUserCommodity({
      key: 'quoteDataList'
    })
  )
  if (!err) {
    quoteDataType.value =
      res.data.find((i) => true)?.sellingWareCateName ?? 'diansan'
  }
  if (window.QObject) {
    isQt.value = true
    if (isQt.value) {
      new QWebChannel(qt.webChannelTransport, function (channel) {
        // 获取Python端注册的名为 'pyBridge' 的对象
        window.pyBridge = channel.objects.pyBridge
        window.quoteMethod = quote
        window.isQt = isQt.value
        window.setQuoteResult = setResult
        // 找到按钮并添加点击事件监听器
      })
    }
  } else {
    isQt.value = false
  }
}

init()

function removeText(text) {
  const split = text.split('\n')
  const index = split.findIndex((i) => i.match(/\-{6,}/))
  return split.slice(0, index).join('\n')
}

function getDefaultrecommends(nums) {
  nums = Array.isArray(nums) ? nums : [nums]
  return nums.map((num) => ({
    raw: null,
    quotateRes: null,
    form: null,
    show: true,
    num,
    formatDetail: ''
  }))
}

function moreSettingDialog(formParams) {
  console.log('formParams', formParams)
  const { destroy } = createInstance(
    <qyDialog
      title="更多操作"
      model-value={true}
      layout={false}
      append-to-body
      align-center
      width="90vw"
      onCancel={() => destroy()}
    >
      <div>
        <div>
          {/* <h2>配置</h2> */}
          {props.configs.map((config) => {
            return (
              <ElFormItem
                label-width="80px"
                key={config.intermediateBoxCode}
                label={config.intermediateBoxName}
              >
                <ElInput
                  modelValue={formParams.value[config.intermediateBoxCode]}
                  onInput={(val) => {
                    formParams.value[config.intermediateBoxCode] = val
                  }}
                />
              </ElFormItem>
            )
          })}
        </div>
        <div>
          {/* <h2>操作</h2> */}
          <div class={'flex justify-end'}>
            <ElButton
              onClick={() => {
                save()
                destroy()
              }}
            >
              保存
            </ElButton>
            <ElButton
              onClick={() => {
                handleShare()
                destroy()
              }}
            >
              分享
            </ElButton>
            <ElButton
              onClick={() => {
                createDetailDialog()
              }}
            >
              报价详情
            </ElButton>
          </div>
        </div>
      </div>
    </qyDialog>
  )

  function createDetailDialog() {
    const { destroy } = createInstance(
      <qyDialog
        title="报价详情"
        model-value={true}
        layout={false}
        top="25px"
        append-to-body
        show-fullscreen
        align-center
        width="90vw"
        onCancel={() => destroy()}
      >
        <div>
          {[...singleProductCaches.value, ...productCaches.value].map((i) => {
            return (
              <ElButton
                onClick={() => {
                  createInstance((d) => (
                    <quoteDetailComp
                      open
                      quotateRes={i.quotateRes}
                      onClose={() => d()}
                    />
                  ))
                }}
              >
                {i.num}个
              </ElButton>
            )
          })}
        </div>
      </qyDialog>
    )
  }
}

async function setQuoteResult(type) {
  quoteDataType.value = type
  const [err, res] = await to(
    QuoteAPI.cacheUserCommodity({
      key: 'quoteDataList',
      cacheList: [
        {
          sellingWareCateCode: route.query.code,
          sellingWareCateName: type
        }
      ]
    })
  )
  if (quoteDataType.value === 'qy') {
    result.value = quoteTemplateProcess(quotateRes.value)
  } else {
    try {
      result.value = 标准报价结果(quotateRes.value)
    } catch (e) {
      console.log(e)
      result.value = ''
    }
  }
  copyResult(result.value)
}

function resetResultTotalPrice(data) {
  data = {
    ...data,
    produceType: data.strategyTreeType,
    priceDetail: data.priceDetail ?? data.resultInfo
  }
  if (quoteDataType.value === 'qy') {
    result.value = quoteTemplateProcess(data)
  } else {
    try {
      result.value = 标准报价结果({
        ...data,
        fromProductVOS: quotateRes.value.fromProductVOS ?? []
      })
    } catch (e) {
      console.log(e)
      result.value = ''
    }
  }
  copyResult(removeText(result.value))
}

function hotkeySetupHandler() {
  createInstance((destroy) => {
    return (
      <hotkeySetup
        hotkey={props.hotkey}
        hotkeyClear={props.hotkeyClear}
        fillQuoteOrderHotkey={props.fillQuoteOrderHotkey}
        onCancel={() => destroy()}
        onSet={(key) => {
          emit('set-hotkey', key)
          destroy()
        }}
      />
    )
  })
}

function toolsDialog() {
  createInstance((destroy) => {
    return (
      <qyDialog title="更多设置" layout={false}>
        <div class="flex flex-col space-y-1 [&_.el-button]:!ml-0">
          <setQuoteTemplate
            categories={props.categories}
            onSetTemplate={(val) => (quoteTemplate.value = val)}
            quoteTemplate={quoteTemplate.value}
            quoteDataType={quoteDataType.value}
            defaultTemplate={defaultTemplate}
            standardTemplate={standardTemplate.value}
            defaultStandardTemplate={defaultBaseTemplate}
            onSetStandardTemplate={(val) => (standardTemplate.value = val)}
            class="cursor-pointer hover:bg-blue-100 hover:border-blue-200 font-[500] hover:text-blue-500 text-center border border-solid border-gray-300 rounded h-8 flex justify-center items-center"
          />
          <ElButton>批量报价</ElButton>
          <ElButton onClick={hotkeySetupHandler}>修改热键</ElButton>
          <ElButton
            onClick={() => {
              handleShare()
            }}
          >
            分享
          </ElButton>
          <ElButton
            onClick={() => {
              searchDetail()
            }}
          >
            转换
          </ElButton>
          <ElButton
            onClick={() => {
              moreSettingDialog(formParams)
            }}
          >
            更多功能
          </ElButton>
          <RegionAndExpress
            region={selectedRegion.value}
            onUpdate:region={(val) => (selectedRegion.value = val)}
            express={selectedExpress.value}
            onUpdate:express={(val) => (selectedExpress.value = val)}
          />
        </div>
      </qyDialog>
    )
  })
}

async function setNewQuote(num) {
  if (!num) return ElMessage.error('请输入数量')
  const item = singleProductCaches.value.find((i) => +i.num === +num)
  if (item) {
    quotateRes.value = item.quotateRes
    result.value = quoteTemplateProcess(item.quotateRes)
  } else {
    singleQuote(num)
  }
  quoteDetail.value = null
  quoteNumHistory.value = quoteNumHistory.value.filter((i) => i !== num)
  quoteNumHistory.value.unshift(num)
}

function quoteTemplateProcess(data, showQuoteSnapshotCode = true) {
  const {
    priceDetail,
    eachSizePrice,
    quoteSnapshotCode,
    totalPrice,
    priceWithoutTax,
    weight,
    volume,
    produceType,
    combType,
    craftShowPriceList
  } = data
  // 动态获取 delivery time：优先用 data 里的，没有就用 ref 的当前值
  const estimatedDeliveryTime =
    'estimatedDeliveryTime' in data
      ? data.estimatedDeliveryTime
      : estimatedDeliveryTimeRef.value
  const priceDetailLines = priceDetail.split('\n')

  const craftRule =
    props.c28
      ?.find((item) => item.globalKey === 'GC-CRAFT-RULE')
      ?.globalValue.split(',') ?? []

  // 提取所有材质
  function extractMaterials(form) {
    const materials = []

    function traverseForm(node, callback) {
      if (node.widget_list?.length) {
        for (const widget of node.widget_list) {
          traverseForm(widget, callback)
        }
      }
      callback(node)
    }

    traverseForm(form, (widget) => {
      materials.push(
        ...widget.mate_attr
          .map((mate) =>
            mate.select_sku_list.map((sku) => sku.material_sku_name)
          )
          .flat(1)
      )
    })

    return uniq(materials)
  }

  // 计算单价
  function calculateUnitPrice(sizeData, index, isPriceWithTax = true) {
    const priceField = isPriceWithTax ? 'price' : 'noTaxPrice'
    const paramName = `${isPriceWithTax ? 'fee' : 'noTaxFee'}${
      index === 0 ? '' : index
    }`

    let totalPrice = 0
    let count = 0
    let kind = 0

    sizeData.forEach((item) => {
      if (item[0] === priceField) totalPrice = item[1]
      if (item[0] === 'BA-KS') count = item[1]
      if (item[0] === 'BA-SL') kind = item[1]
    })

    // 计算对应规格的其他费用总和
    let otherFeesTotal = 0
    if (craftShowPriceList && craftShowPriceList[index]) {
      const craftShowPrice = craftShowPriceList[index].craftShowPrice
      if (craftShowPrice) {
        Object.values(craftShowPrice).forEach((price) => {
          otherFeesTotal += parseFloat(price) || 0
        })
      }
    }

    // 从总价中减去其他费用
    const adjustedPrice = totalPrice - otherFeesTotal

    return {
      [paramName]: (adjustedPrice / count / kind).toFixed(3) + '元/个'
    }
  }

  // 处理模板格式，复制每个包含尺寸和价格的行
  function processTemplateFormat() {
    let formatLines = quoteTemplate.value.split('\n')

    for (let i = 0; i < formatLines.length; i++) {
      const line = formatLines[i]
      const hasSizeOrPriceVars = [
        '$[size]',
        '$[price]',
        '$[fee]',
        '$[noTaxFee]',
        '$[noTaxPrice]',
        '$[ks]',
        '$[count]',
        '$[specParams]',
        '$[otherFee]'
      ].some((variable) => line.includes(variable))

      if (hasSizeOrPriceVars) {
        // 为每个尺寸价格复制一行
        for (let j = 0; j < eachSizePrice.length - 1; j++) {
          let newLine = line
          // 替换所有匹配的变量，确保每个都递增
          newLine = newLine.replace(/\$\[size\]/g, `$[size${j + 1}]`)
          newLine = newLine.replace(/\$\[price\]/g, `$[price${j + 1}]`)
          newLine = newLine.replace(/\$\[fee\]/g, `$[fee${j + 1}]`)
          newLine = newLine.replace(/\$\[noTaxFee\]/g, `$[noTaxFee${j + 1}]`)
          newLine = newLine.replace(
            /\$\[noTaxPrice\]/g,
            `$[noTaxPrice${j + 1}]`
          )
          newLine = newLine.replace(/\$\[ks\]/g, `$[ks${j + 1}]`)
          newLine = newLine.replace(/\$\[count\]/g, `$[count${j + 1}]`)
          newLine = newLine.replace(
            /\$\[specParams\]/g,
            `$[specParams${j + 1}]`
          )
          newLine = newLine.replace(/\$\[otherFee\]/g, `$[otherFee${j + 1}]`)

          if (newLine.match(/\$\[size(.*)\]/)) {
            newLine = newLine.replace('规格：', '　　　')
          }
          formatLines.splice(i + 1, 0, newLine)
          i++
        }
      }
    }

    return formatLines.join('\n')
  }

  // 提取参数进行替换
  function extractReplacementParams(hasSpecParams) {
    const [form] = props.productRef.getRealForm()

    // 记录每列最大长度
    let maxSizeLength = 0
    let maxPriceLength = 0
    let maxNoTaxPriceLength = 0
    let maxSizeSpecParamsLength = 0 // 新增：记录size+specParams的最大长度

    // 提取工艺
    const craftsLine = priceDetailLines.find((line) => line.includes('工艺：'))
    const crafts = craftsLine
      ? craftsLine
          .split('工艺：')[1]
          .split(',')
          .filter((craft) => !craftRule.includes(craft))
      : []

    // 查找部件、材质和名称
    const materialsLine = priceDetailLines.find((line) =>
      line.includes('材质：')
    )
    const widgetLine = priceDetailLines.filter((line) =>
      line.includes('部件：')
    )

    // 构建基础参数
    const params = {
      name:
        priceDetailLines.find((line) => line.includes(form.prod_name)) ??
        priceDetailLines[1],
      mate: extractMaterials(form).join(','),
      craft: uniq(crafts).join(','),
      combType,
      produceType,
      deliveryTime: estimatedDeliveryTime ?? 0,
      quoteSnapshotCode: quoteSnapshotCode ?? '',
      amount: totalPrice,
      noTaxAmount: priceWithoutTax,
      weight,
      volume,
      ym: materialsLine ? materialsLine.split('_')[1] : '',
      ps: materialsLine ? materialsLine.split('_')[2] : '',
      widget: widgetLine.length
        ? widgetLine
            .map((i, index) => {
              if (index > 0) {
                i = `           ${i}`
              }
              return i.replace('部件：', '') ?? ''
            })
            .join('\n')
        : '',
      freight: freight.value
        ? isNaN(freight.value)
          ? freight.value
          : (freight.value / 100).toFixed(2) + '元'
        : freight.value
    }

    // 处理 craftShowPriceList 作为其他费用
    function processCraftShowPriceList() {
      if (!craftShowPriceList || craftShowPriceList.length === 0) {
        return ''
      }

      // 处理所有规格的其他费用
      return craftShowPriceList
        .map((item, index) => {
          const craftShowPrice = item.craftShowPrice
          if (!craftShowPrice) return ''

          const craftPrices = Object.entries(craftShowPrice)
            .map(([craftName, price]) => `${craftName}(${price}元)`)
            .join(', ')

          return craftPrices
        })
        .filter(Boolean)
        .join('\n')
    }

    // 添加其他费用参数
    params.otherFee = processCraftShowPriceList()

    // 先遍历一遍获取最大长度
    const sizeParams = {}
    const priceParams = {}
    const noTaxPriceParams = {}
    const specParamsObj = {}

    eachSizePrice.forEach((sizeData, index) => {
      // 获取size值
      const paramName = `size${index === 0 ? '' : index}`
      const specParamName = `specParams${index === 0 ? '' : index}`
      const sizeValues = sizeData
        .filter(
          (item) =>
            item[0].startsWith('BA-') &&
            item[1] &&
            !['BA-SL', 'BA-KS'].includes(item[0])
        )
        .map((item) => {
          const currentIndex = sizeData.findIndex((k) => k[0] === item[0])
          const slIndex = sizeData.findIndex((item) => item[0] === 'BA-SL')
          if (currentIndex < slIndex - 1) {
            return item[1]
          } else return item[1] + item[2]
        })
        .join('*')

      // 获取specParams值
      const specParamsValue =
        '(' +
        sizeData
          .filter(
            (item) =>
              item[0].startsWith('BA-') &&
              item[1] &&
              !['BA-SL', 'BA-KS'].includes(item[0])
          )
          .map((item) => {
            const currentIndex = sizeData.findIndex((k) => k[0] === item[0])
            const slIndex = sizeData.findIndex((item) => item[0] === 'BA-SL')
            if (currentIndex <= slIndex - 1) {
              return item[3]
            }
          })
          .filter(Boolean)
          .join('*') +
        ')'

      // 获取价格值
      const priceValue = sizeData
        .filter((item) => item[0] === 'price' && item[1])
        .map((item) => item[1] + item[2])
        .join('')

      // 获取不含税价格值
      const noTaxPriceValue = sizeData
        .filter((item) => item[0] === 'noTaxPrice' && item[1])
        .map((item) => item[1] + item[2])
        .join('')

      sizeParams[paramName] = sizeValues
      specParamsObj[specParamName] = specParamsValue
      priceParams[`price${index === 0 ? '' : index}`] = priceValue
      noTaxPriceParams[`noTaxPrice${index === 0 ? '' : index}`] =
        noTaxPriceValue

      // 更新最大长度
      maxSizeLength = Math.max(maxSizeLength, sizeValues.length)
      maxPriceLength = Math.max(maxPriceLength, priceValue.length)
      maxNoTaxPriceLength = Math.max(
        maxNoTaxPriceLength,
        noTaxPriceValue.length
      )
      // 计算size+specParams的总长度
      maxSizeSpecParamsLength = Math.max(
        maxSizeSpecParamsLength,
        sizeValues.length + specParamsValue.length
      )
    })

    // 添加尺寸参数，应用制表符对齐
    eachSizePrice.forEach((sizeData, index) => {
      // 为size和价格添加制表符对齐
      const sizeKey = `size${index === 0 ? '' : index}`
      const specParamsKey = `specParams${index === 0 ? '' : index}`
      const priceKey = `price${index === 0 ? '' : index}`
      const noTaxPriceKey = `noTaxPrice${index === 0 ? '' : index}`

      // 计算需要的制表符数量
      const priceTabs =
        Math.max(
          0,
          Math.floor(maxPriceLength - priceParams[priceKey].length) * 2
        ) + 1

      // 应用制表符 - 确保price字段左边对齐
      params[sizeKey] = sizeParams[sizeKey]

      // 计算每行需要多少制表符让price左边对齐
      // 找出所有行中最长的size+specParams组合长度
      const longestCombinedLength = eachSizePrice.reduce(
        (maxLen, sizeData, idx) => {
          const sKey = `size${idx === 0 ? '' : idx}`
          const spKey = `specParams${idx === 0 ? '' : idx}`
          const combinedLen =
            sizeParams[sKey].length + specParamsObj[spKey].length
          return Math.max(maxLen, combinedLen)
        },
        0
      )

      // 当前行的组合长度
      const currentCombinedLength =
        sizeParams[sizeKey].length + specParamsObj[specParamsKey].length

      // 计算需要的制表符数量使当前行与最长行对齐
      const tabsNeeded = Math.max(
        0,
        Math.floor(longestCombinedLength - currentCombinedLength) * 2
      )
      if (hasSpecParams) {
        params[specParamsKey] =
          specParamsObj[specParamsKey] + ' '.repeat(tabsNeeded)
      } else {
        params[sizeKey] = sizeParams[sizeKey] + ' '.repeat(tabsNeeded)
      }
      params[priceKey] = priceParams[priceKey] + ' '.repeat(priceTabs)
      params[noTaxPriceKey] = noTaxPriceParams[noTaxPriceKey]
      // 添加其他参数，但不覆盖已设置的参数
      const otherParams = calculateUnitPrice(sizeData, index, true)
      const noTaxFeeParams = calculateUnitPrice(sizeData, index, false)

      for (const key in otherParams) {
        params[key] = otherParams[key]
      }

      for (const key in noTaxFeeParams) {
        params[key] = noTaxFeeParams[key]
      }

      // 添加BA-KS和BA-SL参数
      const ksItem = sizeData.find((item) => item[0] === 'BA-KS')
      const slItem = sizeData.find((item) => item[0] === 'BA-SL')

      const paramKs = `ks${index === 0 ? '' : index}`
      const paramCount = `count${index === 0 ? '' : index}`

      params[paramKs] = ksItem ? `${ksItem[1]}${ksItem[2] || ''}` : ''
      params[paramCount] = slItem ? `${slItem[1]}${slItem[2] || ''}` : ''

      // 添加其他费用参数（每个规格对应各自的 craftShowPriceList）
      const otherFeeKey = `otherFee${index === 0 ? '' : index}`
      if (
        craftShowPriceList &&
        craftShowPriceList[index] &&
        craftShowPriceList[index].craftShowPrice
      ) {
        const craftShowPrice = craftShowPriceList[index].craftShowPrice
        const hasOtherFees = Object.keys(craftShowPrice).length > 0

        if (hasOtherFees) {
          params[otherFeeKey] = Object.entries(craftShowPrice)
            .map(([craftName, price]) => `${craftName}(${price}元)`)
            .join(', ')
        } else {
          params[otherFeeKey] = ''
        }
      } else {
        params[otherFeeKey] = ''
      }
    })

    return params
  }
  /**
   * 将价格/数量等带单位的字符串转成数字
   */
  function parseMoneyToNumber(val) {
    if (val === undefined || val === null) return 0
    const num = parseFloat(String(val).replace(/[^\d.-]/g, ''))
    return isNaN(num) ? 0 : num
  }

  /**
   * 计算复杂表达式，支持括号和 $[param]
   * @param {string} expr 表达式，例如 "$[price] / ($[count] + $[factor])"
   * @param {object} params 参数对象
   */
  function calcComplexExpression(expr, params) {
    // 替换 $[param] 为数字
    const replaced = expr.replace(/\$\[([^\]]+)\]/g, (_, key) =>
      parseMoneyToNumber(params[key])
    )
    try {
      return isNaN(new Function(`return ${replaced}`)())
        ? 0
        : new Function(`return ${replaced}`)()
    } catch {
      return 0
    }
  }

  // 替换变量
  function replaceTemplateVariables(template, params) {
    if (!params.widget) {
      template = template
        .split('\n')
        .filter((i) => !i.includes('部件：'))
        .join('\n')
    }

    // 如果 estimatedDeliveryTime 为 0 或无效值，则过滤掉包含预计发货时间的行
    // if (!params.deliveryTime || params.deliveryTime <= 0) {
    //   template = template
    //     .split('\n')
    //     .filter((line) => !line.includes('$[deliveryTime]'))
    //     .join('\n')
    // }

    // 处理没有其他费用的情况
    const lines = template.split('\n')
    const processedLines = lines.map((line) => {
      if (line.includes('$[deliveryTime]')) {
        console.log(123123312321, ';发货时间')
        // 如果 estimatedDeliveryTime 为 0 或无效值，则替换整行为"预计发货时间未知"
        if (!params.deliveryTime || params.deliveryTime <= 0) {
          return '预计发货时间未知'
        }
      }

      // 如果行包含"其他费用:"但otherFee为空，则移除整行或移除"其他费用:"部分
      if (
        line.includes('其他费用:') &&
        (!params.otherFee || params.otherFee === '')
      ) {
        // 移除"其他费用:"及其后面的内容，保留前面的内容
        return line.replace(/\s*其他费用:\$\[otherFee[^\]]*\]/, '')
      }

      // 如果有其他费用，则移除规格行中的总价显示（只移除 $[price] 部分）
      if (
        (line.includes('规格：') || line.match(/\$\[specParams[^\]]*\]/)) &&
        params.otherFee &&
        params.otherFee !== ''
      ) {
        // 只移除 $[price] 或 $[price1], $[price2] 等总价显示，保留其他内容
        return line.replace(/\s*\$\[price[^\]]*\]/, '')
      }

      // 如果有其他费用，则移除不含税单价行中的总价显示（只移除 $[noTaxPrice] 部分）
      if (
        line.includes('不含税单价：') &&
        params.otherFee &&
        params.otherFee !== ''
      ) {
        // 只移除 $[noTaxPrice] 或 $[noTaxPrice1], $[noTaxPrice2] 等总价显示，保留其他内容
        return line.replace(/\s*\$\[noTaxPrice[^\]]*\]/, '')
      }

      // 处理复杂表达式 ${...}，支持括号
      line = line.replace(/\$\{([^}]+)\}/g, (_, expr) => {
        const result = calcComplexExpression(expr, params)
        return result.toFixed(2)
      })

      return line
    })

    // 过滤空行
    let result = processedLines.filter((l) => l && l.trim() !== '').join('\n')

    // 替换普通 $[param]
    result = result.replace(/\$\[([^\]]+)\]/g, (_, key) => params[key] ?? _)

    // 如果 showQuoteSnapshotCode 为 false，则移除包含报价单号的行
    if (!showQuoteSnapshotCode) {
      result = result
        .split('\n')
        .filter(
          (line) => !line.includes('报价单号') && !line.includes('报价编号')
        )
        .join('\n')
    }

    return result
  }

  const templateFormat = processTemplateFormat()
  const hasSpecParams = !!templateFormat.match(/\$\[specParams\]/)
  const replacementParams = extractReplacementParams(hasSpecParams)
  const replaceTemplateVariablesResult = replaceTemplateVariables(
    templateFormat,
    replacementParams
  )

  // console.log(templateFormat, replacementParams, replaceTemplateVariablesResult)
  return replaceTemplateVariablesResult
}

function 标准报价结果(
  data,
  showSpecPrice = false,
  showQuoteSnapshotCode = true
) {
  // console.log('data', data)
  if (isSystemProductBatchQuotes.value) {
    showSpecPrice = true
    showQuoteSnapshotCode = false
  }
  let {
    priceDetail,
    eachSizePrice,
    quoteSnapshotCode,
    totalPrice,
    priceWithoutTax,
    weight,
    volume,
    produceType,
    combType,
    craftShowPriceList,
    fromProductVOS
  } = data

  console.log('priceDetail', priceDetail)

  // 动态获取 delivery time：优先用 data 里的，没有就用 ref 的当前值
  const estimatedDeliveryTime =
    'estimatedDeliveryTime' in data
      ? data.estimatedDeliveryTime
      : estimatedDeliveryTimeRef.value

  const priceDetailLines = priceDetail.split('\n')

  const craftRule =
    props.c28
      ?.find((item) => item.globalKey === 'GC-CRAFT-RULE')
      ?.globalValue.split(',') ?? []

  /** 拼装部件 */
  function formatWidget() {
    const widgetRows = priceDetailLines.filter((i) => i.startsWith('部件：'))
    const specRows = priceDetailLines.filter((i) => i.startsWith('规格：'))

    function getWidgetName(row) {
      return row.split('\n')[0].split('_')[0]
    }

    function widgetProcess(widget) {
      const rows = widget.split('\n').filter((row) => !row.startsWith('体积：'))
      const specRows = rows.filter((row) => row.startsWith('规格：'))

      specRows.forEach((specRow) => {
        const index = rows.findIndex((i) => i === specRow)
        rows[index] = specRow.split('_').join(' ')
      })
      return rows.join('\n')
    }

    function replaceWidgetRows(widgetRow) {
      const { widgetDetail } = fromProductVOS.find((item) => {
        return (
          getWidgetName(item.widgetDetail) ===
          getWidgetName(widgetRow.match(/部件：(.*)/)[1])
        )
      })
      const fmtWidgetDetail = widgetProcess(widgetDetail)

      return `-----部件-----\n${fmtWidgetDetail}\n报价单号：${data.quoteSnapshotCode}\n-----------`
    }

    // 🔹 返回数组
    return widgetRows.map((widgetRow) => replaceWidgetRows(widgetRow))
  }

  // 提取所有材质
  function extractMaterials(form) {
    const materials = []

    function traverseForm(node, callback) {
      if (node.widget_list?.length) {
        for (const widget of node.widget_list) {
          traverseForm(widget, callback)
        }
      }
      callback(node)
    }

    traverseForm(form, (widget) => {
      materials.push(
        ...widget.mate_attr
          .map((mate) =>
            mate.select_sku_list.map((sku) => sku.material_sku_name)
          )
          .flat(1)
      )
    })

    return uniq(materials)
  }

  // 计算单价
  function calculateUnitPrice(sizeData, index, isPriceWithTax = true) {
    const priceField = isPriceWithTax ? 'price' : 'noTaxPrice'
    const paramName = `${isPriceWithTax ? 'fee' : 'noTaxFee'}${
      index === 0 ? '' : index
    }`

    let totalPrice = 0
    let count = 0
    let kind = 0

    sizeData.forEach((item) => {
      if (item[0] === priceField) totalPrice = item[1]
      if (item[0] === 'BA-KS') count = item[1]
      if (item[0] === 'BA-SL') kind = item[1]
    })

    // 计算对应规格的其他费用总和
    let otherFeesTotal = 0
    if (craftShowPriceList && craftShowPriceList[index]) {
      const craftShowPrice = craftShowPriceList[index].craftShowPrice
      if (craftShowPrice) {
        Object.values(craftShowPrice).forEach((price) => {
          otherFeesTotal += parseFloat(price) || 0
        })
      }
    }

    // 从总价中减去其他费用
    const adjustedPrice = totalPrice - otherFeesTotal

    return {
      [paramName]: (adjustedPrice / count / kind).toFixed(3) + '元/个'
    }
  }

  // 处理模板格式，复制每个包含尺寸和价格的行
  function processTemplateFormat() {
    // 将所有换行符统一为 \n
    let normalizedTemplate = standardTemplate.value
      .replace(/\r\n/g, '\n') // Windows
      .replace(/\r/g, '\n') // 老 Mac 或单独 \r

    let formatLines = normalizedTemplate.split('\n')

    for (let i = 0; i < formatLines.length; i++) {
      const line = formatLines[i]
      const hasSizeOrPriceVars = [
        '$[size]',
        '$[price]',
        '$[fee]',
        '$[noTaxFee]',
        '$[noTaxPrice]',
        '$[ks]',
        '$[count]',
        '$[specParams]',
        '$[otherFee]'
      ].some((variable) => line.includes(variable))

      if (hasSizeOrPriceVars) {
        // 为每个尺寸价格复制一行
        for (let j = 0; j < eachSizePrice.length - 1; j++) {
          let newLine = line
          // 替换所有匹配的变量，确保每个都递增
          newLine = newLine.replace(/\$\[size\]/g, `$[size${j + 1}]`)
          newLine = newLine.replace(/\$\[price\]/g, `$[price${j + 1}]`)
          newLine = newLine.replace(/\$\[fee\]/g, `$[fee${j + 1}]`)
          newLine = newLine.replace(/\$\[noTaxFee\]/g, `$[noTaxFee${j + 1}]`)
          newLine = newLine.replace(
            /\$\[noTaxPrice\]/g,
            `$[noTaxPrice${j + 1}]`
          )
          newLine = newLine.replace(/\$\[ks\]/g, `$[ks${j + 1}]`)
          newLine = newLine.replace(/\$\[count\]/g, `$[count${j + 1}]`)
          newLine = newLine.replace(
            /\$\[specParams\]/g,
            `$[specParams${j + 1}]`
          )
          newLine = newLine.replace(/\$\[otherFee\]/g, `$[otherFee${j + 1}]`)

          formatLines.splice(i + 1, 0, newLine)

          // if (newLine.match(/\$\[size(.*)\]/)) {
          //   newLine = newLine.replace('规格：', '　　　')
          // }
          i++
        }
      }
    }

    return formatLines.join('\n')
  }

  // 提取参数进行替换
  function extractReplacementParams(hasSpecParams) {
    const [form] = props.productRef.getRealForm()

    // 记录每列最大长度
    let maxSizeLength = 0
    let maxPriceLength = 0
    let maxNoTaxPriceLength = 0
    let maxSizeSpecParamsLength = 0 // 新增：记录size+specParams的最大长度

    // 提取工艺
    const craftsLine = priceDetailLines.find((line) => line.includes('工艺：'))
    const crafts = craftsLine
      ? craftsLine
          .split('工艺：')[1]
          .split(',')
          .filter((craft) => !craftRule.includes(craft))
      : []

    // 查找部件、材质和名称
    const materialsLine = priceDetailLines.find((line) =>
      line.includes('材质：')
    )
    const widgetLine = priceDetailLines.filter((line) =>
      line.includes('部件：')
    )
    let widgetList = null
    if (widgetLine) {
      widgetList = formatWidget()
    }

    // 构建基础参数
    const params = {
      name:
        priceDetailLines.find((line) => line.includes(form.prod_name)) ??
        priceDetailLines[1],
      mate: extractMaterials(form).join(','),
      craft: uniq(crafts).join(','),
      combType,
      deliveryTime: estimatedDeliveryTime ?? 0,
      produceType,
      quoteSnapshotCode: quoteSnapshotCode ?? '',
      amount: totalPrice,
      noTaxAmount: priceWithoutTax,
      weight,
      volume,
      ym: materialsLine ? materialsLine.split('_')[1] : '',
      ps: materialsLine ? materialsLine.split('_')[2] : '',
      widget: widgetList.length ? widgetList.join('\n') : '',
      freight: freight.value
        ? isNaN(freight.value)
          ? freight.value
          : (freight.value / 100).toFixed(2) + '元'
        : freight.value
    }

    // 处理 craftShowPriceList 作为其他费用
    function processCraftShowPriceList() {
      if (!craftShowPriceList || craftShowPriceList.length === 0) {
        return ''
      }
      // 处理所有规格的其他费用
      return craftShowPriceList
        .map((item, index) => {
          const craftShowPrice = item.craftShowPrice
          if (!craftShowPrice) return ''

          const craftPrices = Object.entries(craftShowPrice)
            .map(([craftName, price]) => `${craftName}(${price}元)`)
            .join(', ')

          return craftPrices
        })
        .filter(Boolean)
        .join('\n')
    }

    // 添加其他费用参数
    params.otherFee = processCraftShowPriceList()

    // 先遍历一遍获取最大长度
    const sizeParams = {}
    const priceParams = {}
    const noTaxPriceParams = {}
    const specParamsObj = {}

    eachSizePrice.forEach((sizeData, index) => {
      // 获取size值
      const paramName = `size${index === 0 ? '' : index}`
      const specParamName = `specParams${index === 0 ? '' : index}`
      const sizeValues = sizeData
        .filter(
          (item) =>
            item[0].startsWith('BA-') &&
            item[1] &&
            !['BA-SL', 'BA-KS'].includes(item[0])
        )
        .map((item) => {
          const currentIndex = sizeData.findIndex((k) => k[0] === item[0])
          const slIndex = sizeData.findIndex((item) => item[0] === 'BA-SL')
          if (currentIndex < slIndex - 1) {
            return item[1]
          } else return item[1] + item[2]
        })
        .join('*')

      // 获取specParams值
      const specParamsValue =
        '(' +
        sizeData
          .filter(
            (item) =>
              item[0].startsWith('BA-') &&
              item[1] &&
              !['BA-SL', 'BA-KS'].includes(item[0])
          )
          .map((item) => {
            const currentIndex = sizeData.findIndex((k) => k[0] === item[0])
            const slIndex = sizeData.findIndex((item) => item[0] === 'BA-SL')
            if (currentIndex <= slIndex - 1) {
              return item[3]
            }
          })
          .filter(Boolean)
          .join('*') +
        ')'

      // 获取价格值
      const priceValue = sizeData
        .filter((item) => item[0] === 'price' && item[1])
        .map((item) => item[1] + item[2])
        .join('')

      // 获取不含税价格值
      const noTaxPriceValue = sizeData
        .filter((item) => item[0] === 'noTaxPrice' && item[1])
        .map((item) => item[1] + item[2])
        .join('')

      sizeParams[paramName] = sizeValues
      specParamsObj[specParamName] = specParamsValue
      priceParams[`price${index === 0 ? '' : index}`] = priceValue
      noTaxPriceParams[`noTaxPrice${index === 0 ? '' : index}`] =
        noTaxPriceValue

      // 更新最大长度
      maxSizeLength = Math.max(maxSizeLength, sizeValues.length)
      maxPriceLength = Math.max(maxPriceLength, priceValue.length)
      maxNoTaxPriceLength = Math.max(
        maxNoTaxPriceLength,
        noTaxPriceValue.length
      )
      // 计算size+specParams的总长度
      maxSizeSpecParamsLength = Math.max(
        maxSizeSpecParamsLength,
        sizeValues.length + specParamsValue.length
      )
    })
    // console.log(sizeParams, priceParams, noTaxPriceParams, specParamsObj)
    // 添加尺寸参数，应用制表符对齐
    eachSizePrice.forEach((sizeData, index) => {
      // 为size和价格添加制表符对齐
      const sizeKey = `size${index === 0 ? '' : index}`
      const specParamsKey = `specParams${index === 0 ? '' : index}`
      const priceKey = `price${index === 0 ? '' : index}`
      const noTaxPriceKey = `noTaxPrice${index === 0 ? '' : index}`

      // 计算需要的制表符数量
      const priceTabs =
        Math.max(
          0,
          Math.floor(maxPriceLength - priceParams[priceKey].length) * 2
        ) + 1

      // 应用制表符 - 确保price字段左边对齐
      params[sizeKey] = sizeParams[sizeKey]

      // 计算每行需要多少制表符让price左边对齐
      // 找出所有行中最长的size+specParams组合长度

      const longestCombinedLength = eachSizePrice.reduce(
        (maxLen, sizeData, idx) => {
          const sKey = `size${idx === 0 ? '' : idx}`
          const spKey = `specParams${idx === 0 ? '' : idx}`
          const combinedLen =
            sizeParams[sKey].length + specParamsObj[spKey].length
          return Math.max(maxLen, combinedLen)
        },
        0
      )

      // function extractFirstSpecVars(template) {
      //   // 匹配规格第一行
      //   const match = template.match(/规格：[^\n]+/)
      //   if (!match) return []

      //   const specLine = match[0]

      //   // 匹配所有 $[...] 并取出里面的内容
      //   const vars = [...specLine.matchAll(/\$\[([^\]]+)\]/g)].map((m) => m[1])

      //   return vars
      // }

      // 当前行的组合长度
      const currentCombinedLength =
        sizeParams[sizeKey].length + specParamsObj[specParamsKey].length
      // console.log(
      //   123213231123,
      //   extractFirstSpecVars(processTemplateFormat()),
      //   sizeData,
      //   sizeParams,
      //   specParamsObj,
      //   priceTabs
      // )

      // 计算需要的制表符数量使当前行与最长行对齐
      const tabsNeeded = Math.max(
        0,
        Math.floor(longestCombinedLength - currentCombinedLength) * 2
      )
      if (hasSpecParams) {
        params[specParamsKey] =
          specParamsObj[specParamsKey] + ' '.repeat(tabsNeeded)
      } else {
        params[sizeKey] = sizeParams[sizeKey] + ' '.repeat(tabsNeeded)
      }
      params[priceKey] = priceParams[priceKey] + ' '.repeat(priceTabs)
      params[noTaxPriceKey] = noTaxPriceParams[noTaxPriceKey]
      // 添加其他参数，但不覆盖已设置的参数
      const otherParams = calculateUnitPrice(sizeData, index, true)
      const noTaxFeeParams = calculateUnitPrice(sizeData, index, false)

      for (const key in otherParams) {
        params[key] = otherParams[key]
      }

      for (const key in noTaxFeeParams) {
        params[key] = noTaxFeeParams[key]
      }

      // 添加BA-KS和BA-SL参数
      const ksItem = sizeData.find((item) => item[0] === 'BA-KS')
      const slItem = sizeData.find((item) => item[0] === 'BA-SL')

      const paramKs = `ks${index === 0 ? '' : index}`
      const paramCount = `count${index === 0 ? '' : index}`

      params[paramKs] = ksItem ? `${ksItem[1]}${ksItem[2] || ''}` : ''
      params[paramCount] = slItem ? `${slItem[1]}${slItem[2] || ''}` : ''

      // 添加其他费用参数（每个规格对应各自的 craftShowPriceList）
      const otherFeeKey = `otherFee${index === 0 ? '' : index}`
      if (
        craftShowPriceList &&
        craftShowPriceList[index] &&
        craftShowPriceList[index].craftShowPrice
      ) {
        const craftShowPrice = craftShowPriceList[index].craftShowPrice
        const hasOtherFees = Object.keys(craftShowPrice).length > 0

        if (hasOtherFees) {
          params[otherFeeKey] = Object.entries(craftShowPrice)
            .map(([craftName, price]) => `${craftName}(${price}元)`)
            .join(', ')
        } else {
          params[otherFeeKey] = ''
        }
      } else {
        params[otherFeeKey] = ''
      }
    })

    return params
  }

  /**
   * 将价格/数量等带单位的字符串转成数字
   */
  function parseMoneyToNumber(val) {
    if (val === undefined || val === null) return 0
    const num = parseFloat(String(val).replace(/[^\d.-]/g, ''))
    return isNaN(num) ? 0 : num
  }

  /**
   * 计算复杂表达式，支持括号和 $[param]
   * @param {string} expr 表达式，例如 "$[price] / ($[count] + $[factor])"
   * @param {object} params 参数对象
   */
  function calcComplexExpression(expr, params) {
    // 替换 $[param] 为数字
    const replaced = expr.replace(/\$\[([^\]]+)\]/g, (_, key) =>
      parseMoneyToNumber(params[key])
    )
    try {
      return isNaN(new Function(`return ${replaced}`)())
        ? 0
        : new Function(`return ${replaced}`)()
    } catch {
      return 0
    }
  }

  /**
   * 替换模板变量，支持多运算符表达式
   */
  function replaceTemplateVariables(template, params) {
    if (!params.widget) {
      template = template
        .split('\n')
        .filter((i) => !i.includes('部件：'))
        .join('\n')
    }

    // 如果 estimatedDeliveryTime 为 0 或无效值，则过滤掉包含预计发货时间的行
    // if (!params.deliveryTime || params.deliveryTime <= 0) {
    //   template = template
    //     .split('\n')
    //     .filter((line) => !line.includes('$[deliveryTime]'))
    //     .join('\n')
    // }

    let specIndex = 0

    const processedLines = template.split('\n').map((line) => {
      // console.log(123123312321, line)
      // 如果行包含预计发货时间相关内容，特殊处理
      if (line.includes('$[deliveryTime]')) {
        console.log(123123312321, ';发货时间')
        // 如果 estimatedDeliveryTime 为 0 或无效值，则替换整行为"预计发货时间未知"
        if (!params.deliveryTime || params.deliveryTime <= 0) {
          return '预计发货时间未知'
        }
      }

      // 处理其他费用为空
      if (
        line.includes('其他费用:') &&
        (!params.otherFee || params.otherFee === '')
      ) {
        line = line.replace(/\s*其他费用:\$\[otherFee[^\]]*\]/, '')
      }

      // 处理规格和价格占位
      if (params.otherFee && params.otherFee !== '') {
        if (line.includes('规格：') || /\$\[specParams[^\]]*\]/.test(line)) {
          line = line.replace(/\s*\$\[price[^\]]*\]/, '')
        }
        if (line.includes('不含税单价：')) {
          line = line.replace(/\s*\$\[noTaxPrice[^\]]*\]/, '')
        }
      }

      // 显示 noTaxPrice
      if (showSpecPrice && line.includes('规格：')) {
        const suffix = specIndex === 0 ? '' : specIndex
        specIndex++
        line += ` $[noTaxPrice${suffix}]`
      }

      if (
        showSpecPrice &&
        (line.includes('总价：') || line.includes('重量：'))
      ) {
        return null
      }

      // 处理复杂表达式 ${...}，支持括号
      line = line.replace(/\$\{([^}]+)\}/g, (_, expr) => {
        const result = calcComplexExpression(expr, params)
        return result.toFixed(2)
      })

      return line
    })

    // 过滤空行
    let result = processedLines.filter((l) => l && l.trim() !== '').join('\n')
    // 替换普通 $[param]
    result = result.replace(/\$\[([^\]]+)\]/g, (_, key) => params[key] ?? _)

    if (template.includes('$[widget]')) {
      if (params.widgetList?.length) {
        // 有部件，替换占位符
        result = result.replace(/\$\[widget\]/g, params.widgetList.join('\n'))
      } else {
        result = result
          .split('\n')
          .filter((line) => line.trim() !== '' && !line.includes('$[widget]'))
          .join('\n')
      }
    }

    // 移除报价单号行
    if (!showQuoteSnapshotCode) {
      result = result
        .split('\n')
        .filter(
          (line) => !line.includes('报价单号') && !line.includes('报价编号')
        )
        .join('\n')
    }

    return result
  }

  const templateFormat = processTemplateFormat()
  const hasSpecParams = !!templateFormat.match(/\$\[specParams\]/)
  const replacementParams = extractReplacementParams(hasSpecParams)
  const replaceTemplateVariablesResult = replaceTemplateVariables(
    templateFormat,
    replacementParams
  )

  // console.log(templateFormat, replacementParams, replaceTemplateVariablesResult)
  return replaceTemplateVariablesResult
}

const openDialog = () => {
  const [form] = props.productRef.getRealForm()

  prodData.value = form
  dialogFlag.value = true
}
function searchDetail() {
  let obj = {
    mate_attr: props.productRef.getForm()[0].mate_attr,
    own_attr: props.productRef.getForm()[0].own_attr
  }
  // console.log(obj, 666)
  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen
      title="转换"
      layout={false}
      onCancel={() => destroy()}
    >
      <div class="h-[80vh] w-full">
        <iframe
          class="h-full w-full"
          src={`${getSystem(
            'quotation'
          )}formulaStrategy/formula/formulaValuation?code=FT-JMZZGS&no_layout=1&propData=${JSON.stringify(
            obj
          )}`}
          frameborder="0"
        ></iframe>
      </div>
    </qyDialog>
  )
}
const getcode = async () => {
  const res = await GlobalAPI.getConfig({ num: 40 })
  if (res.data[0].globalValue == '是') {
    isShowAdvertising.value = true
  } else {
    isShowAdvertising.value = false
  }
}
getcode()
</script>
<style>
.el-form-item2 {
  height: 12px;
  margin-right: 12px;
  margin-bottom: 24px;
}
</style>

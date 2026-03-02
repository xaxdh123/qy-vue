<template>
  <div class="h-full overflow-y-auto hide-scrollbar">
    <!-- 顶部分类项 -->
    <div
      class="sticky top-0 z-10 flex items-stretch justify-between bg-slate-700 w-full"
    >
      <!-- 顶部分类折叠按钮 -->
      <div
        class="bg-slate-50 w-[15%] m-0.5 cursor-pointer flex justify-center items-center rounded-sm text-sm font- bold text-gray-500"
        @click="foldCate"
      >
        <div class="max-w-[60%] flex justify-center items-center">
          <el-icon>
            <DArrowLeft v-if="showCate"></DArrowLeft>
            <DArrowRight v-else></DArrowRight>
          </el-icon>
          <span>展开</span>
        </div>
        <!-- <div class="flex justify-end w-[40%]">
          <span
            class="w-[30px] relative h-full parend float-right flex justify-center items-center"
          >
            <span class="icon-[icon-park-twotone--vip] text-[#0284c7]"></span>
            <span class="absolute top-[14px] left-[-100px] z-[99999] steps hidden">
              <Steps></Steps
            ></span>
          </span>
        </div> -->
      </div>

      <!-- 顶部分类项 -->
      <div class="flex flex-wrap basis-full text-xs items-center pt-0.5">
        <div class="w-[9.7%] mobile2XL:w-[13.8%] mr-0.5 mb-0.5">
          <el-select
            :model-value="selectItem"
            size="small"
            class="[&_.el-select\_\_wrapper]:!min-h-[28px]"
          >
            <el-option
              @click="handleCommand(i)"
              v-for="i in [
                `回填单号[${fillQuoteOrderHotkey?.[0]}]`,
                '编辑分类',
                '控制台'
              ]"
              :key="i"
              :label="i"
              :value="i"
            ></el-option>
          </el-select>
        </div>

        <!-- 自定义产品按钮 -->
        <div
          v-for="category in customProducts"
          :key="category.sellingWareCateCode"
          :id="category.sellingWareCateCode"
          :aria-id="currentCategoryWares[0]?.sellingWareCode"
          @click="
            () => {
              if (!category.sellingWare.length)
                return msg('mouse', '分类下无产品', { type: 'warning' })
              setCurrentCategoryWares(category)
              navigate({
                code: currentCategoryWares[0]?.sellingWareCode,
                customCate: category.sellingWareCateCode
              })
            }
          "
          class="bg-slate-100 h-7 w-[6.6%] mobile2XL:w-[13.8%] mr-0.5 mb-0.5 cursor-pointer flex items-center justify-center rounded-sm truncate whitespace-nowrap"
          :title="category.cateName"
          :class="
            nowCategory == category.sellingWareCateCode ? 'text-blue-600' : ''
          "
        >
          <span class="truncate text-[11px]">
            {{ category.cateName }}
          </span>
        </div>
      </div>
    </div>

    <!-- 左侧分类栏+右侧顶部小分类+报价器 -->
    <div
      id="left_contain"
      class="width sm:ml-0 flex bg-white relative h-[calc(100%-32px)] hide-scrollbar"
      :class="[
        props.quoteType === '1' && isMounted && customProducts?.length > 6
          ? 'mobile2XL:h-[calc(100vh-62px)]'
          : '',
        props.quoteType === '1' && isMounted && customProducts?.length <= 6
          ? 'mobile2XL:h-[calc(100vh-32px)]'
          : ''
      ]"
    >
      <!-- 左侧分类栏 -->
      <div
        id="left_menu"
        v-show="showCate && !isTablet"
        style="background-color: rgb(242, 242, 242)"
      >
        <!-- 大屏分类栏 -->
        <category
          :data="categories"
          class="!w-[250px]"
          @index="
            () => {
              ware = null
              productLoading = false
              router.push({ name: 'QuotatePage' })
            }
          "
          @select="(args) => navigate({ code: args[0] })"
        >
        </category>
      </div>
      <!-- 小屏分类栏（抽屉式） -->
      <drawer-category
        :data="categories"
        :open="drawerMenuOpen"
        @index="
          () => {
            ware = null
            productLoading = false
            drawerMenuOpen = false
            router.push({ name: 'QuotatePage' })
          }
        "
        @close="drawerMenuOpen = false"
        @select="
          (args) => {
            navigate({ code: args[0] })
            drawerMenuOpen = false
          }
        "
      />

      <!-- 报价器+报价详情 -->
      <div
        id="right_pd"
        class="overflow-auto hide-scrollbar overflow-x-hidden px-1 relative pc:w-[1280px] pc:min-w-[1280px] mobile:min-w-[370px] mobile2XL:w-[580px] mobile2XL:min-w-[580px]"
        :class="[props.quoteType === '1' && 'h-full']"
      >
        <template v-if="!ware && !productLoading">
          <!-- 首页 分类+功能(没有选择产品的情况下)-->
          <div class="pl-4">
            <div class="font-sans text-2xl my-4">商品分类</div>
            <div class="grid grid-cols-4">
              <div
                v-for="category in customProducts"
                :key="category.sellingWareCateCode"
                @click="
                  () => {
                    if (!category.sellingWare.length) return
                    setCurrentCategoryWares(category)
                    navigate({ code: currentCategoryWares[0]?.sellingWareCode })
                  }
                "
                class="bg-slate-100 h-32 mobile:h-16 mobile:text-sm mr-0.5 mb-0.5 cursor-pointer flex items-center justify-center rounded-sm truncate whitespace-nowrap"
              >
                <span class="truncate !text-xs">
                  {{ category.cateName }}
                </span>
              </div>
            </div>
            <div class="font-sans text-2xl mb-4 mt-5">功能选择</div>
            <div class="grid grid-cols-4 mb-5">
              <div
                @click="dialogOpen2 = true"
                class="bg-slate-100 h-32 mobile:h-16 mobile:text-sm mr-0.5 mb-0.5 cursor-pointer flex items-center justify-center rounded-sm truncate whitespace-nowrap"
              >
                <span class="truncate"> 报价单列表</span>
              </div>
              <div
                @click="
                  () => {
                    toPermission()
                  }
                "
                class="bg-slate-100 h-32 mobile:h-16 mobile:text-sm mr-0.5 mb-0.5 cursor-pointer flex items-center justify-center rounded-sm truncate whitespace-nowrap"
              >
                <span class="truncate"> 控制台</span>
              </div>
            </div>

            <div class="font-sans text-2xl mb-4">消息列表</div>
            <div
              class="divide-y px-3 border border-solid border-gray-100 rounded py-4"
            >
              <div v-for="(msg, index) in board">
                <div class="flex justify-start items-start rounded-md mb-2">
                  <MessageIcon
                    class="text-2xl p-2 h-10 w-10 rounded mr-2"
                    :type="msg.type"
                  />
                  <div>
                    <div class="text-black text-sm">{{ msg.noticeTitle }}</div>
                    <div
                      class="text-xs text-gray-600 mt-1"
                      v-html="msg.noticeContent"
                    ></div>
                  </div>
                </div>

                <el-divider v-if="index !== board.length - 1"></el-divider>
              </div>
            </div>
          </div>
        </template>

        <template v-else-if="!ware && productLoading">
          <!-- loading(转场动画)-->
          <div
            class="flex flex-col items-center justify-center h-[calc(100vh-105px)] font-sans"
          >
            <div
              class="animate-bounce icon-[material-symbols-light--package-2] text-[10rem] bg-clip-content bg-gradient-to-r from-cyan-500 to-blue-500"
              role="img"
              aria-hidden="true"
            ></div>
          </div>
        </template>
        <template v-else>
          <!-- 报价器 -->
          <div class="relative" v-if="currentCategoryWares.length">
            <div
              :class="
                (props.quoteType === '1'
                  ? 'h-[calc(100vh-305px)] mobile2XL:overflow-y-auto  '
                  : 'h-[calc(100vh-285px)]',
                handelReceiveQuoteDetailFlag
                  ? props.quoteType === '1' &&
                    isMounted &&
                    customProducts?.length > 6
                    ? 'pc:h-[calc(100vh-305px)] mobile2XL:h-[calc(100vh-297px)] '
                    : 'pc:h-[calc(100vh-285px)] mobile2XL:h-[calc(100vh-265px)] '
                  : props.quoteType === '1' &&
                      isMounted &&
                      customProducts?.length > 6
                    ? 'pc:h-[calc(100vh-305px)] mobile2XL:h-[calc(100vh-267px)] '
                    : 'pc:h-[calc(100vh-285px)] mobile2XL:h-[calc(100vh-235px)] ')
              "
              class="hide-scrollbar overflow-x-hidden border border-solid border-gray-300 p-1 relative"
            >
              <div>
                <div class="border border-solid border-gray-100 p-1 mb-1">
                  <el-radio-group
                    class="!grid !grid-cols-8 mobile2XL:!grid-cols-5 [&_.el-radio\_\_label]:!text-[0.9rem] [&_.el-radio\_\_label]:mobile2XL:!text-[0.8rem] [&_.el-radio\_\_label]:tracking-widest"
                    :model-value="ware.sellingWareCode"
                    @change="(val) => navigate({ code: val })"
                  >
                    <el-radio
                      class="!h-[16px] mb-1.5 truncate !mr-1"
                      :label="item.sellingWareCode"
                      size="small"
                      v-for="item in currentCategoryWares.toSorted(
                        (a, b) => (a.sortNo ?? 0) - (b.sortNo ?? 0)
                      )"
                    >
                      {{ nameAlias(item.sellingWareName) }}
                    </el-radio>
                  </el-radio-group>
                </div>
                <product-detail
                  :ware="ware"
                  :prod-data="defaultData"
                  :hotkey="productHotkey[0]"
                  :fill-propertary-content
                  ref="productRef"
                  @clear-cache="handleClearCache"
                  @system-product-quotes="systemProductQuotes"
                  @system-product-batch-quotes="systemProductBatchQuotes"
                  @fill-propertary-content="
                    (val) => (fillPropertaryContent = val)
                  "
                  @consumed="
                    () => {
                      fillPropertaryContent = ''
                      defaultData = null
                    }
                  "
                  @craft-change="handleCraftChange"
                />
              </div>
            </div>
            <div
              v-if="loading"
              style="background-color: rgba(255, 255, 255, 0.9)"
              class="absolute top-0 left-0 w-full h-full z-50 border border-solid border-gray-300 flex items-center justify-center"
            >
              <img
                :src="loadingImageUrl || '@/assets/images/logo.png'"
                class="w-[24%] animate-pulse"
                ref="loadingImageRef"
              />
            </div>
          </div>

          <!-- 报价详情 -->
          <div
            class="mt-0.5 mobile2XL:absolute mobile2XL:bottom-1 mobile2XL:w-[calc(100%-8px)] pc:pb-4"
          >
            <quote-form
              ref="quoteFormRef"
              :categories="categories"
              :product-ref="productRef"
              :configs="configs"
              :config-params="configParams"
              :c28="c28"
              :ware="ware"
              :hotkey="productHotkey[0]"
              :hotkey-clear="productHotkeyClear[0]"
              :fillQuoteOrderHotkey="fillQuoteOrderHotkey[0]"
              v-model="formParams"
              @quoteDetailSuccess="handelReceiveQuoteDetail"
              @loading="(val) => (loading = val)"
              @set-hotkey="(key) => (productHotkey[0] = key)"
              @system-product-batch-quotes="
                (num) => systemProductBatchQuotes(num)
              "
            />
          </div>
        </template>
      </div>
      <!-- <own-product-quote
        v-if="ware"
        :product-ref="productRef"
        :form-params="formParams"
      /> -->
    </div>
    <qyDialog
      v-if="dialogVisible"
      title="回填单号"
      :model-value="dialogVisible"
      width="500px"
      align-center
      @confirm="handleFillOrder"
      @cancel="dialogVisible = false"
      :confirm-props="{ loading: dialogLoading }"
      append-to-body
    >
      <el-input v-model="quoteOrderCode" placeholder="请输入单号" />
    </qyDialog>

    <qyDialog
      v-if="dialogOpen"
      title="盛大报价转换"
      :model-value="dialogOpen"
      destroy-on-close
      draggable
      @confirm="close"
      @cancel="close"
      width="800px"
      align-center
      append-to-body
    >
      <div v-loading="dialogLoading">
        <el-input
          v-model="content"
          type="textarea"
          placeholder="请输入需要转换的内容"
          class="h-[150px]"
        />
        <div class="flex justify-end my-4">
          <el-button type="primary" @click="convert">转换点三格式</el-button>
        </div>
        <el-input
          v-model="content2"
          type="textarea"
          placeholder=""
          class="h-[150px]"
        />
      </div>
    </qyDialog>

    <QuoteList
      v-if="dialogOpen2"
      :open="dialogOpen2"
      @close="dialogOpen2 = false"
    ></QuoteList>

    <!-- 自定义产品选择对话框 -->
    <qyDialog
      v-if="productDialogVisible"
      title="自定义产品按钮"
      :model-value="productDialogVisible"
      width="800px"
      align-center
      @confirm="saveCustomProducts"
      @cancel="productDialogVisible = false"
      append-to-body
    >
      <div class="max-h-[600px] overflow-auto">
        <ProductSelector
          :categories="categories"
          v-model:value="selectedProducts"
        />
      </div>
    </qyDialog>
  </div>
</template>

<script setup name="Quotate" lang="jsx">
import { DArrowLeft, DArrowRight, EditPen } from '@element-plus/icons-vue'
import category from './category.vue'
import drawerCategory from './drawerCategory.vue'
import productDetail from './productDetail.vue'
import quoteForm from './quoteForm'
import ownProductQuote from './ownProductQuote'
import to from 'await-to-js'
import { ProductAPI, QuoteAPI, BoxConfigAPI } from '@api/index'
import ShareAPI from '@/api/quotation/ShareAPI'
import { clone, cloneDeep, set } from 'lodash-es'
import { ElAlert, ElMessage, ElMessageBox } from 'element-plus'
import {
  useBreakpoints,
  useClipboard,
  useLocalStorage,
  useStorage
} from '@vueuse/core'
import { ElButton } from 'element-plus'
import useUserStore from '@/store/modules/user'
import {
  usePermission,
  useCreateInstance,
  useUserCache,
  useMessage
} from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { getAttrs } from '@qiyin/components/productPreview'
import {
  KEY_TYPE_ENUM,
  removePrivateParams
} from '@qiyin/components/productPreview'
import { copy, getSystem, pakoParse } from '@qiyin/utils'
import useConfig from '@/hooks/useConfig'
import { nextTick, onUnmounted } from 'vue'
import NoticeAPI from '../../../api/__generated__/Notice'
import { setToken } from '@qiyin/frame/utils/auth'
import { useHeight, useCol } from '@qiyin/hooks'
import QuoteList from './quoteList.vue'
import pako from 'pako'
import Steps from '@qiyin/components/steps'
import ProductSelector from './productSelector.vue'

const cachedLoadingImageUrl = localStorage.getItem('loadingImageUrl')
const loadingImageUrl = ref(cachedLoadingImageUrl)

const props = defineProps({
  quoteType: {
    type: String,
    default: '1'
  }
})

const breakpoints = useBreakpoints({
  tablet: 701,
  laptop: 1024,
  desktop: 1280
})

const isTablet = breakpoints.smaller('tablet')
const createInstance = useCreateInstance()
const selectItem = ref('回填单号')
const { configs: c28, getConfig } = useConfig(28)

provide('isTablet', isTablet)
provide('quoteType', props.quoteType)

const showCate = useLocalStorage(
  'quote-showCate',
  isTablet.value ? false : true
)

const multiples = useStorage(
  'quote-multiples',
  {
    left: 1000,
    right: 1000,
    up: 1000,
    bottom: 1000
  },
  localStorage
)

const multiplesGetSet = () => {
  return {
    get value() {
      return multiples.value
    },
    set value(val) {
      multiples.value = val
    }
  }
}
provide('multiplesGetSet', multiplesGetSet)
const board = ref([])
const router = useRouter()
const route = useRoute()
const drawerMenuOpen = ref(false)
const categories = ref([])
const ware = ref(null)
const productRef = ref(null)
const quoteFormRef = ref(null)
const loading = ref(false)
const productLoading = ref(false)
const configs = ref([])
const selectCategoryHistory = ref([])
const currentCategoryWares = ref([])
const dialogOpen = ref(false)
const content = ref('')
const content2 = ref('')
const dialogLoading = ref(false)
const dialogOpen2 = ref(false)
const defaultData = ref()
const sdbjRef = ref()
const handelReceiveQuoteDetailFlag = ref(false)
const fillPropertaryContent = ref('')
const dialogVisible = ref(false)
const quoteOrderCode = ref('')
const isMounted = ref(false)

const configParams = ref(null)

// 自定义产品按钮相关状态
const productDialogVisible = ref(false)
const searchResult = ref([])
const selectedProducts = ref([])
const {
  data: customProducts,
  getCache,
  setCache
} = useUserCache('customProductsCache', {
  onLoad: (data) => {
    if (data) {
      selectedProducts.value = [...data]
    }
  }
})

const { data: productHotkey } = useUserCache('hotkey_reset')
const { data: productHotkeyClear } = useUserCache('hotkey_clear')
const { data: fillQuoteOrderHotkey } = useUserCache('hotkey_fillQuoteOrder', {
  default: 'F3'
})

const msg = useMessage()
/**
 * 具体报价参数（出血，咬口....)
 */
const formParams = ref({})

const { hasRole } = usePermission()
const isQuoter = hasRole('quoter') || hasRole('admin')
function foldCate() {
  if (breakpoints.isSmaller('tablet')) {
    drawerMenuOpen.value = true
    return
  } else {
    showCate.value = !showCate.value
  }
}

const nameAlias = (name) => {
  if (!c28.value.length) return ''
  const names = c28.value[0].globalValue.split(',')
  const index = names.findIndex((i) => name.includes(i))
  if (index > -1) {
    name = name.replace(names[index], '')
  }
  return name
}

function MessageIcon({ type }) {
  if (type === 'success') {
    return (
      <div class="bg-sky-100 dashboard-icon">
        <div
          class="icon-[tabler--message] text-sky-500"
          role="img"
          aria-hidden="true"
        ></div>
      </div>
    )
  } else if (type === 'warning') {
    return (
      <div class="bg-red-100 dashboard-icon">
        <div
          class="icon-[pajamas--warning] text-red-500"
          role="img"
          aria-hidden="true"
        ></div>{' '}
      </div>
    )
  }
}

async function init() {
  getConfig()
  let err, res
  ;[err, res] = await to(ProductAPI.getManageProductCategory())

  if (!err) {
    categories.value = nestedCategories(res.data)
    const filterEmptyCategories = (categories) => {
      return categories.filter((item) => {
        if (item.children && item.children.length > 0) {
          item.children = filterEmptyCategories(item.children)
        }
        if (
          (item.sellingWare === null || item.sellingWare.length === 0) &&
          (!item.children || item.children.length === 0)
        ) {
          return false
        }
        return true
      })
    }
    categories.value = filterEmptyCategories(categories.value)
    // console.log(categories.value, 333)
  }
  ;[err, res] = await to(NoticeAPI.list())
  if (!err && res.data.code === 200) {
    res.data.rows.map((item) => {
      const i = item.noticeTitle.split('：')
      item.title = i[0]
      item.content = i[1]
      if (item.title === '温馨提醒') {
        item.type = 'success'
      } else if (item.title === '维护通知') {
        item.type = 'warning'
      } else {
        item.type = 'info'
      }
    })
    board.value = res.data.rows
  }
  ;[err, res] = await to(BoxConfigAPI.getBoxList({ page: 1, pageSize: 100 }))

  configs.value = ['cutSpace', 'cutShortLayer', 'cutLongLayer'].map((code) => {
    return res.data.records.find((i) => i.intermediateBoxCode === code)
  })
  const { code } = route.query
  if (code) handleProductSelect([code])
}

checkEnv()
function checkEnv() {
  // const { hasPermission } = usePermission(['quotation:all:quotation'])
  // if (!hasPermission) {
  //   return ElMessage.error('无权限')
  // }
  init()
}

function handleCraftChange(val) {
  // 辅助函数：安全获取 Symbol(__PARENT) 的值
  const getSymbolParent = (obj) => {
    if (!obj || typeof obj !== 'object') return null
    const symbols = Object.getOwnPropertySymbols(obj)
    const parentSym = symbols.find((sym) => sym.description === '__PARENT')
    return parentSym ? obj[parentSym] : null
  }

  // 检查是否存在两层或以上的 __PARENT 嵌套
  const parent1 = getSymbolParent(val)
  const parent2 = parent1 ? getSymbolParent(parent1) : null

  // 如果存在两层父级（即 val -> parent1 -> parent2），则跳过
  if (parent2 != null) {
    return // 不执行任何操作
  }

  // ========== 原有逻辑开始 ==========
  const craftConfigMap = {
    'EC-YXJD': { cutSpace: '0', cutShortLayer: '7', cutLongLayer: '7' },
    'EC-ZCJD': { cutSpace: '0', cutShortLayer: '7', cutLongLayer: '7' },
    'EC-JG-YKL': { cutSpace: '0', cutShortLayer: '1', cutLongLayer: '1' }
  }

  const matchedCraft = val.select_craft_list?.find((i) =>
    Object.keys(craftConfigMap).includes(i.effect_craft_code)
  )

  if (matchedCraft) {
    configParams.value = { ...craftConfigMap[matchedCraft.effect_craft_code] }
  } else {
    configParams.value = null
  }
  // ========== 原有逻辑结束 ==========
}

function nestedCategories(data) {
  const ret = []
  const temp = data
  for (const item of data) {
    if (!item.parentCateCode) {
      ret.push(item)
    } else {
      const target = temp.find(
        (i) => i.sellingWareCateCode === item.parentCateCode
      )
      if (target) {
        ;(target.children ? target.children : (target.children = [])).push(item)
      }
    }
  }
  return ret
}
function bindEvent(ev) {
  if (ev.code === (productHotkeyClear.value[0] ?? 'F4')) {
    ev.preventDefault()
    setTimeout(() => {
      quoteFormRef.value.clearQuote()
      ElMessage.success('清空成功')
    })
  }
  if (ev.code === (fillQuoteOrderHotkey.value[0] ?? 'F3')) {
    ev.preventDefault()
    dialogVisible.value = true
  }
}

onMounted(() => {
  window.resetProductValue = () => {
    productRef.value?.resetValue()
  }

  nextTick(() => {
    isMounted.value = true
  })
  window.addEventListener('keydown', bindEvent)
})

onUnmounted(() => {
  window.removeEventListener('keydown', bindEvent)
})

watch(
  () => route.query.code,
  () => {
    handelReceiveQuoteDetailFlag.value = false
    if (!route.query.code) {
      ware.value = null
    } else {
      handleProductSelect([route.query.code])
    }
  }
)
function navigate(params) {
  router.push({
    name: 'QuotatePage',
    query: {
      ...params
    }
  })
}
const getDetailHistory = []
async function handleProductSelect([code], setCategoryWares = true) {
  productLoading.value = true
  ware.value = null
  getDetailHistory.push(code)
  router.push({ query: { ...route.query, code } })
  const [err, res] = await to(
    ProductAPI.getCommodityDetail({
      category: [],
      code,
      conditions: '',
      page: 0,
      pageSize: 0,
      required: '',
      type: ''
    })
  )
  if (getDetailHistory.at(-1) !== code) return
  res.data = JSON.parse(pakoParse(res.msg))
  ware.value = res.data
  // if (defaultData.value) {
  //   defaultData.value.originalCraftAttrList =
  //     ware.value.productDetailsVo.craftAttrList
  //   console.log(222, defaultData.value)
  // }
  if (setCategoryWares && !nowCategory.value.startsWith('merged')) {
    setCurrentCategoryWares(res.data)
  }
  nextTick(() => {
    quoteFormRef.value.clearQuote()
  })
  productLoading.value = false
}

async function handleFillOrder() {
  if (!quoteOrderCode.value) {
    ElMessage.error('请输入单号')
    return
  }

  try {
    dialogLoading.value = true
    const [err, res] = await to(
      QuoteAPI.getQuoteProdSnapshot({
        quoteOrderCode: quoteOrderCode.value
      })
    )

    if (!err && res) {
      defaultData.value = res.data[0]
      dialogVisible.value = false
      fillPropertaryContent.value = res.data
        .map((i) =>
          i.own_attr
            .filter((attr) =>
              [KEY_TYPE_ENUM.INTEGER, KEY_TYPE_ENUM.TEXT].includes(
                attr.attr_type
              )
            )
            .map((attr) => {
              return attr.attr_value
            })
            .join('*')
        )
        .join('\n')
      navigate({ code: res.data[0].sellingWareCode })
      quoteOrderCode.value = ''

      // if (ware.value) {
      //   defaultData.value.originalCraftAttrList =
      //     ware.value.productDetailsVo.craftAttrList.map((attr) =>
      //       getAttrs(JSON.parse(JSON.stringify(attr)))
      //     )
      //   syncWidgetCraftList(
      //     defaultData.value.widget_list,
      //     ware.value.productDetailsVo.widgetList
      //   )
      // }
      // console.log(333, defaultData.value, ware.value, 'BJ2025111446C8')
    }
  } catch (error) {
  } finally {
    dialogLoading.value = false
  }
}
// 有ware就这里赋值，没有ware就去handleProductSelect赋值
function syncWidgetCraftList(targetList, sourceList) {
  if (!Array.isArray(targetList) || !Array.isArray(sourceList)) return

  for (let i = 0; i < targetList.length; i++) {
    const target = targetList[i]
    const source = sourceList[i]

    if (!target || !source) continue

    // 同步 craftAttrList（深拷贝）
    if (Array.isArray(source.craftAttrList)) {
      target.originalCraftAttrList = source.craftAttrList.map((attr) =>
        getAttrs(JSON.parse(JSON.stringify(attr)))
      )
    }

    // 如果两边都有子 widgetList，则递归同步
    if (Array.isArray(target.widget_list) && Array.isArray(source.widgetList)) {
      syncWidgetCraftList(target.widget_list, source.widgetList)
    }
  }
}

function handleClearCache() {
  quoteFormRef.value.clearQuote()
}

const nowCategory = ref('')
function setCurrentCategoryWares(sellingWareCate) {
  const { sellingWareCateCode } = sellingWareCate

  const cateCache = customProducts.value.find(
    (cate) => cate.sellingWareCateCode === sellingWareCateCode
  )
  nowCategory.value = sellingWareCateCode
  // 先检查是否为合并的分类
  const mergedCategory = customProducts.value?.find(
    (cate) => cate.sellingWareCateCode === sellingWareCateCode && cate.isMerged
  )

  if (mergedCategory && mergedCategory.mergedFrom) {
    // 如果是合并分类，获取所有被合并分类的产品
    currentCategoryWares.value = []

    // 收集所有原始分类的产品
    mergedCategory.mergedFrom.forEach((category) => {
      // 尝试从原分类中查找完整分类信息
      const originalCategory = findCategoryInTree(
        categories.value,
        category.sellingWareCateCode
      )
      if (
        originalCategory &&
        originalCategory.sellingWare &&
        originalCategory.sellingWare.length
      ) {
        // 添加原始分类中的所有产品
        currentCategoryWares.value = [
          ...currentCategoryWares.value,
          ...originalCategory.sellingWare
        ]
      } else if (category.sellingWare && category.sellingWare.length) {
        // 如果在原始树中找不到，使用合并分类中保存的产品信息
        currentCategoryWares.value = [
          ...currentCategoryWares.value,
          ...category.sellingWare
        ]
      }
    })
  } else {
    // 原有逻辑保持不变 - 处理非合并分类
    function getCate(cates) {
      for (const cate of cates) {
        if (cate.sellingWareCateCode === sellingWareCateCode) {
          return cate
        }
        if (cate.children) {
          const res = getCate(cate.children)
          if (res) return res
        }
      }
    }

    const cate = getCate(categories.value)

    if (cate && cate.sellingWare) {
      currentCategoryWares.value = cate.sellingWare
    } else {
      currentCategoryWares.value = []
    }
    if (currentCategoryWares.value && cateCache && cateCache.sellingWare) {
      currentCategoryWares.value.forEach((ware) => {
        const i = cateCache.sellingWare.find(
          (i) => i.sellingWareCode === ware.sellingWareCode
        )
        if (i) {
          ware.sortNo = i.sortNo
        }
      })
    }
  }
}

// 递归查找分类树中的特定分类
function findCategoryInTree(categories, sellingWareCateCode) {
  for (const category of categories) {
    if (category.sellingWareCateCode === sellingWareCateCode) {
      return category
    }

    if (category.children && category.children.length) {
      const found = findCategoryInTree(category.children, sellingWareCateCode)
      if (found) return found
    }
  }

  return null
}

window._systemProductQuotes = systemProductBatchQuotes

async function systemProductQuotes(value) {
  setTimeout(async () => {
    quoteFormRef.value.quote()
  })
}

// 阶梯报价
async function systemProductBatchQuotes() {
  loading.value = true
  const [form] = productRef.value.getRealForm()
  const [productForm] = productRef.value.getForm()
  const BASLAttr = form.own_attr.find((attr) => attr.attr_code === 'BA-SL')
  const [err, res] = await to(
    QuoteAPI.systemProductQuotes(
      {
        ...form,
        ...Object.entries(formParams.value).reduce(
          (acc, cur) => ({
            ...acc,
            [cur[0]]: cur[1]
          }),
          {}
        ),
        __model: productForm.__model
      },
      {
        num: BASLAttr.attr_value
      }
    )
  )
  if (!err) {
    const result = quoteFormRef.value.setResult(res.data, true, false)
    copy(result)
  }
  loading.value = false
}

const convert = async () => {
  if (content.value === '') return ElMessage.error('请输入需要转换的内容')
  dialogLoading.value = true

  try {
    const [err, res] = await to(
      QuoteAPI.getSdProfitPrice({ priceDetail: content.value })
    )
    if (!err) {
      content2.value = res.msg
      copy(res.msg)
      ElMessage.success('复制成功')
    }
    dialogLoading.value = false
  } catch (e) {
    dialogLoading.value = false
  }
}
const close = () => {
  dialogOpen.value = false
  content.value = ''
  content2.value = ''
}
const handleCommand = (val) => {
  if (val.match(/回填单号/)) {
    selectItem.value = '回填单号'
    dialogVisible.value = true
  } else if (val === '编辑分类') {
    selectItem.value = '编辑分类'
    openCustomProductDialog()
  } else if (val === '控制台') {
    selectItem.value = '控制台'
    toPermission()
  }
}

function toPermission() {
  window.open(getSystem('permission'))
}

// 打开自定义产品对话框
function openCustomProductDialog() {
  productDialogVisible.value = true
  if (selectedProducts.value.length === 0 && customProducts.value) {
    selectedProducts.value = [...customProducts.value]
  }
}

// 保存自定义产品
async function saveCustomProducts() {
  await setCache('customProductsCache', selectedProducts.value)
  customProducts.value = [...selectedProducts.value]
  productDialogVisible.value = false
  ElMessage.success('保存成功')
}

function handelReceiveQuoteDetail(val) {
  handelReceiveQuoteDetailFlag.value = val
}
</script>
<style lang="scss">
.width {
  width: 100%;
}

.parend {
  &:hover {
    .steps {
      display: block;
    }
  }
}

.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.2s ease;
}

.slide-left-enter-from,
.slide-left-leave-to {
  transform: translateX(-100%);
}
</style>
<style scoped>
:deep(.el-textarea__inner) {
  height: 100%;
}
:deep(.el-dropdown__caret-button) {
  width: 14px;
  height: 100%;
}
/* :deep(.el-button, .el-button.is-round) {
  padding: 0px 5px;
} */

:deep(.el-button-group > .el-button:not(:last-child)) {
  margin-right: 0px;
}

/* 在你的 CSS 文件中添加这个类 */
.hide-scrollbar {
  scrollbar-width: none; /* Firefox 隐藏滚动条 */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none; /* Chrome 和 Safari 隐藏滚动条 */
}
</style>

<template>
  <!-- 产品详情----报价页 -->
  <div
    class="overflow-y-auto pb-[70px]"
    :class="openResultFlag ? 'h-[calc(100%-290px)]' : 'h-[calc(100%-60px)]'"
    v-loading="!mess"
    ref="scrollContainer"
    :element-loading-text="!mess ? '报价中...' : ''"
  >
    <GoodsInfoCategory></GoodsInfoCategory>
    <div
      class="min-h-[58vh] w-[1430px] mx-auto sm:w-full sm:ml-0 sm:text-xs sm:block sm:overflow-y-scroll sm:h-full relative flex rounded-md pb-[30px] flex-col mt-[60px]"
      ref="scroll"
      style="overscroll-behavior: none"
    >
      <div class="flex h-full">
        <div
          class="w-4/5 bg-white sm:w-[96%] sm:mx-auto rounded-md z-[1] mt-[30px] min-h-[58vh]"
          style="box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.08)"
        >
          <div class="w-full bg-white rounded sm:h-full h-full">
            <div
              class="flex p-4 sm:h-auto sm:px-0 sm:mx-0 relative w-full h-full overflow-y-scroll"
            >
              <div
                class="absolute top-0 left-0 w-full h-full z-[50]"
                v-if="route.query.shareNo || disabled"
                style="background: rgba(243, 244, 246, 0.3)"
              ></div>
              <div
                :class="[
                  route.query.shareNo || disabled ? 'pointer-events-none' : '',
                  'w-full h-full border-gray-300'
                ]"
              >
                <Quotate
                  style="--product-primary: var(--el-color-primary)"
                  v-if="defaultData || goodsGoodsDetail"
                  :key="key"
                  :ware="goodsGoodsDetail"
                  :defaultData="route.query.shareNo ? defaultData[0] : null"
                  ref="productRef"
                  :productDetails="goodsGoodsDetail"
                  :flag="route.query.shareNo ? true : false"
                  :unit-map="configs"
                  :shareFlag="route.query.shareNo ? true : false"
                  :share="route.query.shareN ? true : false"
                  @product-cache="quotate"
                  @changeNum="changeNum"
                  @handleClearCache="clearCache"
                />
              </div>
            </div>
          </div>
        </div>

        <div
          class="w-1/5 ml-5 sm:w-[96%] sm:mx-auto sm:mt-5 rounded-md my-[30px]"
        >
          <!-- 报价卡片区域 -->
          <div>
            <div
              class="w-full flex justify-center items-end rounded-t h-[50px]"
              style="
                background: linear-gradient(to bottom, var(--app-green), #fff);
              "
            >
              <div
                class="w-[100px] h-[80%] rounded-t bg-white flex justify-center items-center text-sm leading-6 text-slate-900 font-semibold"
              >
                商品展示
              </div>
            </div>

            <el-collapse v-model="activeNames" @change="handleChange">
              <el-collapse-item name="1">
                <template #title>
                  <div class="flex items-center pl-4">
                    <div class="bg-appGreen w-1 h-4 mr-2"></div>
                    <div class="leading-6">图片展示</div>
                  </div>
                </template>
                <div class="w-full px-4 box-border relative">
                  <el-image
                    v-if="goodsGoodsDetail"
                    :src="goodsGoodsDetail.sellingWareUrl"
                    fit="cover"
                    class="w-full h-[334px] rounded-md"
                  />
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </div>
      <!-- 商品详情 -->
      <div
        class="flex mt-8 w-full flex-col"
        v-if="isRichTextNotEmpty(goodsGoodsDetail?.sellingWareIntroduce)"
      >
        <div
          class="bg-white w-[calc(80%-16px)] rounded p-8"
          style="box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12)"
        >
          <div class="text-lg font-bold">商品介绍</div>
          <div
            v-if="isRichTextNotEmpty(goodsGoodsDetail?.sellingWareIntroduce)"
          >
            <div
              v-html="goodsGoodsDetail?.sellingWareIntroduce"
              class="rich-content"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部 bottomBar -->
    <div
      class="fixed w-full left-0 bottom-0 bg-white flex z-[51]"
      style="box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.12)"
    >
      <div class="absolute right-14 -top-8 cursor-pointer" @click="openResult">
        <div
          class="bg-appGreen text-white px-5 py-2 text-xs font-medium relative"
          style="clip-path: polygon(15% 0, 85% 0, 100% 100%, 0 100%)"
        >
          报价结果
        </div>

        <!-- 右上角圆形 -->
        <div
          class="absolute -top-2 right-2 w-[16px] h-[16px] bg-white text-appGreen rounded-full flex items-center justify-center text-sm font-bold border-2 border-appGreen"
        >
          {{ route?.query?.shareNo ? 1 : quotateList.length }}
        </div>
      </div>

      <!-- 大容器 -->
      <div
        class="w-[94%] mx-auto flex items-center transition-all duration-300"
        :class="
          openResultFlag
            ? 'h-[290px] py-[30px]'
            : 'h-[60px] items-center justify-end py-[15px]'
        "
      >
        <!-- 报价结果 -->
        <div
          class="relative overflow-y-hidden w-full h-full py-[15px] px-[20px] rounded-lg shadow-12"
          v-show="openResultFlag"
        >
          <!-- 报价结果标签 -->
          <div class="flex h-[10%] w-full mb-1">
            <label class="text tracking-widest">报价结果</label>
          </div>
          <!-- 报价结果卡片大容器 -->
          <div class="flex h-[85%] w-full">
            <!-- 左滚动按钮 -->
            <div class="h-full flex justify-center items-center">
              <div
                :class="[
                  'absolute left-2 w-[30px] h-[30px] bg-gray-300/80 backdrop-blur-md text-white rounded-full cursor-pointer flex justify-center items-center hover:bg-appGreen transition-all'
                ]"
                v-if="isOverflow"
                @click.stop="toRight(false)"
              >
                <el-icon size="16px"><ArrowLeft /></el-icon>
              </div>
            </div>
            <div
              class="overflow-x-scroll whitespace-nowrap flex"
              ref="quotateRef"
            >
              <!-- 报价结果卡片 -->
              <div
                v-for="row in quotateList"
                @click="row.flag = !row.flag"
                class="h-full min-w-[350px] cursor-pointer mr-2 pt-2"
              >
                <div class="rounded-lg h-full w-full p-2 bg-[#f8f8f8]">
                  <!-- 报价结果卡片按钮组 -->
                  <div class="flex w-full h-6 justify-between items-center">
                    <div class="w-6 h-6 flex items-center justify-center">
                      <el-checkbox
                        v-model="row.flag"
                        @click="row.flag = !row.flag"
                      />
                    </div>
                    <span
                      class="icon-[icon-park-outline--close-one] w-[18px] h-[18px] cursor-pointer sm:hidden text-red-400 hover:text-appGreen"
                      role="img"
                      @click.stop="delQuote(row)"
                      aria-hidden="true"
                    ></span>
                  </div>
                  <!-- 报价结果卡片内容区域 -->
                  <div class="w-full -mt-6 h-full flex items-center px-4">
                    <div class="text-sm text-gray-700 flex h-full items-center">
                      <img
                        :src="row.sellingWareUrl"
                        class="w-[60px] h-[60px] rounded-md"
                        alt=""
                      />
                    </div>
                    <div
                      class="ml-4 overflow-y-scroll h-full w-full pt-1 text-xs text-gray-500 leading-5"
                      style="white-space: pre-line"
                    >
                      {{ row.priceDetail }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- 右滚动按钮 -->
            <div class="h-full flex justify-center items-center">
              <div
                :class="[
                  'absolute right-2 w-[30px] h-[30px] bg-gray-300/80 backdrop-blur-md text-white rounded-full cursor-pointer flex justify-center items-center hover:bg-appGreen transition-all'
                ]"
                v-if="isOverflow"
                @click.stop="toRight(true)"
              >
                <el-icon><ArrowRight /></el-icon>
              </div>
            </div>
          </div>
        </div>
        <!-- 报价详情 -->
        <div
          class="ml-8 flex flex-col items-center h-full py-[15px] px-[20px] w-[450px] rounded-lg shadow-12"
          v-show="openResultFlag"
        >
          <div class="flex h-[10%] w-full">
            <label class="text tracking-widest">报价详情</label>
          </div>
          <div class="flex h-[90%] w-full py-2">
            <div
              class="p-1 text-sm text-gray-500 overflow-y-auto leading-5 border border-gray-200 rounded-md"
              style="white-space: pre-line"
            >
              {{
                result?.priceDetail ? result.priceDetail : '商品报价展示详情'
              }}
            </div>
          </div>
        </div>
        <!-- 报价按钮 -->
        <div
          class="h-full flex"
          :class="
            openResultFlag
              ? 'flex-col ml-8 min-w-[100px] w-[100px] max-w-[100px] justify-end'
              : 'items-center justify-end'
          "
        >
          <div v-if="!route.query.shareNo">
            <el-dropdown
              :teleported="false"
              trigger="click"
              :disabled="allLoading"
            >
              <div
                class="w-[100px] bg-appGreen h-[32px] rounded flex justify-center items-center text-white text-center cursor-pointer"
                :class="
                  allLoading
                    ? 'opacity-60 cursor-not-allowed'
                    : 'cursor-pointer'
                "
              >
                <div class="ml-3 flex justify-center items-center">
                  数量报价
                  <span
                    class="icon-[icon-park-outline--down] ml-0.5 text-base"
                    role="img"
                    aria-hidden="true"
                  ></span>
                </div>
              </div>

              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-for="row in recommends">
                    <div
                      class="flex justify-between items-center"
                      @click="quotate(row.num)"
                    >
                      <span>数量：{{ row.num }}</span>
                      <span v-if="row.price" class="ml-2"
                        >价格：{{ row.price }}
                      </span>
                      <el-button v-else text type="primary"> 报价 </el-button>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <template #default>
                      <div class="flex justify-between">
                        <el-input
                          v-model="customizedNum"
                          placeholder="自定义数量"
                          size="small"
                          @click.stop
                          @focus.stop
                          @keydown.enter.prevent="setNewQuote(customizedNum)"
                        ></el-input>
                        <el-button
                          text
                          @click="setNewQuote(customizedNum)"
                          type="primary"
                          >报价</el-button
                        >
                      </div></template
                    >
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <div v-if="!route.query.shareNo">
            <el-button
              type="primary"
              @click="quotate(null)"
              :loading="allLoading"
              class="w-[100px] rounded-md text-center"
              :class="openResultFlag ? 'mt-2 w-full' : 'ml-2 w-[100px]'"
            >
              商品报价
            </el-button>
          </div>
          <div class="w-full">
            <el-button
              type="primary"
              @click="placeAnOrder"
              :disabled="
                quotateList.filter((i) => i.flag).length === 0 && !result
              "
              :loading="allLoading"
              class="w-[100px] rounded-md text-center"
              :class="openResultFlag ? 'mt-2 w-full' : 'ml-2 w-[100px]'"
            >
              立即下单
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- <Sidebar :scrollContainer="scrollContainer"></Sidebar> -->
</template>
<script setup>
import Quotate from '@/components/quotate'
import AppAPI from '@/api/__generated__/App'
import { useRouter, useRoute } from 'vue-router'
import to from 'await-to-js'
import { ElMessage, ElMessageBox } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import Category from '@/components/Category/index.vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { nextTick, onMounted, ref, watch } from 'vue'
import { useConfig } from '@/hooks'
import user from '@/store/modules/userInfo'
import GoodsInfoCategory from '@/components/GoodsInfoCategory/index.vue'
import { useElementSize } from '@vueuse/core' // 推荐用 VueUse
import Sidebar from '@/components/sdSidebar/index.vue'
import { LoginDialog } from '@/components/Login'
import localForage from 'localforage'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
import useKey from '@qiyin/hooks/useKey'
import { getToken } from '@/utils/auth'

const router = useRouter()
const route = useRoute()
const num = ref(1)
const goodsGoodsDetail = ref()
const productRef = ref(null)
const loading = ref(false)
const goodsDetail = ref([])
const quotateFlag = ref(false)
const detail = ref()
const disabled = ref(false)
const mess = ref(true)
const categories = ref([])
const tableData = ref([])
const tableData2 = ref([])
const tableData3 = ref([])
const result = ref(null)
const quoteScroll = ref(null)
const cateName = ref('')
const defaultData = ref()
const shareGoods = ref()
const productCode = ref('')
const widgetFlag = ref(true)
const scroll = ref(null)
const cateCode = ref()
const allLoading = ref(false)
const customizedNum = ref('')
const recommends = ref([])
const goodsList1 = ref(null)
const goodsList2 = ref(null)
const sellingWare = ref(null)
const quotateList = ref([])
const quotateRef = ref(null)
const isOverflow = ref(false)
const openResultFlag = ref(false)
const emit = defineEmits(['onLoading'])
const scrollContainer = ref(null)
function checkOverflow() {
  nextTick(() => {
    const el = quotateRef.value
    if (el) {
      isOverflow.value = el.scrollWidth > el.clientWidth
    }
  })
}

// 监听报价卡片变化
watch(quotateList, checkOverflow, { deep: true })
// 监听窗口变化
onMounted(() => {
  window.addEventListener('resize', checkOverflow)
  checkOverflow()
})
onUnmounted(() => {
  window.removeEventListener('resize', checkOverflow)
})

const activeNames = ref(['1', '2'])
//正常下单的价格字段
const priceType = ref('priceWithoutTax')
//分享单的价格字段
const sharePriceType = ref('quoteOrderAmount')
const commends = [
  {
    num: 100,
    price: ''
  },
  {
    num: 500,
    price: ''
  },
  {
    num: 1000,
    price: ''
  },
  {
    num: 2000,
    price: ''
  },
  {
    num: 5000,
    price: ''
  }
]
const { configs, getConfig } = useConfig(2)

const [key, updateKey] = useKey()
const form = reactive({
  page: 1,
  pageSize: 1000,
  conditions: '',
  code: '',
  category: [],
  type: '',
  togetherType: '',
  orgCode: '',
  sellingWareIntroduce: ''
})

// 立即下单
const placeAnOrder = async () => {
  if (route.query.shareNo) {
    const row = {
      ...result.value,
      quoteSnapshotCode: result.value.quoteOrderNo,
      priceNum: shareGoods.value.sellingWareNum,
      totalPrice: Number(shareGoods.value[sharePriceType.value]) / 100,
      weight: shareGoods.value.sellingWareWeight,
      priceDetail: shareGoods.value.quoteOrderSummary,
      goodsDetail: defaultData.value[0],
      sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
      size: defaultData.value.own_attr,
      sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode,
      shareNo: route.query.shareNo,
      sellingWareDetail: goodsGoodsDetail.value
    }

    await localForage.removeItem('goods')
    await localForage.setItem('goods', JSON.stringify([row]))
    if (!user().userInfo.userName) {
      router.push({
        path: '/login',
        query: {
          inviteCode: shareGoods.value?.inviteCode,
          redirect: '/confirmOrderInformation'
        }
      })
      return
    }
    router.push({
      path: '/confirmOrderInformation'
    })
  } else {
    let arr = quotateList.value.filter((i) => i.flag)

    if ((Array.isArray(arr) && arr.length == 0) || !arr) {
      ElMessage.warning('请选中至少一项报价结果')
      return
    }

    arr.forEach((item) => {
      const row = {
        ...item,
        size: goodsDetail.value[0].own_attr,
        sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode,
        sellingWareUrl: goodsGoodsDetail.value.sellingWareUrl,
        sellingWareCateCode: goodsGoodsDetail.value.sellingWareCateCode,
        sellingWareCateName: goodsGoodsDetail.value.sellingWareCateName,
        totalPrice: item[[priceType.value]]
      }

      row.size.map((item2) => {
        if (item2.attr_code === 'BA-SL') {
          item2.attr_value = Number(row.priceNum)
        }
      })
    })
    if (arr.length === 0) {
      const row = {
        ...result.value,
        size: goodsDetail.value[0].own_attr,
        sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode,
        sellingWareUrl: goodsGoodsDetail.value.sellingWareUrl,
        sellingWareCateCode: goodsGoodsDetail.value.sellingWareCateCode,
        sellingWareCateName: goodsGoodsDetail.value.sellingWareCateName,
        sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
        sellingWareName: goodsGoodsDetail.value.sellingWareName,
        totalPrice: result.value[[priceType.value]]
      }

      row.size.map((item2) => {
        if (item2.attr_code === 'BA-SL') {
          item2.attr_value = Number(row.priceNum)
        }
      })
      arr.push(row)
    }
    await localForage.removeItem('goods')
    await localForage.setItem('goods', JSON.stringify(arr))

    router.push({
      path: '/confirmOrderInformation'
    })
    // const code = await send();
    // if (code) {

    // }
  }
}
const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt('1000', 2) })
  )
  if (!err) {
    let data = res.data
    let arr = data.filter(
      (i) => i.sellingWareCateCode == goodsGoodsDetail.value.sellingWareCateCode
    )
    cateName.value = arr[0].cateName
    data.map((i) => {
      i.flag = false
    })
    const tree = arrayToTree(data, 'sellingWareCateCode')
    addPropertyToTree(tree, 'cateName', 'sellingWareCateCode')
    categories.value = tree
  }
}
function isRichTextNotEmpty(html) {
  if (!html) return false
  // 去掉所有标签、空格、换行、&nbsp;等
  const text = html
    .replace(/<[^>]+>/g, '') // 去标签
    .replace(/&nbsp;/gi, '') // 去&nbsp;
    .replace(/\s+/g, '') // 去空白字符
    .replace(/[\r\n]/g, '') // 去换行
    .trim()

  return !!text
}

const getGoods = async (val) => {
  emit('onLoading', true)
  allLoading.value = true
  const [err, res] = await to(
    AppAPI.getSellingWareDetails({
      code: val
    })
  )
  if (!err && res.data) {
    let data = JSON.parse(pakoParse(res.data)).data
    if (data.productDetailsVo.widgetList.length === 0) {
      widgetFlag.value = false
    } else {
      widgetFlag.value = true
    }
    recommends.value = JSON.parse(JSON.stringify(commends))

    customizedNum.value = ''
    goodsGoodsDetail.value = data

    productCode.value = data.productDetailsVo.finishedProductCode
    cateCode.value = data.sellingWareCateCode

    data.productDetailsVo.proprietaryAttrList.map((item) => {
      if (item.attrCode == 'BA-SL') {
        if (
          item.attrValueDefault > data.sellingWareMinNum &&
          item.attrValueDefault < data.sellingWareMaxNum
        ) {
          num.value = item.attrValueDefault
        } else {
          num.value = data.sellingWareMinNum
        }
      } else {
      }
    })

    if (data.sellingWareTypeCode === 'SELL-TY-FINISH') {
      disabled.value = true
    } else {
      disabled.value = false
    }
    allLoading.value = false
    emit('onLoading', false)
  }
  allLoading.value = false
  emit('onLoading', false)
}

const handleChange = (val) => {
  // productRef.value.setValue(productCode.value + '.BA-SL', val)
}
function removeCircularReferences(obj, seen = new Set()) {
  if (typeof obj !== 'object' || obj === null) return obj

  if (seen.has(obj)) {
    return '[Circular]'
  }
  seen.add(obj)

  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      obj[key] = removeCircularReferences(obj[key], seen)
    }
  }

  seen.delete(obj)
  return obj
}
function getNow() {
  const date = new Date()
  const pad = (n) => n.toString().padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

// 商品报价
async function quotate(num = null) {
  let [form] = cloneDeep(productRef.value.getRawForm())
  form = removeCircularReferences(form)

  form.mate_attr.map((item) => {
    let arr = item.attr_value.split(',')
    if (arr.length > 1 && arr[0] == arr[1]) {
      item.attr_value = arr[0]
    }
  })
  form.split = true
  form.cutSpace = '1.5'
  form.cutShortLayer = '15'
  form.cutLongLayer = '10'

  const quotes = [form]

  quotes[0].own_attr.map((item) => {
    if (item.attr_code == 'BA-SL' && num) {
      item.attr_value = num
    }
  })
  goodsDetail.value = quotes

  try {
    allLoading.value = true
    emit('onLoading', true)
    customizedNum.value = ''
    quotateFlag.value = true

    // // 单价计算
    // if (!num) {
    //   num = 1
    // }

    /**
     * 计算价格（不含税），保留两位小数并返回字符串（自动补 .00）
     * @param num 数量（可选）
     * @returns 字符串，如 "12.00" 或 "12.99"
     */
    function getPriceWithoutTax(num) {
      const price = tableData.value[0].sellingWarePerPrice || 0

      const result = num ? (price * num) / 100 : price / 100

      // 保留两位小数并转为字符串（自动补0）
      return result.toFixed(2)
    }

    // 找到tableData里面finishedProductCode 和quotes里面prod_code相同的数据
    const prodTableFormat = tableData.value.find(
      (item) => item.finishedProductCode == quotes[0].prod_code
    )

    // 成品报价
    if (prodTableFormat?.sellingWareTypeCode == 'SELL-TY-FINISH') {
      if (!getToken()) {
        LoginDialog.show()
          .then(() => {})
          .catch(() => {})
        allLoading.value = false
        emit('onLoading', false)
        return
      }
      let str = ''
      quotes[0].mate_attr.map((item) => {
        item.select_sku_list.map((item2) => {
          str += item2.material_sku_name
        })
      })
      quotes[0].craft_attr.map((item) => {
        item.select_craft_list.map((item2) => {
          str += item2.effect_craft_name
        })
      })
      quotes[0].own_attr.map((item, index) => {
        if (item.attr_code != 'BA-SL') {
          if (index == quotes[0].own_attr.length - 2) {
            str += item.attr_value + '厘米'
          }
        } else {
          num = item.attr_value
        }
      })

      result.value = {
        ...prodTableFormat,
        totalPrice: 0,
        createTime: getNow(),
        priceWithoutTax: getPriceWithoutTax(num),
        priceNum: num,
        priceModel: '1',
        priceDetail: `${prodTableFormat.sellingWareName}\n规格：${num}个_1款${str ? '_' + str : str}\n总价：${getPriceWithoutTax(num)}元`,
        weight: 0,
        volume: '0.00',
        firstResult: [],
        eachSizePrice: [],
        quoteSnapshotCode: '',
        craftAttrCodes: [],
        produceType: '',
        combType: '',
        fromProductVOS: [],
        size: quotes?.[0]?.own_attr ?? [],
        goodsDetail: {
          ...quotes[0]
        }
      }

      ElMessage.success('商品报价成功')

      result.value.weight = Number(result.value.weight).toFixed(2)
      result.value.priceDetail = replacePrice(
        result.value.priceDetail,
        result.value[priceType.value]
      )
      quotateList.value.push({
        sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
        sellingWareName: goodsGoodsDetail.value.sellingWareName,
        sellingWareUrl: goodsGoodsDetail.value.sellingWareUrl,
        flag: true,
        ...result.value,
        totalPrice: result.value[priceType.value]
      })

      nextTick(() => {
        quotateRef.value.scrollBy({
          left: 500,
          behavior: 'smooth'
        })
      })

      if (num) {
        let arr = recommends.value.filter((i) => i.num == num)
        if (arr.length) {
          arr[0].price = result.value[priceType.value]
        } else {
          recommends.value.push({
            num: num,
            price: result.value[priceType.value]
          })
        }
      }

      allLoading.value = false
      emit('onLoading', false)
      openResultFlag.value = true
      return 200
    } else {
      // const pakoEncodeStr = pakoEncode(JSON.stringify(quotes[0]))
      // const pakoEncodeParse = pakoParse(JSON.stringify(pakoEncodeStr))
      const res = await AppAPI.ownerProductQuote({
        data: pakoEncode(JSON.stringify(quotes[0]))
      })

      if (res.code == 200) {
        ElMessage.success('商品报价成功')
        result.value = res.data
        result.value.weight = Number(result.value.weight).toFixed(2)
        result.value.priceDetail = replacePrice(
          result.value.priceDetail,
          res.data[priceType.value]
        )
        quotateList.value.push({
          createTime: getNow(),
          sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
          sellingWareName: goodsGoodsDetail.value.sellingWareName,
          sellingWareUrl: goodsGoodsDetail.value.sellingWareUrl,
          flag: true,
          ...res.data,
          totalPrice: res.data[priceType.value]
        })

        nextTick(() => {
          quotateRef.value.scrollBy({
            left: 500,
            behavior: 'smooth'
          })
        })

        if (num) {
          let arr = recommends.value.filter((i) => i.num == num)
          if (arr.length) {
            arr[0].price = res.data[priceType.value]
          } else {
            recommends.value.push({
              num: num,
              price: res.data[priceType.value]
            })
          }
        }

        allLoading.value = false
        emit('onLoading', false)
        openResultFlag.value = true
        return res.code
      } else {
        allLoading.value = false
        emit('onLoading', false)
        return null
      }
    }
  } catch (err) {
    // console.log(err)
    allLoading.value = false
    emit('onLoading', false)
    return null
  }
}
function replacePrice(originalStr, newPrice) {
  return originalStr.replace(/总价：\d+\.?\d*/g, `总价：${newPrice}`)
}
const changeNum = (val) => {
  nextTick(() => {
    let data = productRef.value.getForm()
    data[0].own_attr.map((item) => {
      if (item.attr_code == 'BA-SL') {
        num.value = Number(item.attr_value)
      }
    })
  })
}

const getGoodesList = async () => {
  let arr = []
  arr = findItemByCode(categories.value, form.category)

  if (arr) {
    const temparr = []
    arr = await getCateAttrCode([arr])

    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].sellingWareCateCode) {
          1
          temparr.push(arr[j].sellingWareCateCode) // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children)
        }
      }

      return temparr
    }
  }

  const body = {
    ...form,
    curStatus: parseInt('1000', 2),
    category: arr === null ? [] : arr === '' ? [] : arr
  }

  const [err, res] = await to(AppAPI.getSellingWareList(body))
  if (!err) {
    tableData.value = res.data.records

    let arr = []
    tableData2.value = []
    res.data.records.map((item, index) => {
      arr.push(item)

      if (arr.length > 7) {
        tableData2.value.push(arr)
        arr = []
      }
      if (index === res.data.records.length - 1 && arr.length > 0) {
        tableData2.value.push(arr)
      }
    })
  }
}

function findItemByCode(arr, code) {
  if (code != '') {
    for (const item of arr) {
      if (item.sellingWareCateCode === code) {
        return item
      }

      if (item.children && item.children.length > 0) {
        const found = findItemByCode(item.children, code)
        if (found) {
          return found
        }
      }
    }
  }

  return null
}

const init = async () => {
  emit('onLoading', true)
  await getConfig()
  if (route.query.shareNo) {
    getLinkDetail()
  } else {
    defaultData.value = null
    goodsGoodsDetail.value = null
    if (!route.query.code) return
    await getGoods(route.query.code)
    await getCateList()
    form.category = goodsGoodsDetail.value.sellingWareCateCode
    getGoodesList()
  }
  emit('onLoading', false)
}
watch(
  () => route.query.code,
  () => {
    init()
  }
)
watch(
  () => route.query.shareNo,
  () => {
    defaultData.value = null
    goodsGoodsDetail.value = null
    if (!route.query.shareNo) return
    getLinkDetail()
  }
)
const openDetail = (val) => {
  router.push({ path: '/goodsInfo', query: { code: val.sellingWareCode } })
  localForage.setItem('link', '/goodsInfo?code=' + val.sellingWareCode)
  init()
  result.value = null
}
const left = (flag) => {
  if (flag) {
    goodsList1.value.scrollBy({
      top: 0,
      left: sellingWare.value[0].offsetWidth,
      behavior: 'smooth'
    })
  } else {
    goodsList1.value.scrollBy({
      top: 0,
      left: -sellingWare.value[0].offsetWidth,
      behavior: 'smooth'
    })
  }
}

const getLinkDetail = async () => {
  allLoading.value = true
  emit('onLoading', true)
  const [err, res] = await to(
    AppAPI.getShareDetail({ shareNo: route.query.shareNo })
  )
  if (!err) {
    // if (user().userInfo.userName === null) {
    //   router.push({
    //     path: "/login",
    //     query: {
    //       distributorCode: res.data.distributorCode,
    //       inviteCode: res.data.inviteCode,
    //       redirect: "/goodsInfo?shareNo=" + route.query.shareNo,
    //     },
    //   });
    //   return;
    // }
    // if (user().userInfo.distributorCode !== res.data.distributorCode) {
    //   const [err1, res1] = await to(AppAPI.logout());
    //   if (!err1) {
    //     removeToken();
    //     user().removeUserInfo();
    //   }
    //   router.push({
    //     path: "/login",
    //     query: {
    //       distributorCode: res.data.distributorCode,
    //       inviteCode: res.data.inviteCode,
    //       redirect: "/goodsInfo?shareNo=" + route.query.shareNo,
    //     },
    //   });
    //   return;
    // }

    shareGoods.value = res.data
    goodsGoodsDetail.value = JSON.parse(
      JSON.parse(pakoParse(res.data.snapWare))
    )

    num.value = res.data.sellingWareNum
    defaultData.value = JSON.parse(pakoParse(res.data.snapProd))
    // defaultData.value.split = true;
    // defaultData.value.cutSpace = "1.5";
    // defaultData.value.cutShortLayer = "15";
    // defaultData.value.cutLongLayer = "10";
    if (defaultData.value[0].widget_list.length) {
      widgetFlag.value = true
    } else {
      widgetFlag.value = false
    }

    res.data.quoteOrderSummary = replacePrice(
      res.data.quoteOrderSummary,
      Number(res.data[sharePriceType.value]) / 100
    )
    result.value = {
      ...res.data,
      priceDetail: res.data.quoteOrderSummary,
      weight: res.data.weight / 1000
    }

    await nextTick()
  }
  allLoading.value = false
  emit('onLoading', false)
}

const handleTree = async (val) => {
  allLoading.value = true
  emit('onLoading', true)
  form.category = val
  await getGoodesList()
  if (tableData.value.length) {
    router.push({
      path: '/goodsInfo',
      query: { code: tableData.value[0].sellingWareCode }
    })
    localForage.setItem(
      'link',
      '/goodsInfo?code=' + tableData.value[0].sellingWareCode
    )
    await getGoods(tableData.value[0].sellingWareCode)
  } else {
    router.push({ path: '/goodsInfo' })
    localForage.setItem('link', '/goodsInfo')
    productCode.value = ''
    if (detail.value) {
      detail.value.innerHTML = ''
    }
    goodsGoodsDetail.value = null
  }
  cateCode.value = val
  // init()

  result.value = null
  allLoading.value = false
  emit('onLoading', false)
}

// 自定义数量报价
const setNewQuote = async (num) => {
  if (!num) return ElMessage.error('请输入数量')
  if (goodsGoodsDetail.value.sellingWareTypeCode !== 'SELL-TY-FINISH') {
    // loading.value = true
    emit('onLoading', true)

    await quotate(num)
    // loading.value = false
    emit('onLoading', false)
  } else {
    let price = (goodsGoodsDetail.value.sellingWarePerPrice / 100) * num
    let arr = recommends.value.filter((i) => i.num === num)
    const [form] = cloneDeep(productRef.value.getRawForm())
    const quotes = [form]

    let str = ''
    quotes[0].mate_attr.map((item) => {
      item.select_sku_list.map((item2) => {
        str += item2.material_sku_name
      })
    })
    quotes[0].craft_attr.map((item) => {
      item.select_craft_list.map((item2) => {
        str += item2.effect_craft_name
      })
    })
    quotes[0].own_attr.map((item, index) => {
      if (item.attr_code != 'BA-SL') {
        if (index == quotes[0].own_attr.length - 2) {
          str += item.attr_value + '厘米'
        } else {
          str += item.attr_value + '*'
        }
      } else {
        item.attr_value = num
      }
    })

    let row = {
      createTime: getNow(),
      priceNum: num,
      totalPrice: (num * goodsGoodsDetail.value.sellingWarePerPrice) / 100,
      weight: Math.ceil(
        (num * goodsGoodsDetail.value.sellingWarePerWeight * 100) / 100
      ),
      priceDetail:
        goodsGoodsDetail.value.sellingWareName +
        '_' +
        str +
        num +
        '\n总价：' +
        (num * goodsGoodsDetail.value.sellingWarePerPrice) / 100,
      goodsDetail: goodsGoodsDetail.value,
      sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
      size: quotes[0].own_attr,
      sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode
    }
    row = removeCircularReferences(row)
    result.value = row

    if (arr.length) {
      arr[0].price = price
    } else {
      recommends.value.push({ num: num, price: price })
    }

    await quotate(num)
    openResultFlag.value = true
  }
}
const clearCache = () => {
  recommends.value = JSON.parse(JSON.stringify(commends))
  customizedNum.value = ''
  if (!route.query.shareNo) {
    result.value = null
  }
}
const delQuote = (row) => {
  console.log(row)
  ElMessageBox.confirm('确认删除该报价吗', '删除报价', {
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(() => {
      quotateList.value = quotateList.value.filter(
        (i) => i.createTime !== row.createTime
      )
      if (row.createTime === result.value.createTime) {
        result.value = null
      }
    })
    .catch(() => {})
}
const toRight = (flag) => {
  if (flag) {
    quotateRef.value.scrollBy({
      left: 400,
      behavior: 'smooth'
    })
  } else {
    quotateRef.value.scrollBy({ left: -400, behavior: 'smooth' })
  }
}

const openResult = () => {
  openResultFlag.value = !openResultFlag.value
}
init()
</script>
<style scoped lang="scss">
::-webkit-scrollbar {
  display: none;
}
.el-input-number {
  width: 100%;
}

.quote {
  padding-left: 8px;
  padding-right: 8px;
}

:deep(.el-collapse) {
  --el-collapse-border-color: none;
  border-radius: 4px;
}

:deep(.el-collapse-item__header) {
  border-top-right-radius: 4px;
}

.glassContainer {
  background: hsla(0, 0%, 100%, 0.3);
  backdrop-filter: blur(7px);
}

.quote__tag-title {
  @apply bg-blue-50 text-xs h-8 flex items-center justify-center border border-solid border-white;
}
.quote__tag {
  @apply h-8 flex items-center text-sm md:text-xs justify-center border-b-0 border-t-0 border-l-0 border-r-0 border-solid border-gray-200;
}

:deep(.rich-content img) {
  @apply max-w-full w-full h-auto block mx-auto;
}

:deep(.rich-content img) {
  @apply max-w-full w-full h-auto block mx-auto;
}
:deep(.rich-content p) {
  @apply m-0 p-0 leading-7;
}
</style>

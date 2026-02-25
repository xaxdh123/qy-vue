<template>
  <div class="pb-5 h-[94vh]">
    <div class="bg-gray-200 ml-[11vw] mr-[1vw] py-2 px-6 flex sm:hidden">
      <span class="text-appGreen my-auto font-bold text-center w-1/12"
        >同类商品:
      </span>
      <span
        v-if="!tableData.length"
        class="ml-4 h-10 leading-10 w-1/12 text-appGreen font-bold"
        >无商品</span
      >
      <div class="flex mt-1 w-11/12" v-else>
        <img
          @click="left(false)"
          class="w-[80px] cursor-pointer"
          src="@/assets/images/left.png"
        />
        <div
          class="w-full overflow-hidden shadow-inner flex bg-white px-4"
          ref="scorll"
          style="scroll-behavior: smooth"
        >
          <div
            :class="{
              'cursor-pointer': true,
              'text-base': true,
              'hover:bg-green-200': true,
              'flex-shrink-0': true,
              'bg-green-200':
                item.sellingWareCode == goodsGoodsDetail.sellingWareCode
            }"
            v-for="(item, index) in tableData"
            :key="index"
            @click="openDetail(item)"
          >
            <div
              class="m-2 p-2 w-28 h-28 bg-[#fdfdfd] shadow-md flex-col flex items-center rounded"
              style="border: 1px solid lightgray"
            >
              <el-image
                class="h-24 rounded-sm w-[80%]"
                :src="item.sellingWareUrl"
                loading="lazy"
              />
              <span class="w-full text-sm text-center mt-1">
                {{ item.sellingWareName }}
              </span>
            </div>
          </div>
        </div>
        <img
          @click="left(true)"
          class="w-[80px] cursor-pointer"
          src="@/assets/images/right.png"
        />
      </div>
    </div>
    <div
      class="h-[calc(83vh-21px-2rem-10rem)] flex-col overflow-y-scroll w-[70vw] ml-[18vw] sm:w-full sm:ml-0 sm:text-xs sm:h-[calc(83vh-24px-4rem)]"
    >
      <div
        class="bg-white flex mx-4 mt-2 rounded shadow sm:mx-0 sm:items-center sm:relative"
      >
        <div class="m-2 px-6 flex-col items-center w-full">
          <div
            class="grid-cols-3 grid gap-y-1 mt-2 text-sm text-gray-700 sm:grid-cols-1 sm:justify-center"
          >
            <span
              >编码:
              <span
                class="text-xl ml-2 sm:text-sm sm:w-2/3 sm:overflow-hidden sm:text-ellipsis sm:whitespace-nowrap"
                >{{ goodsGoodsDetail?.sellingWareCode }}</span
              >
            </span>
            <span
              class="whitespace-nowrap flex items-center sm:w-2/3 sm:overflow-hidden sm:text-ellipsis"
              >名称:
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="goodsGoodsDetail?.sellingWareName"
                placement="top"
              >
                <span
                  class="text-2xl ml-2 tracking-widest font-bold overflow-hidden text-ellipsis whitespace-nowrap inline-block w-52 sm:text-xs"
                  >{{ goodsGoodsDetail?.sellingWareName }}</span
                ></el-tooltip
              >
            </span>
            <span
              >价格:
              <span class="text-2xl ml-2 text-red-500 font-bold sm:text-xs">{{
                goodsGoodsDetail?.sellingWareTypeCode === 'SELL-TY-FINISH'
                  ? '￥' + goodsGoodsDetail?.sellingWarePerPrice / 100
                  : '定制品价格动态计算'
              }}</span>
            </span>
            <span
              >类型:
              <span class="text-xl ml-2 sm:text-xs">
                {{
                  goodsGoodsDetail?.sellingWareTypeCode === 'SELL-TY-FINISH'
                    ? '成品'
                    : '定制品'
                }}
              </span>
            </span>
            <span class="text-xl">
              <span class="text-sm mr-2">销量:</span>
              {{ goodsGoodsDetail?.sellingWareSellNum }}
              <span class="text-sm">件</span>
            </span>
            <div class="flex row-span-2">
              <span class="text-sm mr-2">介绍: </span>
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="goodsGoodsDetail?.sellingWareIntroduce"
                placement="top"
                :raw-content="true"
              >
                <div
                  class="w-[80%] mx-1 px-1 h-[8vh] overflow-hidden sm:h-[2vh]"
                  style="border: 1px solid #eeeeee"
                  ref="detail"
                />
              </el-tooltip>
            </div>
            <span class="text-xl">
              <span class="text-sm mr-2">库存:</span>
              {{ goodsGoodsDetail?.sellingWareStockNum }}
              <span class="text-sm">件</span>
            </span>
            <span class="text-xl">
              <span class="text-sm mr-2">购买限制:</span>
              {{ goodsGoodsDetail?.sellingWareMinNum }} -
              {{ goodsGoodsDetail?.sellingWareMaxNum }}
              <span class="text-sm">件</span>
            </span>
          </div>
        </div>
        <img
          class="w-32 h-full rounded-r sm:block sm:mx-auto sm:order-1 sm:absolute sm:top-8 sm:h-24 sm:w-24 sm:right-3"
          :src="goodsGoodsDetail?.sellingWareUrl"
          alt=""
        />
      </div>
      <div
        class="flex mx-4 mt-3 min-h-[calc(100%-14vh-6*0.25rem)] shadow p-6 bg-white sm:h-auto sm:px-0 sm:mx-0 sm:min-h-0"
        v-loading="!mess"
        element-loading-text="报价中..."
        v-if="goodsGoodsDetail || defaultData"
      >
        <Quotate
          class="h-full rounded w-full"
          :product-detail="[goodsGoodsDetail.productDetailsVo]"
          ref="productRef"
          :unit-map="config"
          @product-cache="quotate"
          @changeNum="changeNum"
          :disabled="route.query.shareNo || disabled"
        />
      </div>
    </div>

    <div
      class="bg-white flex mt-2 rounded shadow w-[calc(70vw-2rem)] ml-[calc(18vw+1rem)] sm:w-full sm:ml-0 sm:flex-wrap sm:justify-center"
    >
      <div
        v-if="goodsGoodsDetail?.sellingWareTypeCode != 'SELL-TY-FINISH'"
        class="w-8/12 flex-col items-center m-4 sm:w-full"
      >
        <div class="w-28 text-base text-gray-500 mb-1">报价结果：</div>
        <div
          class="h-[80%] w-full px-4 py-2 rounded whitespace-pre-wrap"
          style="border: 1px solid #999999"
        >
          {{ result?.priceDetail }}
        </div>
      </div>
      <div v-else class="w-8/12" />
      <div class="num w-4/12 mt-4 flex-col flex items-center sm:w-full">
        <div>
          <span>数量：</span>
          <el-input-number
            :disabled="route.query.shareNo || !mess"
            v-model="num"
            class="mx-4"
            @change="handleChange"
          />
          <el-button
            type="primary"
            @click="send"
            :disabled="route.query.shareNo || !mess"
          >
            {{
              goodsGoodsDetail?.sellingWareTypeCode == 'SELL-TY-FINISH'
                ? '立即下单'
                : '商品报价'
            }}
          </el-button>
        </div>
        <el-button
          type="primary"
          @click="placeAnOrder"
          :disabled="!mess"
          class="button"
          v-if="goodsGoodsDetail?.sellingWareTypeCode !== 'SELL-TY-FINISH'"
          >立即下单
        </el-button>
      </div>
    </div>
  </div>
</template>
<script setup>
import Quotate from '@qiyin/components/productPreview'
import AppAPI from '@/api/__generated__/App'
import { useRouter, useRoute } from 'vue-router'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import Category from '@/components/Category/category.vue'

import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ref } from 'vue'
import { useConfig } from '@/hooks'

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
const showFlag = ref(true)
const categories = ref([])
const tableData = ref([])
const result = ref()
const scorll = ref(null)
const cateName = ref('')
const defaultData = ref()
const shareGoods = ref()
const phoneFlag = ref(false)
const config = ref([])
// const { configs, getConfig } = useConfig(2);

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
const send = async () => {
  mess.value = false

  if (goodsGoodsDetail.value.sellingWareTypeCode == 'SELL-TY-FINISH') {
    const [form] = cloneDeep(productRef.value.getForm())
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
        item.attr_value = num.value
      }
    })

    const row = {
      priceNum: num.value,
      totalPrice:
        (num.value * goodsGoodsDetail.value.sellingWarePerPrice) / 100,
      weight: num.value * goodsGoodsDetail.value.sellingWarePerWeight,
      priceDetail: goodsGoodsDetail.value.sellingWareName + '_' + str,
      goodsDetail: goodsGoodsDetail.value,
      sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
      size: quotes[0].own_attr,
      sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode
    }

    localStorage.setItem('goods', JSON.stringify(row))
    router.push({ path: '/confirmOrderInformation' })
  } else {
    let code = await quotate()

    if (code && code == 200) {
      if (quotateFlag.value) {
        if (quotateFlag.value) {
          const row = {
            ...result.value,

            sellingWareCode: route.query.code,
            goodsDetail: goodsDetail.value[0],
            size: goodsDetail.value[0].own_attr,
            sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode
          }

          result.value = row
          localStorage.setItem('goods', JSON.stringify(row))
        }
      }

      mess.value = true
      return code
    } else {
      mess.value = true
      return null
    }
  }
}
const placeAnOrder = async () => {
  if (route.query.shareNo) {
    const row = {
      priceNum: shareGoods.value.sellingWareNum,
      totalPrice: shareGoods.value.quoteOrderAmount,
      weight: shareGoods.value.sellingWareWeight,
      priceDetail: shareGoods.value.quoteOrderSummary,
      goodsDetail: defaultData.value[0],
      sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
      size: defaultData.value.own_attr,
      sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode,
      shareNo: route.query.shareNo,
      sellingWareDetail: goodsGoodsDetail.value
    }

    localStorage.setItem('goods', JSON.stringify(row))
    router.push({ path: '/confirmOrderInformation' })
  } else {
    const code = await send()
    if (code) {
      router.push({ path: '/confirmOrderInformation' })
    }
  }
}

const getGoods = async (val) => {
  const [err, res] = await to(
    AppAPI.getSellingWareDetails({
      code: val
    })
  )
  if (!err) {
    let data = res.data
    detail.value.innerHTML = data.sellingWareIntroduce
    goodsGoodsDetail.value = data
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
  }
}

const handleChange = () => {
  // goodsGoodsDetail.value.productDetailsVo.proprietaryAttrList.map((item) => {
  //   if (item.attrCode == "BA-SL") {
  //     item.attrIsMulti = num.value;
  //   }
  // });
}

async function quotate() {
  result.value = {}
  const [form] = cloneDeep(productRef.value.getForm())

  form.mate_attr.map((item) => {
    let arr = item.attr_value.split(',')
    if (arr.length > 1 && arr[0] == arr[1]) {
      item.attr_value = arr[0]
    }
  })
  const quotes = [form]
  loading.value = true

  quotes[0].own_attr.map((item) => {
    if (item.attr_code == 'BA-SL') {
      item.attr_value = num.value
    }
  })
  goodsDetail.value = quotes
  try {
    const res = await AppAPI.ownerProductQuote(quotes[0])

    if (res.code == 200) {
      quotateFlag.value = true
      ElMessage.success('商品报价成功')
      result.value = res.data

      mess.value = true
      return res.code
    } else {
      mess.value = true
      return null
    }
  } catch (err) {
    mess.value = true
    return null
  }
}

const changeNum = (val) => {
  if (val == null || val == '') {
    num.value = goodsGoodsDetail.value.sellingWareMinNum
  } else {
    num.value = val
  }
}

const init = async () => {
  await getConfig()

  await getGoods(route.query.code)
}

const getConfig = async () => {
  const res = await AppAPI.getConfig({ num: 2 })
  config.value = res.data
}

init()
</script>
<style scoped lang="scss">
.button {
  width: 75%;
  height: 90%;
  font-size: large;
  margin-top: 8px;
  margin-bottom: 12px;
  background: #dd2727;
  color: #fff;
}

::-webkit-scrollbar {
  display: none;
}
</style>

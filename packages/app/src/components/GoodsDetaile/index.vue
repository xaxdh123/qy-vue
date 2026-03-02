<template>
  <el-dialog
    v-model="props.open"
    title="商品详情"
    @closed="emit('close')"
    width="1500px"
    close-on-press-escape
    draggable
    :append-to-body="true"
    top="50px
    "
    z-index="2000"
  >
    <div
      class="h-[calc(83vh-21px-2rem-10rem)] flex-col overflow-y-scroll w-full"
    >
      <div class="h-[14vh] bg-white flex mx-4 mt-2 rounded shadow">
        <div class="m-2 px-6 flex-col items-center w-full">
          <div class="grid-cols-3 grid gap-y-1 mt-2 text-sm text-gray-700">
            <span
              >编码:
              <span class="text-xl ml-2">{{
                goodsGoodsDetail?.sellingWareCode ||
                goodsGoodsDetail?.sellingWareDetail.sellingWareCode
              }}</span>
            </span>
            <span class="whitespace-nowrap flex items-center"
              >名称:
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="
                  goodsGoodsDetail
                    ? goodsGoodsDetail?.sellingWareName
                      ? goodsGoodsDetail?.sellingWareName
                      : goodsGoodsDetail?.sellingWareDetail?.sellingWareName
                    : ''
                "
                placement="top"
              >
                <span
                  class="text-2xl ml-2 tracking-widest font-bold overflow-hidden text-ellipsis whitespace-nowrap inline-block w-52"
                  >{{
                    goodsGoodsDetail?.sellingWareName ||
                    goodsGoodsDetail?.sellingWareDetail?.sellingWareName
                  }}</span
                ></el-tooltip
              >
            </span>
            <span
              >价格:
              <span class="text-2xl ml-2 text-red-500 font-bold">{{
                type == '成品'
                  ? '￥' + goodsGoodsDetail.sellingWarePerPrice / 100
                  : '定制品价格动态计算'
              }}</span>
            </span>
            <span
              >类型:
              <span class="text-xl ml-2">
                {{ type }}
              </span>
            </span>
            <span class="text-xl">
              <span class="text-sm mr-2">销量:</span>
              {{
                goodsGoodsDetail?.sellingWareSellNum ||
                goodsGoodsDetail?.sellingWareDetail?.sellingWareSellNum
              }}
              <span class="text-sm">件</span>
            </span>
            <div class="flex row-span-2">
              <span class="text-sm mr-2">介绍: </span>
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="
                  goodsGoodsDetail?.sellingWareIntroduce ||
                  goodsGoodsDetail?.sellingWareDetail?.sellingWareIntroduce
                "
                placement="bottom"
                :disabled="true"
                :raw-content="true"
              >
                <div
                  class="w-[80%] mx-1 px-1 h-[7vh] overflow-hidden"
                  style="border: 1px solid #eeeeee"
                  ref="detail"
                />
              </el-tooltip>
            </div>
            <span class="text-xl" v-if="show">
              <span class="text-sm mr-2">库存:</span>
              {{
                goodsGoodsDetail?.sellingWareStockNum ||
                goodsGoodsDetail?.sellingWareDetail?.sellingWareStockNum ||
                0
              }}
              <span class="text-sm">件</span>
            </span>
            <span class="text-xl">
              <span class="text-sm mr-2">购买限制:</span>
              {{
                goodsGoodsDetail?.sellingWareMinNum == undefined
                  ? goodsGoodsDetail?.sellingWareDetail?.sellingWareMinNum
                  : goodsGoodsDetail?.sellingWareMinNum
              }}
              -
              {{
                goodsGoodsDetail?.sellingWareMaxNum ||
                goodsGoodsDetail?.sellingWareDetail?.sellingWareMaxNum
              }}
              <span class="text-sm">件</span>
            </span>
          </div>
        </div>
        <img
          class="w-32 h-full rounded-r"
          :src="
            goodsGoodsDetail?.sellingWareUrl ||
            goodsGoodsDetail?.sellingWareDetail?.sellingWareUrl
          "
          alt=""
        />
      </div>
      <div
        class="flex mx-4 mt-3 min-h-[calc(100%-14vh-6*0.25rem)] shadow p-6 bg-white relative"
        v-loading="loading"
        element-loading-text="报价中..."
      >
        <!-- <div
          class="absolute top-0 left-0 w-full h-full z-50"
          v-if="upgoods"
          style="background: rgba(243, 244, 246, 0.3)"
        ></div> -->
        <Quotate
          :ware="goodsGoodsDetail"
          ref="productRef"
          :productDetails="
            flag ? goodsGoodsDetail.sellingWareDetail : goodsGoodsDetail
          "
          :defaultData="flag ? goodsGoodsDetail.goodsDetail : null"
          @product-cache="quotate"
          :num="num"
          @changeNum="changeNum"
          :flag="flag"
          :proprietaryAttrInput="proprietaryAttrInput"
          :readonly="readingOnly"
        />
      </div>
    </div>
    <div class="h-[14vh] bg-white flex mt-2 rounded shadow w-full">
      <div class="w-[60%] flex-col items-center m-4">
        <div class="w-28 text-base text-gray-500 mb-1">报价结果：</div>
        <div
          class="h-[80%] w-full px-4 py-2 rounded whitespace-pre overflow-x-hidden overflow-y-scroll"
          style="border: 1px solid #999999"
        >
          {{ result?.priceDetail }}
        </div>
      </div>
      <!-- <div v-else class="w-8/12" /> -->
      <div class="num w-[40%] mt-4 flex-col flex items-center" v-if="show">
        <div class="flex items-center">
          <span class="whitespace-nowrap">数量:</span>
          <el-input-number
            :disabled="loading"
            v-model="num"
            :min="1"
            class="mx-2"
            @change="handleChange"
          />
          <el-button type="primary" @click="quotate" :disabled="loading">
            {{ type == '成品' ? '立即下单' : '商品报价' }}
          </el-button>
        </div>
        <el-button
          type="primary"
          @click="addGoods"
          :disabled="loading"
          class="button"
          v-if="type != '成品'"
          >立即下单
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script setup>
import Quotate from '@/components/quotate/index.vue'
import AppAPI from '@/api/__generated__/App'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { ref, defineEmits, defineProps, nextTick } from 'vue'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
const num = ref(1)
const goodsGoodsDetail = ref()
const productRef = ref(null)
const productCaches = ref([])
const loading = ref(false)
const quotateRes = ref()
const type = ref('定制品')
const detail = ref()
const result = ref()
const quotateData = ref()
const productCode = ref('')
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  code: {
    type: String,
    default: null
  },
  row: {
    type: Object,
    default: null
  },
  flag: {
    type: Boolean,
    default: false
  },
  show: {
    type: Boolean,
    default: true
  },
  proprietaryAttrInput: {
    type: Boolean,
    default: false
  },
  readingOnly: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits()
const upgoods = ref(false)
const getGoods = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareDetails({
      code: props.code
    })
  )
  if (!err) {
    let data = JSON.parse(pakoParse(res.data)).data
    console.log(data)
    detail.value.innerHTML = data.sellingWareIntroduce
    goodsGoodsDetail.value = data
    productCode.value = data.productDetailsVo.finishedProductCode
    if (data.sellingWareTypeCode == 'SELL-TY-FINISH') {
      upgoods.value = true
      type.value = '成品'
    } else {
      upgoods.value = false
    }
    num.value = data.sellingWareMinNum
  }
}

async function quotate() {
  if (!num.value || num.value < 0) {
    ElMessage.warning('数量不能小于等于0')
    return
  }
  loading.value = true

  let [form] = cloneDeep(productRef.value.getRawForm())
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
  form = removeCircularReferences(form)
  const quotes = [form]

  if (goodsGoodsDetail.value.sellingWareTypeCode == 'SELL-TY-FINISH') {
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
        item.attr_value = num.value
        let str2 = '_' + item.attr_value + '个\n总价'
        str += str2
      }
    })

    /**
     * 计算价格，保留两位小数并返回字符串（自动补 .00）
     * @param num 数量（可选）
     * @returns 字符串，如 "12.00" 或 "12.99"
     */
    function getPriceWithoutTax(num) {
      const price = goodsGoodsDetail.value.sellingWarePerPrice || 0

      const result = num ? (price * num) / 100 : price / 100

      // 保留两位小数并转为字符串（自动补0）
      return result.toFixed(2)
    }

    const row = {
      ...goodsGoodsDetail.value,
      priceNum: num.value,
      totalPrice: getPriceWithoutTax(num.value),
      weight:
        Math.ceil(
          num.value * goodsGoodsDetail.value.sellingWarePerWeight * 100
        ) / 100,
      priceDetail: `${goodsGoodsDetail.value.sellingWareName}\n规格：${num.value}个_1款_${str}\n总价：${getPriceWithoutTax(num.value)}元`,
      goodsDetail: quotes[0],
      sellingWareCode: goodsGoodsDetail.value.sellingWareCode,
      size: quotes[0].own_attr,
      sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode
    }

    emit('selectGoods', row)
  } else {
    quotateData.value = quotes[0]

    quotes[0].own_attr.map((item) => {
      if (item.attr_code == 'BA-SL') {
        item.attr_value = num.value
      }
    })
    try {
      const res = await AppAPI.ownerProductQuote(quotes[0])
      if (res.code == 200) {
        ElMessage.success('商品报价成功')
        quotateRes.value = res.data
        productCaches.value.push(form)
        let row = {
          ...quotateRes.value,
          weight: Math.ceil(Number(quotateRes.value.weight) * 100) / 100,
          num: num.value,
          sellingWareCode: props.code,
          goodsDetail: quotateData.value,
          size: quotes[0].own_attr,
          sellingWareTypeCode: goodsGoodsDetail.value.sellingWareTypeCode,
          totalPrice: res.data.priceWithoutTax
        }
        console.log(row)
        result.value = row
        loading.value = false
        return res.code
      }
      loading.value = false
    } catch (err) {
      loading.value = false
      return null
    }
  }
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
const init = () => {
  if (props.flag) {
    goodsGoodsDetail.value = props.row
    console.log('goods', goodsGoodsDetail.value)
    nextTick(() => {
      detail.value.innerHTML = props.row.sellingWareDetail.sellingWareIntroduce
      type.value =
        props.row.sellingWareDetail.sellingWareTypeCode == 'SELL-TY-FINISH'
          ? '成品'
          : '定制品'

      detail.value.innerHTML = props.row.sellingWareDetail.sellingWareIntroduce
      productCode.value =
        props.row.sellingWareDetail.productDetailsVo.finishedProductCode
    })

    setTimeout(() => {
      num.value = props.row.priceNum
    }, 100)
    result.value = props.row
    console.log(props.row, 333)
    if (!props.show) {
      upgoods.value = true
    } else if (props.row.sellingWareTypeCode == 'SELL-TY-FINISH') {
      upgoods.value = true
    } else {
      upgoods.value = false
    }
    if (props.row.sellingWareTypeCode == 'SELL-TY-FINISH') {
      type.value = '成品'
    }
  } else {
    result.value = props.row
    getGoods()
  }
}
const changeNum = () => {
  nextTick(() => {
    let data = productRef.value.getRawForm()
    data[0].own_attr.map((item) => {
      if (item.attr_code == 'BA-SL') {
        num.value = Number(item.attr_value)
      }
    })
  })
}
const addGoods = async () => {
  let code = await quotate()
  if (code) {
    emit('selectGoods', result.value)
  }
}
const handleChange = (val) => {
  productRef.value.setValue(productCode.value + '.BA-SL', val)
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

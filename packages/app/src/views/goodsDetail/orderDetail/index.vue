<template>
  <!-- 个人中心----订单管理----订单详情 -->
  <div
    class="bg-gradient-to-br from-gray-50 to-gray-100 px-4 pb-10"
    ref="scroll"
  >
    <div class="mx-auto px-4 bg-white rounded-lg shadow-12 py-4">
      <el-row>
        <div class="append-header">
          <router-link
            to="/user/myOrder"
            style="display: flex"
            class="hover:text-appGreen transition-colors"
            @click="back"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>订单详情</h2>
          </router-link>
        </div></el-row
      >
      <div class="orderInfo bg-white flex" style="border: 1px solid #ebeef5">
        <div
          class="w-[80%] h-full text-sm"
          style="border-right: 1px solid #ebeef5"
        >
          <div
            class="text-base h-[40px] flex justify-start pl-8 items-center font-bold text-[#333]"
            style="background: #f8f8f9; border-bottom: #ebeef5 1px solid"
          >
            订单信息
          </div>
          <div class="py-2">
            <div class="pl-8 mt-1 flex" v-if="orderDetail?.deliveryType !== 1">
              <span class="w-20 whitespace-nowrap">收货地址：</span>
              <div>
                {{ orderDetail?.recvName }} {{ orderDetail?.recvPhone }}
                {{ orderDetail?.recvAddress + orderDetail?.recvArea || '' }}
              </div>
            </div>
            <div class="pl-8 mt-1.5 flex">
              <span class="w-20">订单编号：</span>
              <div class="mr-10">{{ orderDetail?.systemOrderNo }}</div>
              <span class="w-20" v-if="orderDetail?.orderShareNo"
                >分享单号：</span
              >
              <div v-if="orderDetail?.orderShareNo">
                {{ orderDetail?.orderShareNo }}
              </div>
            </div>
            <div
              class="pl-8"
              v-if="
                orderDetail?.deliveryType === 1 &&
                orderDetail?.pickupInfo &&
                [4, 5, 7, 8].findIndex(
                  (i) => i == orderDetail?.systemOrderStatus
                ) !== -1
              "
            >
              <div class="mt-1.5">自提码：{{ orderDetail?.pickupCode }}</div>
              <div class="mt-1.5">
                仓库负责人：{{ orderDetail?.pickupInfo.managerName }}
                {{ orderDetail?.pickupInfo.managerPhone }}
              </div>
              <div class="mt-1.5">
                自提柜地址：{{ orderDetail?.pickupInfo?.warehouseAddr }}
              </div>
            </div>
            <div class="leave pl-8 my-1 flex">
              <span class="w-20 whitespace-nowrap">买家留言：</span>
              <div>{{ orderDetail?.remark || '' }}</div>
            </div>
          </div>
        </div>

        <div class="right w-[20%]">
          <div
            class="text-base h-[40px] flex justify-start items-center font-bold text-[#333] pl-4"
            style="background: #f8f8f9; border-bottom: #ebeef5 1px solid"
          >
            订单状态：
            {{ getOrderStatus(orderDetail?.systemOrderStatus) || '' }}
          </div>
          <div class="grid gap-2 py-2 w-[60%] mx-auto">
            <el-button
              type="primary"
              @click="flag = true"
              style="margin: 0"
              v-if="
                orderDetail?.systemOrderStatus < 4 &&
                orderDetail?.systemOrderStatus !== 6 &&
                orderDetail?.deliveryType !== 1
              "
              >修改地址</el-button
            >
            <el-button
              type="success"
              @click="pay"
              style="margin: 0"
              v-if="
                orderDetail?.systemOrderStatus == 1 &&
                orderDetail?.systemOrderStatus !== 6 &&
                orderDetail?.systemOrderStatus !== 7
              "
              >立即付款</el-button
            >
            <el-button
              type="danger"
              @click="cancel"
              style="margin: 0"
              v-if="
                orderDetail?.systemOrderStatus == 1 &&
                orderDetail?.systemOrderStatus !== 6 &&
                orderDetail?.systemOrderStatus !== 7
              "
              >取消订单</el-button
            >
            <el-button
              type="danger"
              @click="AfterSaleOrder"
              style="margin: 0"
              v-if="
                orderDetail?.systemOrderStatus > 1 &&
                orderDetail.systemOrderStatus !== 6 &&
                orderDetail?.systemOrderStatus !== 7
              "
              >申请售后</el-button
            >
            <el-button
              type="primary"
              @click="confirmReceipt"
              style="margin: 0"
              v-if="orderDetail?.systemOrderStatus == 4"
              >确认收货</el-button
            >
          </div>
        </div>
      </div>

      <el-table :data="tableData" border style="width: 100%; z-index: 1">
        <el-table-column prop="date" label="商品" width="400px" align="center">
          <template #default="{ row }">
            <div class="goodsInfo w-full flex text-left">
              <div
                class="left w-24 ml-0 cursor-pointer"
                @click="checkDetail(row)"
              >
                <img :src="row?.sellingWareImage" class="w-full h-16" alt="" />
              </div>
              <div class="right ml-6 mr-2.5 w-5/6">
                <!-- <div
                  class="text text-xs overflow-hidden whitespace-nowrap text-ellipsis w-full"
                >
                  商品名称：{{ row.sellingWareName }}
                </div> -->
                <div class="w-full inline-block whitespace-pre-wrap text-xs">
                  {{ row.quoteOrderSummary }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="quoteOrderAmount" label="价格" align="center"
          ><template #default="{ row }">{{
            row.quoteOrderAmount / 100
          }}</template></el-table-column
        >
        <el-table-column prop="sellingWareNum" label="数量" align="center" />
        <el-table-column label="文件稿" align="center" width="200"
          ><template #default="{ row }">
            <div v-for="(item, index) in row.orderFileList">
              <el-image
                :preview-src-list="row.orderFileList.map((i) => i.imageUrl)"
                style="width: 60px; height: 60px"
                :src="item.imageUrl"
                :zoom-rate="1.2"
                :max-scale="7"
                :min-scale="0.2"
                :z-index="200"
                :initial-index="index"
                :preview-teleported="true"
                fit="cover"
              />
              <div class="text-center cursor-pointer" @click="openFile(row)">
                {{ row.fileName[index] }}
              </div>
            </div>
          </template></el-table-column
        >
        <el-table-column label="交易快照" align="center"
          ><template #default="{ row }">
            <el-button
              @click="open(row)"
              style="
                background: var(--app-green);
                border: none;
                color: #fff;
                z-index: 1;
              "
            >
              查看
            </el-button>
          </template></el-table-column
        >
      </el-table>

      <div
        class="price mt-5 text-right text-lg p-5 rounded bg-white"
        style="border: 1px solid #ddd"
      >
        <div class="flex justify-end text-base mt-2">
          <div class="text-gray-500">总商品金额：</div>
          <div class="min-w-[100px] text-right">
            {{
              orderDetail
                ? (
                    (orderDetail.orderEstimatePayAmount -
                      orderDetail.logisticsCostAmount) /
                    100
                  ).toFixed(2)
                : ''
            }}
          </div>
        </div>
        <div class="flex justify-end text-base mt-2">
          <div class="text-gray-500">运费：</div>
          <div class="min-w-[100px] text-right text-orange-500">
            {{
              orderDetail
                ? (orderDetail.logisticsCostAmount / 100).toFixed(2)
                : ''
            }}
          </div>
        </div>
        <div class="flex justify-end text-base mt-2">
          <div class="text-gray-500">积分：</div>
          <div class="min-w-[100px] text-right text-orange-500">
            {{ orderDetail ? '-' + orderDetail.discountPrice.toFixed(2) : '' }}
          </div>
        </div>
        <div class="flex justify-end text-base mt-2">
          <div class="text-gray-500">订单实付金额：</div>
          <div class="min-w-[100px] text-right">
            {{
              orderDetail
                ? (orderDetail.orderAdvancePayAmount / 100).toFixed(2)
                : ''
            }}
          </div>
        </div>
      </div>
      <div class="mt-5 rounded mb-5" style="border: 1px solid #ddd">
        <div
          class="pl-2.5 py-2"
          style="background: #f8f8f9; border-bottom: #ebeef5 1px solid"
        >
          订单进度
        </div>
        <div class="p-5">
          <el-steps
            direction="vertical"
            :active="1"
            :space="50"
            :icon="Picture"
          >
            <el-step
              v-for="(item, index) in orderDetail?.eventList"
              process-status=""
              ><template #title="rpw"
                ><div>
                  <span class="mr-2 w-20 inline-block">{{
                    item.execEvent
                  }}</span
                  ><span>{{ changeTime(item.createTime) }}</span>
                </div></template
              >
              <template #icon="{ row }">
                <div
                  :class="{
                    'w-3': true,
                    'h-3': true,
                    ' rounded-full': true,
                    'bg-[#77b86d]': index == 0,
                    'bg-[#a8abb2]': index != 0
                  }"
                ></div>
              </template>
            </el-step>
          </el-steps>
        </div>
      </div>

      <el-table
        :data="orderDetail?.afterSaleList"
        border
        v-if="orderDetail?.afterSaleList.length"
        class="mb-5"
        style="width: 100%"
      >
        <el-table-column
          prop="afterSaleOrderNo"
          label="售后编码"
          align="center"
          width="200px"
          ><template #default="{ row }">
            <div
              style="
                cursor: pointer;
                color: #57a595;
                text-decoration: underline;
              "
              @click="detail(row)"
            >
              {{ row.afterSaleOrderNo }}
            </div>
          </template></el-table-column
        >
        <el-table-column prop="execEvent" label="售后原因" align="center"
          ><template #default="{ row }">
            {{ getAfterName(row) }}
          </template></el-table-column
        >
        <el-table-column prop="afterSaleDesc" label="详细描述" align="center" />
        <el-table-column
          prop="systemOrderStatus"
          label="售后前状态"
          align="center"
          ><template #default="{ row }">{{
            getOrderStatus(row?.systemOrderStatus)
          }}</template></el-table-column
        >
        <el-table-column label="开始时间" align="center"
          ><template #default="{ row }">{{
            changeTime(row.createTime)
          }}</template></el-table-column
        >
        <el-table-column label="修改时间" align="center"
          ><template #default="{ row }">{{
            changeTime(row.updateTime)
          }}</template></el-table-column
        >
        <el-table-column label="备注" prop="remark" align="center" />
      </el-table>
      <!-- orderDetail?.systemOrderStatus == 4 && -->
      <!-- 物流信息 -->
      <div
        class="express-container my-4 bg-white rounded-lg shadow-sm w-full p-6 pt-2"
        v-if="
          orderDetail?.systemOrderStatus >= 4 && orderDetail?.deliveryType == 0
        "
        style="border: 1px solid #dcdfe6"
      >
        <h3 class="text-lg font-semibold text-gray-900 mb-4">物流信息</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="flex flex-col space-y-4">
            <div class="flex items-center">
              <span class="text-sm text-gray-600 w-20">快递公司：</span>
              <span class="text-base text-gray-800 flex-1">
                {{ orderDetail?.logisticsOrder.expressName }}
              </span>
            </div>
            <div class="flex items-start">
              <!-- 标签部分 -->
              <span class="text-sm text-gray-600 w-20 shrink-0 mt-0.5"
                >快递单号：</span
              >

              <!-- 快递单号部分 -->
              <div
                class="flex-1 text-base text-gray-800 hover:text-blue-600 transition-colors leading-relaxed break-all"
              >
                <!-- 主单号 -->
                {{ orderDetail?.logisticsOrder?.expressOrderNo }}

                <!-- 子单号 -->
                <template v-if="orderDetail?.subOrderList?.length">
                  <span
                    v-for="(item, index) in orderDetail.subOrderList"
                    :key="index"
                  >
                    ，{{ item.expressOrderNo }}
                  </span>
                </template>
              </div>
            </div>

            <div class="flex items-center">
              <span class="text-sm text-gray-600 w-20">收货人：</span>
              <span class="text-base text-gray-800 flex-1">
                {{ orderDetail?.logisticsOrder.recvName }}
              </span>
            </div>
            <div class="flex items-center">
              <span class="text-sm text-gray-600 w-20">手机号：</span>
              <span class="text-base text-gray-800 flex-1">
                {{ orderDetail?.logisticsOrder.recvPhone }}
              </span>
            </div>
            <div class="flex items-start">
              <span class="text-sm text-gray-600 w-20">收货地址：</span>
              <span class="text-base text-gray-800 flex-1 leading-relaxed">
                {{
                  removeComma(orderDetail?.logisticsOrder.recvAddress) +
                  orderDetail?.logisticsOrder.recvArea
                }}
              </span>
            </div>
          </div>
          <!-- <div class="flex flex-col space-y-4"></div>
          <div class="col-span-full"></div> -->
        </div>
      </div>
      <iframe
        v-if="
          orderDetail?.systemOrderStatus >= 4 && orderDetail?.deliveryType === 0
        "
        class="ku"
        name="kuaidi100"
        src="https://www.kuaidi100.com/frame/index.html"
        width="922"
        height="740"
        marginwidth="0"
        marginheight="0"
        hspace="0"
        vspace="0"
        frameborder="0"
      ></iframe>
      <Append
        :open="flag"
        @close="flag = false"
        :defaultFlag="false"
        :row="orderDetail"
        @save="saveAdress"
      ></Append>
      <GoodsDetail
        v-if="goodsFlag"
        :open="goodsFlag"
        @close="goodsFlag = false"
        :flag="row.sellingWareDetail.sellingWareTypeCode != 'SELL-TY-FINISH'"
        :row="row"
        :show="false"
        :code="row.sellingWareCode"
        :proprietaryAttrInput="false"
        :readingOnly="true"
      ></GoodsDetail>
      <UpFile
        v-if="fileFlag"
        :open="fileFlag"
        @close="fileFlag = false"
        @save="saveFile"
        :data="wareData"
      ></UpFile>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, nextTick, onMounted } from 'vue'
import AppAPI from '@/api/__generated__/App'
import Append from '@/components/Adress'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import stateList from '@/store/modules/orderStatus.js'
import GoodsDetail from '@/components/GoodsDetaile/index.vue'
import to from 'await-to-js'
import { Picture } from '@element-plus/icons-vue'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
import { service } from '@/api/__generated__/http-client'
import UpFile from './upFile.vue'
const tableData = ref([])
const orderDetail = ref()
const flag = ref(false)
const route = useRoute()
const router = useRouter()
const price = ref()
const row = ref()
const scroll = ref(null)
const afterSaleList = ref([])
const goodsFlag = ref(false)
const wareData = ref()
const fileFlag = ref(false)
const orderStatus = {
  1: '待付款',
  2: '已付款',
  3: '生产中',
  4: '已发货',
  5: '已收货',
  6: '已取消',
  7: '售后处理中',
  8: '已完成'
}
const getOrderDetail = async () => {
  const { data } = await AppAPI.getOrderMainDetails({
    systemOrderNo: route.query.code
  })
  tableData.value = data.orderWareList

  orderDetail.value = data
  orderDetail.value.eventList.map((item) => {
    item.currentOrderAttr = JSON.parse(item.currentOrderAttr)
  })
  orderDetail.value.eventList.reverse()
  let num = 0
  tableData.value.map((i) => {
    num += Number(i.sellingWarePerPrice)
    if (i.subOrderFileUrl) {
      i.fileUrl = i.subOrderFileUrl.split(',')
      i.fileName = i.subOrderName.split(',')
    }
  })

  price.value = num
}
const saveAdress = async (val) => {
  flag.value = false
  const body = {
    ...orderDetail.value,
    recvName: val.recvName,
    recvPhone: val.recvPhone,
    recvAddressId: val.recvAddressId,
    recvAddress: val.recvAddress,
    recvArea: val.recvArea
  }
  const [err, res] = await to(AppAPI.updateOrderAddress(body))

  if (!err) {
    getOrderDetail()
    ElMessage.success('修改收货地址成功')
  }
}
const pay = () => {
  router.push({
    path: '/payment',
    query: { code: orderDetail.value.systemOrderNo }
  })
}
const cancel = async () => {
  ElMessageBox.confirm('确定要取消订单吗', '取消订单', {
    distinguishCancelAndClose: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(async () => {
      const [err, res] = await to(
        AppAPI.orderCancellation({
          systemOrderNo: orderDetail.value.systemOrderNo
        })
      )
      if (!err) {
        ElMessage.success('取消订单成功')
        getOrderDetail()
      }
    })
    .catch((action) => {})
}
const getOrderStatus = (val) => {
  if (!val) return ''
  return orderStatus[val]
}
const preview = (val) => {
  window.open(val)
}

const getReasonList = async () => {
  const [err, res] = await to(AppAPI.getMarketConfig({ num: 3 }))
  if (!err) {
    afterSaleList.value = res
  }
}

const AfterSaleOrder = () => {
  router.push({
    path: 'afterSale',
    query: { code: orderDetail.value.systemOrderNo }
  })
}
const confirmReceipt = async () => {
  ElMessageBox.confirm('确认已收到货品吗', '确认收货', {
    distinguishCancelAndClose: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(async () => {
      const [err, res] = await to(
        AppAPI.orderReceived({
          systemOrderNo: orderDetail.value.systemOrderNo
        })
      )
      if (!err) {
        ElMessage.success('确认收货成功')
        getOrderDetail()
      }
    })
    .catch((action) => {})
}
const changeTime = (val) => {
  const date = new Date(val)

  // 获取日期和时间的各个部分
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  // 构建新的格式化时间字符串
  const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  return formattedTime
}
const open = (val) => {
  let obj = {}
  if (val.sellingWareTypeCode != 'SELL-TY-FINISH') {
    let goods = JSON.parse(pakoParse(val.snapWare))
    let order = JSON.parse(pakoParse(val.snapProd))
    obj = {
      ...order.data,
      goodsDetail: order,
      sellingWareDetail: goods,
      sellingWarePerPrice: goods.sellingWarePerPrice,
      priceDetail: val.quoteOrderSummary
    }
  } else {
    let goods = JSON.parse(pakoParse(val.snapWare))

    obj = {
      ...val.snapQuote,
      goodsDetail: JSON.parse(pakoParse(val.snapProd)),
      sellingWareDetail: goods,
      sellingWareCode: goods.sellingWareCode,
      sellingWarePerPrice: goods.sellingWarePerPrice,
      priceDetail: val.quoteOrderSummary
    }
    // console.log(obj, 111)
  }

  row.value = obj
  goodsFlag.value = true
}

const getAfterName = (val) => {
  let arr = afterSaleList.value.filter(
    (i) => i.globalKey == val.afterSaleReason
  )
  return arr[0]?.globalValue
}

const checkDetail = (val) => {
  window.open(`/goodsInfo?code=${val.sellingWareCode}`)
}
const detail = (val) => {
  router.push({
    path: '/aftersaleDetail',
    query: { code: val.afterSaleOrderNo }
  })
  // window.open(`/market/aftersaleDetail?code=${val.afterSaleOrderNo}`)
}

onMounted(() => {})
const init = () => {
  getReasonList()
  getOrderDetail()
  if (route.query.logistics) {
    setTimeout(() => {
      window.scrollTo(0, 1500)
    }, 300)
  }
}
const removeComma = (val) => {
  if (val) {
    let arr = val.split(',')
    let str = ''
    arr.map((i) => {
      str = str + i
    })
    return str
  } else {
    return ''
  }
}

const openFile = (ware) => {
  wareData.value = {
    wareId: ware.orderWareId,
    orderNo: orderDetail.value.systemOrderNo,
    fileList: ware.orderFileList.map((item, index) => {
      return {
        url: ware.fileUrl[index],
        name: ware.fileName[index]
      }
    })
  }
  fileFlag.value = true
}
const saveFile = () => {
  fileFlag.value = false
  getOrderDetail()
}
init()
</script>

<style scoped lang="scss">
.el-table {
  width: 80%;
  margin: 0 auto;
  margin-top: 20px;
  background: #e6f0ee;
}

.snapshot {
  width: 100%;
  -webkit-line-clamp: 4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
:deep(.is-process) {
  color: #a8abb2;
  background: none;
  font-weight: 400;
  .is-text {
    border-color: #a8abb2;
  }
}
::-webkit-scrollbar {
  display: none;
}
</style>

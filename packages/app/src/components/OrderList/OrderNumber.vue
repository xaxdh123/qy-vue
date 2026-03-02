<template>
  <!-- 个人中心----我的订单 -->
  <div ref="orderPage" class="bg-gradient-to-br from-gray-50 to-gray-100">
    <div class="mx-auto px-4">
      <!-- 页面标题 -->
      <div
        class="text-center bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
        style="
          background: linear-gradient(-45deg, var(--app-green) 10%, #fff 90%);
        "
      >
        <h1 class="text-3xl font-bold text-gray-800 mb-2">我的订单</h1>
        <p class="text-gray-600">随时查看订单状态，管理您的每一笔交易</p>
      </div>
      <!-- <div class="flex h-[6vh] justify-between">
      <div class="flex items-center mr-2 w-1/4">
        <span class="text-[#325b53] w-24 text-sm">订单编号:</span>
        <el-input
          class="w-full"
          v-model="queryForm.systemOrderNo"
          placeholder="请输入编号"
          clearable
          @keydown.enter="crafts"
          @clear="crafts"
        />
      </div>
      <div class="flex items-center mr-2 w-1/4">
        <span class="text-[#325b53] w-24 text-sm">分享单号:</span>
        <el-input
          class="overflow-hidden text-ellipsis whitespace-nowrap"
          v-model="queryForm.orderShareNo"
          placeholder="输入*查询所有分享单号"
          @keydown.enter="crafts"
          clearable
          @clear="crafts"
        />
      </div>
      <div class="flex items-center mr-2 w-1/4">
        <span class="text-[#325b53] w-24 text-sm">快递单号:</span>
        <el-input
          class="overflow-hidden text-ellipsis whitespace-nowrap"
          v-model="input"
          placeholder="请输入单号"
          @keydown.enter="crafts"
          clearable
          @clear="crafts"
        />
      </div>
      <div class="flex items-center mr-2">
        <span class="text-[#325b53] w-24 text-sm whitespace-nowrap">商品分类:</span>
        <el-tree-select
          class="w-full"
          v-model="queryForm.sellingWareCate"
          :data="categories"
          clearable
          placeholder="请选择分类"
          check-strictly
          :render-after-expand="false"
          @change="crafts"
        />
      </div>
      <div class="flex items-center mr-2">
        <span class="text-[#325b53] w-24 text-sm whitespace-nowrap">商品名称:</span>
        <el-input
          v-model="queryForm.sellingWareName"
          placeholder="请输入商品名称"
          @keydown.enter="crafts"
          clearable
          @clear="crafts"
        />
      </div>
      <div class="flex items-center mr-2">
        <span class="text-[#325b53] w-24 text-sm">下单时间:</span>
        <el-date-picker
          class="w-32"
          v-model="form.startTime"
          type="daterange"
          range-separator="至"
          start-placeholder="起始时间"
          end-placeholder="截止时间"
          size="default"
          :disabled-date="tiemFlag"
          @change="crafts"
        />
      </div>
      <div class="flex items-center justify-between">
        <el-button type="primary" round @click="crafts" :icon="Search">查找 </el-button>
        <el-button type="primary" round @click="getExcel"> 导出Excel </el-button>
      </div>
    </div> -->
      <!-- 顶部菜单栏 -->
      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
      >
        <!-- <div class="flex items-center justify-between border-b p-4">
        <div class="flex space-x-8">
          <button
            class="px-6 py-2 text-orange-500 border-b-2 border-orange-500 font-medium"
          >
            全部订单
          </button>
          <button class="px-6 py-2 text-gray-600 hover:text-orange-500">待付款</button>
          <button class="px-6 py-2 text-gray-600 hover:text-orange-500">已付款</button>
          <button class="px-6 py-2 text-gray-600 hover:text-orange-500">生产中</button>
          <button class="px-6 py-2 text-gray-600 hover:text-orange-500">待收货</button>
          <button class="px-6 py-2 text-gray-600 hover:text-orange-500">
            售后处理中
          </button>
        </div>
      </div> -->
        <!-- 菜单区 -->
        <div class="px-4 flex">
          <div
            :class="[
              ' mr-10 text-[14px] cursor-pointer h-[60px] leading-[60px]  mb-[10px] relative',
              item.key === activeName ? 'text-appGreen' : ''
            ]"
            v-for="(item, index) in statuseList"
            @click="handleClick(index)"
          >
            {{ item.name }}
            <div
              v-if="item.key === activeName"
              class="absolute w-full h-[2px] left-0 bottom-[10px] bg-appGreen"
            ></div>
          </div>
        </div>
        <!-- <div class="p-4">
        <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
          <el-tab-pane :label="item.name" :name="item.key" v-for="item in statuseList"
            ><template
              #<label
              class="uni-list-cell uni-list-cell-pd"
              v-for="item in checkboxItems"
              :key="item.name"
              >="scope">
              <span class="text-[16px] py-3 h-full inline-block">{{ item.name }}</span>
            </template></el-tab-pane
          >
        </el-tabs>
      </div> -->

        <!-- 搜索区域 -->
        <div :class="['px-4 space-y-4', screenFlag ? 'pb-0' : '']">
          <el-form class="w-full flex justify-between">
            <div class="flex items-center">
              <el-form-item label="订单编号">
                <el-input
                  v-model="queryForm.systemOrderNo"
                  placeholder="订单编号"
                  clearable
                  style="width: 300px"
                  class="!rounded-button mr-4"
                  @keydown.enter.prevent="crafts(1)"
                  @clear="crafts(1)"
                />
              </el-form-item>

              <el-form-item>
                <div class="flex items-center mr-4">
                  <div
                    class="text-xs flex items-center mr-3 cursor-pointer hover:text-appGreen"
                    @click="screenFlag = !screenFlag"
                  >
                    <span v-if="!screenFlag">更多筛选条件</span
                    ><span v-else>精简筛选条件</span>

                    <el-icon v-if="!screenFlag"><ArrowDown /></el-icon
                    ><el-icon v-else><ArrowUp /></el-icon>
                  </div>
                  <el-button
                    class="!rounded-button whitespace-nowrap bg-gradient-to-r transition-all duration-300"
                    @click="crafts(1)"
                  >
                    <el-icon class="mr-1"><search /></el-icon>
                    查找
                  </el-button>
                </div>
              </el-form-item>
            </div>

            <el-form-item>
              <el-button
                class="!rounded-button whitespace-nowrap border-gray-300 hover:bg-gray-50 transition-all duration-300"
                @click="getExcel"
              >
                <el-icon class="mr-1"><Download /></el-icon>
                导出Excel
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 搜索区域展开 -->
        <div class="px-4 space-y-4 pb-1" v-if="screenFlag">
          <el-form>
            <div class="flex">
              <el-form-item label="订单日期" class="font-bold">
                <el-date-picker
                  v-model="form.startTime"
                  type="daterange"
                  placeholder="请选择日期"
                  class="mr-5"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  clearable
                  value-format="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                  style="width: 240px"
                />
              </el-form-item>
              <el-form-item label="分享单号">
                <el-input
                  v-model="queryForm.orderShareNo"
                  placeholder="分享单号"
                  clearable
                  style="width: 220px; margin-right: 20px"
                  class="!rounded-button"
                  @keydown.enter.prevent="crafts(1)"
                />
              </el-form-item>
              <el-form-item label="商品名称">
                <el-input
                  v-model="queryForm.sellingWareName"
                  placeholder="商品名称"
                  clearable
                  style="width: 220px"
                  class="!rounded-button mr-4"
                  @keydown.enter.prevent="crafts(1)"
                />
              </el-form-item>
            </div>
            <div class="flex">
              <el-form-item label="快递单号">
                <el-input
                  v-model="queryForm.expressNo"
                  placeholder="快递单号"
                  clearable
                  style="width: 220px; margin-right: 20px"
                  class="!rounded-button"
                  @keydown.enter.prevent="crafts(1)"
                />
              </el-form-item>
              <el-form-item label="商品分类">
                <el-tree-select
                  style="width: 200px; margin-right: 20px"
                  v-model="queryForm.sellingWareCate"
                  :data="categories"
                  clearable
                  placeholder="商品分类"
                  check-strictly
                  :render-after-expand="false"
                  @change="crafts(1)"
                />
              </el-form-item>
            </div>
          </el-form>
        </div>
        <div
          class="rounded-lg border border-gray-100 mb-5 p-2"
          v-loading="loading"
        >
          <!-- 订单大卡片容器 -->
          <div
            v-if="tableData.length"
            v-for="(item, index) in tableData"
            :key="item.systemOrderNo"
            class="mb-6 p-4 rounded-md border border-dashed border-[#dcdfe6] hover:border-appGreen transition-colors cursor-pointer"
          >
            <!-- 订单基本信息 -->

            <div
              class="flex items-center justify-between text-base text-[#666]"
            >
              <div class="flex items-center space-x-4">
                <span class="text-gray-500"
                  >订单号：
                  <span class="text-appGreen">{{ item.systemOrderNo }}</span>
                </span>
                <!-- <span class="text-gray-500"
                  >分享单号：<span class="text-appGreen">{{
                    item.orderShareNo
                  }}</span></span
                > -->
                <span class="text-gray-500"
                  >下单时间：<span class="text-appGreen">{{
                    formatDateTime(item.createTime)
                  }}</span></span
                >
                <span v-if="item.deliveryType == 1" class="text-gray-500"
                  >自提码：<span class="text-appGreen">{{
                    item.pickupCode
                  }}</span></span
                >
              </div>
              <div>
                <el-tag class="mr-2" v-if="item.orderCurMarker == 1"
                  >加急订单</el-tag
                >
                <el-tag
                  :type="
                    getState(item.systemOrderStatus) === '已完成' ||
                    getState(item.systemOrderStatus) === '已付款'
                      ? 'success'
                      : 'warning'
                  "
                  >{{ getState(item.systemOrderStatus) }}</el-tag
                >
              </div>
            </div>

            <div
              v-if="item.deliveryType == 0 && item?.logisticsOrderNo"
              class="text-gray-500 mt-1 text-base leading-relaxed"
            >
              <span class="text-nowrap">快递单号：</span>
              <span class="text-appGreen break-all">{{
                item.logisticsOrderNo
              }}</span>
            </div>

            <!-- 图片和价格 -->
            <div style="">
              <div class="py-4 space-y-4">
                <div
                  v-for="(product, index) in item.goodsList"
                  @click="toDetail(item)"
                  :key="index"
                  class="flex items-center cursor-pointer ml-4"
                  style=""
                >
                  <div class="w-20 h-20 overflow-hidden rounded-md" style="">
                    <img
                      :src="product.imgSrc"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div class="ml-4 flex-1">
                    <div class="text-gray-900 font-medium">
                      {{ product.name }}
                    </div>
                    <!-- <div class="text-gray-500 mt-1">
                {{ product.specification }}
              </div> -->
                  </div>
                  <div class="text-right">
                    <div class="text-orange-500 font-medium">
                      ¥{{ product.price }}
                    </div>
                    <div class="text-gray-500 mt-1">
                      {{ product.quantity }}个
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 总价 -->
            <div
              class="text-[#6c6c6c] flex justify-end items-end !mt-0 text-right flex-col"
              style=""
            >
              <div class="text-sm text-right">
                总价： ￥{{
                  (item.orderAdvancePayAmount / 100).toFixed(2) ?? ''
                }}
              </div>
              <div class="text-xs mt-1 text-right">
                含运费(
                {{ (item.logisticsCostAmount / 100).toFixed(2) ?? '' }})
              </div>
            </div>

            <!-- 按钮组 -->
            <div
              class="flex justify-between pt-4 border-t"
              v-if="item.deliveryType != 1"
            >
              <div class="text-gray-500 flex text-base">
                <div>收货人：</div>
                <div class="min-w-[150px]">{{ item.recvName }}</div>
              </div>
              <div class="text-gray-500 flex text-base">
                <div>联系电话：</div>
                <div class="min-w-[150px]">{{ item.recvPhone }}</div>
              </div>
              <div class="text-gray-500 flex-1 text-base">
                收货地址：{{ item.recvAddress }}
                {{ item.recvArea }}
              </div>
            </div>
            <div class="flex justify-end items-end space-x-2 text-xs">
              <div
                class="text-blue-500 cursor-pointer text-center h-7 leading-7"
                @click="toDetail(item)"
              >
                查看详情
              </div>
              <div
                class="text-blue-500 cursor-pointer text-center h-7 leading-7"
                v-if="
                  [1, 2, 3].indexOf(item.systemOrderStatus) >= 0 &&
                  item.deliveryType != 1
                "
                @click="upAdress(item)"
              >
                修改地址
              </div>
              <div
                class="text-green-500 cursor-pointer text-center h-7 leading-7"
                @click="payment(item)"
                v-if="[1].indexOf(item.systemOrderStatus) >= 0"
              >
                立即付款
              </div>
              <div
                class="text-red-500 cursor-pointer text-center h-7 leading-7"
                @click="cancel(item)"
                v-if="[1].indexOf(item.systemOrderStatus) >= 0"
              >
                取消订单
              </div>
              <div
                class="text-pink-500 cursor-pointer text-center h-7 leading-7"
                @click="AfterSaleOrder(item)"
                v-if="[2, 3, 4, 5].indexOf(item.systemOrderStatus) >= 0"
              >
                申请售后
              </div>
              <div
                class="text-blue-500 cursor-pointer text-center h-7 leading-7"
                @click="checkLogistics(item)"
                v-if="
                  [4, 5].indexOf(item.systemOrderStatus) >= 0 &&
                  item.deliveryType === 0
                "
              >
                查看物流
              </div>
              <div
                class="text-green-500 cursor-pointer text-center h-7 leading-7"
                @click="confirmReceipt(item)"
                v-if="[4].indexOf(item.systemOrderStatus) >= 0"
              >
                确认收货
              </div>
            </div>
            <!-- 分割线 -->
            <!-- <el-divider
              style="margin: 12px 0 16px 0"
              v-if="index != tableData.length - 1"
              border-style="dashed"
            /> -->
          </div>

          <div v-else class="flex justify-center items-center text-gray-400">
            暂无相关订单
          </div>
          <pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            :total="total"
            @pagination="changePage"
          />
        </div>
      </div>
    </div>

    <el-row justify="end" class="mt-3"> </el-row>
    <Append
      :open="flag"
      @close="flag = false"
      :row="row"
      :defaultFlag="false"
      @save="saveAdress"
    ></Append>
  </div>
</template>
<script setup>
import { ref, reactive, computed, watch, defineProps, defineEmits } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import AppAPI from '@/api/__generated__/App'
import Append from '@/components/Adress'
import { ElMessage, ElMessageBox } from 'element-plus'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import stateList from './orderStatus'
import { Search } from '@element-plus/icons-vue'
import Exrel from '@/plugins/download'
import to from 'await-to-js'
import tab from '@/plugins/tab'
const props = defineProps({
  status: {
    type: Number,
    default: ''
  },
  tableApi: {
    type: Function,
    default: () => {}
  }
})
const emit = defineEmits()
const tableData = ref([])
const total = ref(0)
const checkAll = ref(false)
const flag = ref(false)
const indeterminate = ref(false)
const row = ref()
const router = useRouter()
const route = useRoute()
const screenFlag = ref(false)
const categories = ref([])
const selection = ref([])
const orderPage = ref(null)
const activeName = ref('order')
const loading = ref(false)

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
const queryForm = reactive({
  page: 1,
  type: '',
  pageSize: 10,
  category: [],
  conditions: '',
  systemOrderNo: '',
  systemOrderStatus: '',
  startTime: '',
  endTime: '',
  userName: '',
  sellingWareName: '',
  sellingWareCate: '',
  orderShareNo: '',
  expressNo: ''
})
const form = reactive({
  Time: [],
  productCate: '',
  conditions: '',
  courierNumberL: '',
  startTime: []
})
const statuseList = ref([
  {
    name: '全部订单',
    key: 'order'
  },
  {
    name: '待付款',
    key: 'payment'
  },
  {
    name: '已付款',
    key: 'production'
  },
  {
    name: '生产中',
    key: 'inProduction'
  },
  {
    name: '待收货',
    key: 'shipments'
  },
  {
    name: '售后处理中',
    key: 'cancel'
  }
])
const date = ref()
const getTime = () => {
  console.log(form.startTime)
  form.startTime.map((item, index) => {
    if (index == 1) {
      // 创建一个日期对象
      const date = new Date(item)

      // 获取年、月、日
      const year = date.getFullYear()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')

      // 构建新的日期字符串
      const formattedDate = `${year}-${month}-${day}`

      queryForm.endTime = formattedDate
    } else {
      // 创建一个日期对象
      const date = new Date(item)

      // 获取年、月、日
      const year = date.getFullYear()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')

      // 构建新的日期字符串
      const formattedDate = `${year}-${month}-${day}`
      // 将日期对象格式化成 ISO 8601 格式
      queryForm.startTime = formattedDate
    }
  })
}
watch(
  () => form.startTime,
  () => {
    crafts(1)
  }
)
const getDate = () => {
  date.value = new Date()
}
getDate()
const detail = (val, log = null) => {
  let obj = {
    code: val.systemOrderNo
  }
  if (log) {
    obj.logistics = true
  }
  router.push({
    path: 'detail',
    query: obj
  })
}
const changePage = (obj) => {
  console.log(obj)
  queryForm.page = obj.page
  queryForm.pageSize = obj.limit
  crafts()
}
const crafts = async (num = null) => {
  let arr = []
  arr = findItemByCode(categories.value, queryForm.sellingWareCate)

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
  if (form.startTime) {
    if (form.startTime.length) {
      getTime()
    }
  } else {
    queryForm.startTime = ''
    queryForm.endTime = ''
  }

  const body = {
    ...queryForm,
    page: num ? num : queryForm.page,
    sellingWareCate: arr === null ? [] : arr === '' ? [] : arr,
    systemOrderStatus:
      queryForm.systemOrderStatus == 0
        ? ''
        : queryForm.systemOrderStatus == 5
          ? 7
          : queryForm.systemOrderStatus,
    systemOrderNo: queryForm.systemOrderNo.trim(),
    orderShareNo: queryForm.orderShareNo.trim()
  }
  if (body.systemOrderStatus != '') {
    body.systemOrderStatus = Number(body.systemOrderStatus)
  }
  loading.value = true
  const [err, res] = await to(props.tableApi(body))
  if (!err) {
    console.log(res)
    tableData.value = res.data.records
    tableData.value.map((item) => {
      item.flag = false
      selection.value.map((item2) => {
        if (item.systemOrderNo == item2.systemOrderNo) {
          item.flag = true
        }
      })
      let arr = item.sellingWareImg.split(',')
      let arr2 = changeDetail(item.orderDetail).split(',')
      item.goodsList = parseProducts(item.orderDetail)
      item.goodsList.map((item2, index) => {
        item2.imgSrc = arr[index]
      })
    })

    total.value = res.data.total
  }
  loading.value = false
}
const parseProducts = (input) => {
  return input.split(',').map((item) => {
    const [nameAndQuantity, price] = item.split('_')
    const [name, quantity] = nameAndQuantity.split('x')
    return {
      name: name.trim(), // 商品名称
      quantity: parseInt(quantity.trim(), 10), // 数量
      price: parseFloat(price.replace('￥', '').trim()) // 价格
    }
  })
}
const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt('1000', 2) })
  )
  if (!err) {
    const tree = arrayToTree(res.data, 'sellingWareCateCode')
    addPropertyToTree(tree, 'cateName', 'sellingWareCateCode')
    categories.value = tree
  }
}

const getState = (val) => {
  return orderStatus[val]
}
const upAdress = (val) => {
  row.value = val
  flag.value = true
}
const saveAdress = async (val) => {
  flag.value = false
  const body = {
    ...row.value,
    recvName: val.recvName,
    recvPhone: val.recvPhone,
    recvAddressId: val.recvAddressId,
    recvAddress: val.recvAddress,
    recvArea: val.recvArea
  }
  const [err, res] = await to(AppAPI.updateOrderAddress(body))
  if (!err) {
    ElMessage.success('修改收货地址成功')
    crafts()
  }
}
const changeDetail = (val) => {
  let arr = val.split(',')
  let str = ''
  arr.map((item, index) => {
    const matchResult = item.match(/[^_]+/)
    if (matchResult) {
      // matchResult 是一个数组，第一个元素是匹配到的内容
      str += matchResult[0]
      if (index < arr.length - 1) {
        str += ','
      }
    }
  })

  return str
}
const changeAll = (val) => {
  indeterminate.value = false
  tableData.value.map((item) => {
    item.flag = val
    if (val) {
      selection.value.push(item)
    } else {
      selection.value = selection.value.filter(
        (i) => i.systemOrderNo != item.systemOrderNo
      )
    }
  })
  selection.value = selection.value.filter(
    (value, index, self) =>
      self.findIndex((obj) => obj.systemOrderNo === value.systemOrderNo) ===
      index
  )
}
const cancel = async (val) => {
  ElMessageBox.confirm('确定要取消订单吗', '取消订单', {
    distinguishCancelAndClose: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(async () => {
      const [err, res] = await to(
        AppAPI.orderCancellation({
          systemOrderNo: val.systemOrderNo
        })
      )
      if (!err) {
        ElMessage({
          message: '取消订单成功',
          type: 'success'
        })
        crafts()
      }
    })
    .catch((action) => {})
}

function findItemByCode(arr, code) {
  if (code !== '') {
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

const tiemFlag = (date) => {
  return date.getTime() > new Date().getTime()
}
const init = () => {
  if (route.query.status) {
    queryForm.systemOrderStatus = Number(route.query.status)
    activeName.value = statuseList.value[queryForm.systemOrderStatus].key
    if (route.query.status == 0) {
      const date = new Date()
      let month = date.getMonth() + 1
      let day = date.getDate()
      if (month < 10) {
        month = '0' + month
      }
      if (day < 10) {
        day = '0' + day
      }
      let str = `${date.getFullYear()}-${month}-${day}`
      form.startTime = [str, str]
    }
  }

  if (form.startTime.length == 0) {
    crafts(1)
    console.log(form.startTime)
  }

  getCateList()
}
const selectData = (val) => {
  let arr = tableData.value.filter((i) => i.flag === true)

  if (arr.length) {
    if (arr.length === tableData.value.length) {
      indeterminate.value = false
      checkAll.value = true
    } else {
      indeterminate.value = true
    }
  } else {
    indeterminate.value = false
    checkAll.value = false
  }
  if (val.flag) {
    selection.value.push(val)
  } else {
    selection.value = selection.value.filter(
      (i) => i.systemOrderNo != val.systemOrderNo
    )
  }
  selection.value = selection.value.filter(
    (value, index, self) =>
      self.findIndex((obj) => obj.systemOrderNo === value.systemOrderNo) ===
      index
  )
}
const AfterSaleOrder = (val) => {
  router.push({ path: 'afterSale', query: { code: val.systemOrderNo } })
}
const payment = (val) => {
  router.push({
    path: '/payment',
    query: {
      code: val.systemOrderNo
    }
  })
}

function formatDateTime(dateTimeString) {
  const dateTime = new Date(dateTimeString)
  const year = dateTime.getFullYear()
  const month = String(dateTime.getMonth() + 1).padStart(2, '0') // Month is 0-based
  const day = String(dateTime.getDate()).padStart(2, '0')
  const hours = String(dateTime.getHours()).padStart(2, '0')
  const minutes = String(dateTime.getMinutes()).padStart(2, '0')
  const seconds = String(dateTime.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

const checkLogistics = (val) => {
  router.push({
    path: 'detail',
    query: {
      code: val.systemOrderNo,
      logistics: 1
    }
  })
}
const toDetail = (val) => {
  router.push({
    path: 'detail',
    query: {
      code: val.systemOrderNo
    }
  })
}
const getExcel = async () => {
  let arr = []
  arr = findItemByCode(categories.value, queryForm.sellingWareCate)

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
  if (form.startTime) {
    if (form.startTime.length) {
      getTime()
    }
  } else {
    queryForm.startTime = ''
    queryForm.endTime = ''
  }
  const body = {
    ...queryForm,
    sellingWareCate: arr === null ? [] : arr === '' ? [] : arr
  }
  if (body.systemOrderStatus != '') {
    body.systemOrderStatus = Number(body.systemOrderStatus)
  }
  delete body.pageSize
  delete body.page
  Exrel.name('app/order/getOrderExport', body)
}
const confirmReceipt = async (val) => {
  ElMessageBox.confirm('确认已收到货品吗', '确认收货', {
    distinguishCancelAndClose: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(async () => {
      const [err, res] = await to(
        AppAPI.orderReceived({
          systemOrderNo: val.systemOrderNo
        })
      )
      if (!err) {
        crafts()
      }
    })
    .catch((action) => {})
}

const handleClick = (index) => {
  queryForm.systemOrderStatus = index

  activeName.value = statuseList.value[index].key
  crafts()
}
// watch(
//   () => form.startTime,
//   () => {
//     console.log(form.startTime, 111);
//   },
//   { immediate: true }
// );
init()
</script>
<style scoped lang="scss">
:deep(.el-date-editor.el-input__wrapper) {
  width: 100%;
}
::-webkit-scrollbar {
  display: none;
}
:deep(.el-tabs__header) {
  height: 60px; /* 设置标题栏高度 */
}
</style>

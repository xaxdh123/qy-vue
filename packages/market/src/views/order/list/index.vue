<template>
  <div class="attribute-wrapper">
    <div>
      <div v-compute>
        <div class="text-3xl">订单列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline>
          <el-form-item style="width: 308px">
            <el-date-picker
              v-model="dateRange"
              value-format="YYYY-MM-DD"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @clear="getOrderList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.systemOrderNo"
              clearable
              placeholder="订单编号"
              @keydown.enter.prevent="getOrderList({ page: 1 })"
              @clear="getOrderList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.userName"
              clearable
              placeholder="客户名"
              @keydown.enter.prevent="getOrderList({ page: 1 })"
              @clear="getOrderList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.orderShareNo"
              clearable
              placeholder="输入 * 展示所有分享订单"
              @keydown.enter.prevent="getOrderList({ page: 1 })"
              @clear="getOrderList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.systemOrderStatus"
              clearable
              placeholder="请选择订单状态"
              @change="getOrderList({ page: 1 })"
            >
              <el-option
                v-for="item in orderType"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="getOrderList({ page: 1 })" type="primary">
              查询
            </el-button>
          </el-form-item>

          <el-form-item style="float: right">
            <el-button
              @click="handleExportProduct"
              type="warning"
              plain
              icon="Download"
              v-hasPermi="['market:order:export']"
            >
              导出商品信息
            </el-button>
            <el-button
              @click="handleExport"
              type="warning"
              plain
              icon="Download"
              v-hasPermi="['market:order:export']"
            >
              导出订单
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="tableData"
          height="100%"
          row-key="systemOrderNo"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getOrderList"
        />
      </div>
    </div>
    <!-- <addPage
      v-if="add"
      :open="add"
      @close="
        () => {
          add = false
          getOrderList()
        }
      "
      :data="selection"
    ></addPage> -->

    <!-- 修改金额 -->
    <update-money
      v-if="upMoney"
      :open="upMoney"
      @close="
        () => {
          upMoney = false
          getOrderList()
        }
      "
      :data="upMoneyList"
    ></update-money>

    <!-- 自提信息 -->
    <Delivery
      v-if="deliveryFlag"
      :open="deliveryFlag"
      :data="editData"
      @close="deliveryFlag = false"
      @save="saveDelivery"
    />

    <!-- 修改收货地址 -->
    <AppendAddress
      v-if="flag"
      :open="flag"
      @close="flag = false"
      :row="row"
      @save="save"
      :title="title"
    ></AppendAddress>

    <!-- 修改配送方式 -->
    <AppendDeliveryType
      v-if="deliveryTypeFlag"
      :open="deliveryTypeFlag"
      @close="deliveryTypeFlag = false"
      :row="row"
      @save="
        () => {
          deliveryTypeFlag = false
          getOrderList()
        }
      "
      :title="deliveryTypeTitle"
    ></AppendDeliveryType>

    <!-- 提交生产 -->
    <addProduce
      v-if="isProduce"
      :open="isProduce"
      @close="isProduce = false"
      @save="
        () => {
          isProduce = false
          getOrderList()
        }
      "
      :row="isProduceList"
    />

    <!-- 增加包裹/提交发货 -->
    <submitShipment
      v-if="isSubmit"
      :open="isSubmit"
      @close="isSubmit = false"
      @save="
        () => {
          isSubmit = false
          getOrderList()
        }
      "
      :row="isShipment"
      :add="isAdd"
    />

    <!-- 添加售后 -->
    <AppendAfter
      v-if="addflag"
      :open="addflag"
      @close="addflag = false"
      :row="isSale"
      @save="
        () => {
          addflag = false
          getOrderList()
        }
      "
    />
  </div>
</template>

<script setup name="Order" lang="jsx">
import { AdminAPI } from '@api/index'
import { CODE_ENUM, ROUTE_NAME_ENUM, orderMenu, orderType } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol } from '@qiyin/hooks'
import addPage from './add.vue'
import updateMoney from './upmoney.vue'
import { YYYYMMDD, YYYYMM, amountFormatter } from '@qiyin/utils'
import Exrel from '@/plugins/download'
import AppendAddress from '@/components/Adress'
import AppendDeliveryType from '@/components/DeliveryType'
import AppendAfter from '../component/appendAfter.vue'
import { ElMessage } from 'element-plus'
import addProduce from '@/components/addProduce'
import submitShipment from '@/components/submitShipment'
import Delivery from './delivery.vue'
import { onActivated, onMounted } from 'vue'

const add = ref(false)
const upMoney = ref(false)
const isMove = ref(false)
const isProduceList = ref({})
const dateRange = ref([])
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const upMoneyList = ref()
const flag = ref(false)
const row = ref()
const isSale = ref()
const selection = ref([])
const title = ref('')
const addflag = ref(false)
const isAdd = ref(false)
const isProduce = ref(false)
const deliveryFlag = ref(false)
const isSubmit = ref(false)
const isShipment = ref({})
const editData = ref(null)
const route = useRoute()
const deliveryTypeFlag = ref(false)
const deliveryTypeTitle = ref('')

const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  startTime: '',
  endTime: '',
  systemOrderNo: '',
  recvName: ''
})

const router = useRouter()

const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'systemOrderNo',
      label: '订单号',
      width: 180,
      align: 'center',
      render(h, { row }) {
        return (
          <div class="flex items-center gap-2">
            <span
              class="text-blue-600 underline cursor-pointer"
              onClick={() => details(row)}
            >
              {row.systemOrderNo}
            </span>
            {row.orderCurMarker === 1 && (
              <el-tag type="danger" effect="plain" size="small">
                急
              </el-tag>
            )}
          </div>
        )
      }
    },
    {
      prop: 'sellingWareImg',
      label: '商品图片',
      type: 'image',
      align: 'center',
      showOverflowTooltip: false,
      image: {
        trigger: 'click'
      }
    },

    {
      prop: 'orderDetail',
      align: 'center',
      label: '订单信息'
    },
    {
      prop: 'userName',
      align: 'center',
      label: '客户'
    },
    {
      prop: 'orderShareNo',
      label: '分享单号',
      align: 'center'
    },
    {
      prop: 'recvName',
      align: 'center',
      label: '收货人'
    },
    {
      prop: 'recvPhone',
      align: 'center',
      label: '手机号'
    },
    {
      prop: 'recvAddress',
      label: '地址',
      align: 'center',
      render(h, { row }) {
        const address = row.recvAddress ?? ''
        const area = row.recvArea ?? ''
        return address || area ? `${address}${area}` : ''
      }
    },
    {
      prop: 'managerName',
      align: 'center',
      label: '仓库负责人'
    },
    {
      prop: 'managerPhone',
      align: 'center',
      label: '负责人手机号'
    },
    {
      prop: 'systemOrderStatus',
      label: '订单状态',
      align: 'center',
      render(h, { row }) {
        return orderMenu[row.systemOrderStatus]
      }
    },
    // {
    //   prop: 'orderCurMarker',
    //   label: '是否加急',
    //   align: 'center',
    //   render(h, { row }) {
    //     return (
    //       <el-tag
    //         type={row.orderCurMarker === 1 ? 'danger' : 'info'}
    //         effect="plain"
    //       >
    //         {row.orderCurMarker === 1 ? '加急' : '普通'}
    //       </el-tag>
    //     )
    //   }
    // },
    {
      prop: 'orderAdvancePayAmount',
      label: '订单金额',
      align: 'center',
      formatter: (a, b, value) => amountFormatter(value / 100)
    },
    {
      prop: 'createTime',
      label: '创建时间',
      align: 'center',
      render(h, { row }) {
        return YYYYMMDD(row.createTime)
      }
    },
    {
      prop: 'remark',
      align: 'center',
      label: '备注'
    },
    {
      prop: 'setting',
      label: '操作',
      align: 'center',
      type: 'menu',
      menus({ row }) {
        let menuItem = []
        if (orderMenu[row.systemOrderStatus] === '待付款') {
          menuItem.push({
            permission: ['market:order:upMoney'],
            label: '修改金额',
            function() {
              upMoneyfun(row)
            }
          })
        }

        if (
          (orderMenu[row.systemOrderStatus] === '已付款' ||
            orderMenu[row.systemOrderStatus] === '生产中') &&
          row.deliveryType !== 1
        ) {
          menuItem.push({
            permission: ['market:order:address'],
            label: '修改收货地址',
            function() {
              openDialog(row)
            }
          })
        }

        if (
          orderMenu[row.systemOrderStatus] === '已付款' ||
          orderMenu[row.systemOrderStatus] === '生产中'
        ) {
          menuItem.push({
            permission: ['market:order:address'],
            label: '修改配送方式',
            function() {
              openDeliveryTypeDialog(row)
            }
          })
        }

        // 已付款并且不是定制品
        // 定制品的需要提交生产
        // 成品可以直接发货
        if (
          orderMenu[row.systemOrderStatus] === '已付款' &&
          !row.sellingWareTypeCode.includes('SELL-TY-FINISH')
        ) {
          menuItem.push({
            permission: ['market:order:submitProduct'],
            label: '提交生产',
            function() {
              submitProduct(row)
            }
          })
        }

        if (
          (orderMenu[row.systemOrderStatus] === '已付款' ||
            orderMenu[row.systemOrderStatus] === '生产中') &&
          row.deliveryType === 1
        ) {
          menuItem.push({
            permission: ['market:order:submit'],
            label: '提交自提信息',
            function() {
              // 定制品先提交生产 才可以发货
              if (
                !row.sellingWareTypeCode.includes('SELL-TY-FINISH') &&
                orderMenu[row.systemOrderStatus] === '已付款'
              ) {
                ElMessage.error('定制品需要先提交生产 ！')
                return
              }
              deliveryFlag.value = true
              editData.value = row
            }
          })
        }

        // 自提单 成品 已付款 可以直接发货
        // 第一个是成品 已付款 可以直接发货 不需要生产
        if (
          ((orderMenu[row.systemOrderStatus] === '已付款' &&
            row.sellingWareTypeCode.includes('SELL-TY-FINISH')) ||
            (orderMenu[row.systemOrderStatus] === '生产中' &&
              row.deliveryType !== 1)) &&
          row.deliveryType !== 1
        ) {
          menuItem.push({
            permission: ['market:order:submit'],
            label: '提交发货',
            function() {
              addPackage(row, false)
            }
          })
        }

        if (
          orderMenu[row.systemOrderStatus] === '已付款' ||
          orderMenu[row.systemOrderStatus] === '生产中' ||
          orderMenu[row.systemOrderStatus] === '已发货' ||
          orderMenu[row.systemOrderStatus] === '已收货'
        ) {
          menuItem.push({
            permission: ['market:order:appendAfter'],
            label: '新增售后',
            function() {
              submitSale(row)
            }
          })
        }

        if (
          orderMenu[row.systemOrderStatus] === '已发货' &&
          row.deliveryType == 0
        ) {
          menuItem.push({
            permission: ['market:order:addPackage'],
            label: '增加包裹',
            function() {
              addPackage(row, true)
            }
          })
        }

        if (
          (orderMenu[row.systemOrderStatus] === '已发货' ||
            orderMenu[row.systemOrderStatus] === '已收货' ||
            orderMenu[row.systemOrderStatus] === '已完成') &&
          row.deliveryType == 0
        ) {
          menuItem.push({
            permission: ['market:order:checkLog'],
            label: '查看物流',
            function() {
              router.push({
                name: 'Logistics',
                query: {
                  systemOrderNo: row.systemOrderNo
                }
              })
            }
          })
        }

        if (orderMenu[row.systemOrderStatus] === '售后处理中') {
          menuItem.push({
            permission: ['market:order:aftering'],
            label: '售后处理',
            function() {
              router.push({
                name: ROUTE_NAME_ENUM.AFTER_ROUTE,
                query: {
                  systemOrderNo: row.systemOrderNo
                }
              })
            }
          })
        }

        return [...menuItem]
      }
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'marketLogistic'
  }
)

const { wrapper, vCompute } = useHeight({
  defaultHeight: '140px'
})

function handleSelect(select) {
  selection.value = select
}
// 添加包裹 | 提交发货
async function addPackage(row, is) {
  const res = await AdminAPI.getOrderMainDetails({
    systemOrderNo: row.systemOrderNo
  })
  isShipment.value = res.data
  isAdd.value = is
  isSubmit.value = true
  getOrderList()
}

// 提交发货
// async function submit(row) {
//   const res = await AdminAPI.getOrderMainDetails({
//     systemOrderNo: row.systemOrderNo
//   })
//   isShipment.value = JSON.parse(JSON.stringify(res.data))
//   isAdd.value = false
//   isSubmit.value = true
// }

// 新增售后按钮
async function submitSale(row) {
  const res = await AdminAPI.getOrderMainDetails({
    systemOrderNo: row.systemOrderNo
  })
  isSale.value = res.data
  addflag.value = true
}

// 修改收货地址按钮
const openDialog = (val) => {
  row.value = val
  flag.value = true
  title.value = '修改收货地址'
}

const openDeliveryTypeDialog = (val) => {
  row.value = val
  deliveryTypeFlag.value = true
  deliveryTypeTitle.value = '修改配送方式'
}
// 修改地址
async function save(body) {
  body.sellingWareImg = body.sellingWareImg.join(',')
  const res = await AdminAPI.updateOrderAddress(body)
  if (res.code === 200) {
    ElMessage.success('修改地址成功')
    flag.value = false
    getOrderList()
  }
}

// 提交生产
async function submitProduct(row) {
  const res = await AdminAPI.getOrderMainDetails({
    systemOrderNo: row.systemOrderNo
  })
  isProduceList.value = res.data
  isProduce.value = true
  await nextTick()
  getOrderList()
}

/** 导出按钮操作 */
async function handleExport() {
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0]
    body.endTime = dateRange.value[1]
  }
  body.orderNoList = selection.value.map((val) => val.systemOrderNo)
  Exrel.name('admin/order/getOrderExport', body)
}

async function handleExportProduct() {
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0]
    body.endTime = dateRange.value[1]
  }
  body.orderNoList = selection.value.map((val) => val.systemOrderNo)
  Exrel.name('admin/order/orderWareExport', body)
}

// 修改金额
function upMoneyfun(row) {
  upMoney.value = true
  upMoneyList.value = JSON.parse(JSON.stringify(row))
  upMoneyList.value.sellingWareImg = upMoneyList.value.sellingWareImg.join(',')
}

// 详情地址
const details = (row) => {
  router.push({
    name: ROUTE_NAME_ENUM.ORDER_DETAIL_ROUTE,
    query: {
      systemOrderNo: row.systemOrderNo
    }
  })
}
const isFetching = ref(false)

async function getOrderList(pagination) {
  if (isFetching.value) return
  isFetching.value = true
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
    systemOrderNo: queryForm.systemOrderNo.trim(),
    recvName: queryForm.recvName.trim()
  }
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0]
    body.endTime = dateRange.value[1]
  } else {
    body.startTime = ''
    body.endTime = ''
  }
  const res = await AdminAPI.getOrderMainAllList(body)
  tableData.value = res.data.records
  tableData.value.map((item) => {
    item.sellingWareImg = item.sellingWareImg.split(',')
  })

  total.value = res.data.total
  isFetching.value = false
  return res
}

function init() {
  // 清空 queryForm 除 page、pageSize 外的字段
  Object.assign(queryForm, {
    code: '',
    conditions: '',
    startTime: '',
    endTime: '',
    systemOrderNo: '',
    recvName: '',
    userName: '',
    orderShareNo: '',
    systemOrderStatus: null
  })

  dateRange.value = []

  // 时间
  if (route.query?.today) {
    // 当天的时间戳
    let today = new Date(new Date().toLocaleDateString()).getTime()
    let timeGoal = new Date(today + 86400000)
    dateRange.value = [YYYYMM(today), YYYYMM(timeGoal)]
  }
  if (route.query?.yesterday) {
    // 当天的时间戳
    let today = new Date(new Date().toLocaleDateString()).getTime()
    let timeGoal = new Date(today - 86400000)
    dateRange.value = [YYYYMM(timeGoal), YYYYMM(today)]
  }
  if (route.query?.seven) {
    let today = new Date(new Date().toLocaleDateString()).getTime()
    let timeGoal = new Date(today - 86400000 * 7)
    dateRange.value = [YYYYMM(timeGoal), YYYYMM(today)]
  }
  if (route.query?.month) {
    let today = new Date()
    let start1 = new Date(new Date().toLocaleDateString()).getTime()
    let month = today.getMonth() + 1
    let start = today.getFullYear() + '-' + month + '-' + '1'
    dateRange.value = [YYYYMM(start), YYYYMM(start1)]
  }

  // 交易状态
  if (route.query?.dispatch) {
    // 已发货
    queryForm.systemOrderStatus = 4
  } else if (route.query?.obligation) {
    // 待付款
    queryForm.systemOrderStatus = 1
  } else if (route.query?.toProduce) {
    // 待生产
    queryForm.systemOrderStatus = 2
  } else {
    queryForm.systemOrderStatus = null
  }
  getOrderList()
}

init()
watch(
  () => route.query,
  (newQuery, oldQuery) => {
    init()
  }
)
const saveDelivery = () => {
  deliveryFlag.value = false
  getOrderList()
}
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}
</style>

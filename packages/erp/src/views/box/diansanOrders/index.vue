<template>
  <div>
    <div v-compute>
      <el-form size="small">
        <div class="flex flex-wrap">
          <!-- <form-items class="mr-2" @keydown.enter="handleQuery()" /> -->
          <formItem
            class="mr-6"
            prop="storeList"
            @keydown.enter="handleFilter()"
          />
          <formItem
            class="mr-6"
            prop="openBuyerNick"
            @keydown.enter="handleFilter()"
          />
          <formItem
            class="mr-6"
            prop="orderComplete"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="thirdOrderNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="createTime"
            @keydown.enter="handleFilter()"
          />

          <el-button
            type="primary"
            class="w-15 ml-4"
            :loading="loading"
            @click="handleQuery"
          >
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div>
      <div v-compute class="flex justify-end mb-2">
        <div>
          <el-button @click="setExpansion(true)" plain>展开</el-button>
          <el-button @click="setExpansion(false)" plain>折叠</el-button>
          <el-button
            type="primary"
            :loading="syncLoading"
            @click="syncAll"
            plain
            v-hasPermi="['erp:diansanOrders:sync']"
          >
            同步
          </el-button>
          <el-button
            type="danger"
            :loading="deleteLoading"
            @click="deleteOrders()"
            plain
            v-hasPermi="['erp:diansanOrders:delete']"
          >
            删除
          </el-button>
        </div>
      </div>
      <wrapper>
        <qy-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          row-key="systemOrderId"
          :data="tableData"
          height="100%"
          border
        >
          <cols />
          <!-- <el-table-column label="操作" fixed="right" :width="165">
            <template #default="{ row }">
              <div>
                <el-button
                  type="primary"
                  size="small"
                  link
                  :loading="row.syncLoading"
                  @click="sync(row)"
                  v-hasPermi="['erp:diansanOrders:sync']"
                >
                  同步
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click="deleteOrders([row])"
                  v-hasPermi="['erp:diansanOrders:delete']"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column> -->
        </qy-table>
      </wrapper>
      <Pagination
        v-show="total > 0"
        v-model:page="query.page"
        v-model:limit="query.pageSize"
        v-compute
        :total="total"
        @pagination="handleQuery"
      />
    </div>
  </div>
</template>

<script setup lang="jsx" name="Order">
import { h } from 'vue'
import { OrderAPI } from '@api/index'
import dayjs from 'dayjs'
import { timeFormat, amountFormat } from '@/utils/qiyin/table'
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import { ElMessage, ElButton, ElIcon } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { FLAG_TYPES, DIANSAN_STATUS } from '@/utils/d3/enum'
import { useRouter, useRoute } from 'vue-router'
import { amountFormatter, YYYYMMDD } from '@qiyin/utils'
import { Link } from '@element-plus/icons-vue'
import useUserStore from '@/store/modules/user'
const storeList = ref([])
const userStore = useUserStore()
const syncLoading = ref(false)
const deleteLoading = ref(false)
const tableRef = ref(null)
const queryModel = reactive([
  {
    label: '三方订单id',
    key: 'thirdOrderNo',
    type: 'string'
  },
  {
    label: '店铺名称',
    key: 'storeList',
    type: 'select',
    options: computed(() => {
      return storeList.value?.map((i) => ({
        label: i.shopName,
        value: i.shopName
      }))
    }),
    props: {
      'collapse-tags': true,
      filterable: true,
      multiple: true,
      clearable: true,
      placeholder: '请选择店铺'
    }
  },
  {
    label: '客户网名',
    key: 'openBuyerNick',
    type: 'string'
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: {
      type: 'datetimerange'
    }
  },
  // {
  //   label: '订单完成状态',
  //   key: 'orderComplete',
  //   type: 'number'
  // },
  {
    type: 'select',
    key: 'orderComplete',
    label: '订单完成状态',
    options: Object.entries(DIANSAN_STATUS).map((status) => ({
      label: status[1],
      value: status[1] === '未完成' ? 0 : 1
    }))
  }
])

const { modelForm, formItems, formItem } = useFormItem(queryModel, {
  compact: true,
  syncQuery: true
})
const { run, loading } = useRequest(OrderAPI.getBoxOrderList)
const router = useRouter()
const route = useRoute()
const { wrapper, vCompute } = useHeight()

const { cols } = useCol(
  [
    { type: 'setup', fixed: 'left' },
    { type: 'selection', fixed: 'left' },
    {
      type: 'expand',
      fixed: 'left',
      render(h, { row }) {
        return (
          <qy-table data={row.orderProds} border>
            <goodCols />
          </qy-table>
        )
      }
    },
    { label: 'id', prop: 'systemOrderId', fixed: 'left' },
    {
      label: '三方id',
      prop: 'thirdOrderNo',
      fixed: 'left',
      width: 180,
      render(h, { row }) {
        return (
          <div
            class="text-blue-600 underline cursor-pointer"
            onClick={() => getDetail(row.systemOrderId)}
          >
            {row.systemOrderId}
          </div>
        )
      }
    },
    { prop: 'classify', label: '货品分类' },
    { prop: 'markAndFlag', width: 120, label: '标志' },
    { prop: 'thirdPlatform', label: '平台' },
    { prop: 'storeName', width: 150, label: '店铺名称' },
    { prop: 'thirdUserNick', width: 120, label: '业务员旺旺名' },
    { prop: 'logisticsName', width: 130, label: '物流' },
    { prop: 'logisticsOrderNo', width: 130, label: '物流单号' },
    { prop: 'refFullArea', width: 160, label: '平台省市区/县' },
    { prop: 'receiverAddress', width: 180, label: '详细地址' },
    { prop: 'receiverName', width: 110, label: '收件人姓名' },
    { prop: 'receiverMobile', width: 100, label: '手机' },
    { prop: 'openBuyerNick', width: 100, label: '客户网名' },
    { prop: 'payType', label: '支付方式' },
    { prop: 'serialNo', width: 250, label: '支付单号' },
    {
      prop: 'postFee',
      formatter: (r, c, v) => amountFormatter(v / 100),
      label: '邮费'
    },
    {
      prop: 'totalSellPrice',
      formatter: (r, c, v) => amountFormatter(v / 100),
      label: '售价合计'
    },
    {
      prop: 'totalFee',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 110,
      label: '订单应收金额'
    },
    {
      prop: 'totalPay',
      formatter: (r, c, v) => amountFormatter(v / 100),
      label: '付款金额'
    },
    {
      prop: 'createTime',
      formatter: timeFormat,
      width: 160,
      label: '创建时间'
    },
    { prop: 'auditName', width: 100, label: '客审操作人' },
    { prop: 'auditTime', formatter: timeFormat, width: 160, label: '客审时间' },
    { prop: 'finAuditName', width: 100, label: '财审操作人' },
    {
      prop: 'finAuditTime',
      formatter: timeFormat,
      width: 160,
      label: '财审时间'
    },
    { prop: 'designNames', label: '设计师' },
    { prop: 'manuscriptType', label: '稿件类型' },
    {
      prop: 'latestDeliveryTime',
      formatter: timeFormat,
      width: 160,
      label: '承诺发货时间'
    },
    { prop: 'sellerMemo', label: '客服备注' },
    { prop: 'buyerMemo', label: '买家留言' },
    { prop: 'remark', label: '本地备注' },
    {
      prop: 'orderComplete',
      width: 110,
      label: '订单完成状态',
      render(h, { row }) {
        return h('span', row.orderComplete ? '已完成' : '未完成')
      }
    },
    {
      fixed: 'right',
      type: 'menu',
      label: '操作',
      menus: [
        {
          label: '同步',
          permission: ['erp:diansanOrders:sync'],
          function({ row, col }) {
            sync(row)
          }
        },
        {
          label: '删除',
          permission: ['erp:diansanOrders:delete'],
          function({ row, col }) {
            // deleteData(row)
            deleteOrders([row])
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'BoxDiansanTable'
  }
)

const { cols: goodCols } = useCol(
  [
    {
      label: '商品图片',

      prop: 'thirdLineProdImg',
      type: 'image'
    },
    {
      label: '商品编码',
      prop: 'thirdLineProdCode'
    },
    {
      label: '商品名称',
      prop: 'thirdLineProdName'
    },
    {
      label: '商品属性',
      prop: 'thirdLineProdProp',
      width: 500,
      render(h, { row }) {
        const prop = JSON.parse(row.thirdLineProdProp)
        return (
          <div class="grid grid-cols-2">
            {Object.entries(prop?.cusProps ?? {}).map(
              ([propName, propValue]) => {
                return (
                  <div class="flex">
                    <div class="font-bold mr-2 text-nowrap">{propName}:</div>
                    {propName === '报价单号' ? (
                      <a
                        href={
                          'https://admin.qiyinbz.com/quotate-page/quoteDetail?quoteOrder=' +
                          propValue
                        }
                        target="_blank"
                        class="text-red-400 underline flex items-center space-x-0.5"
                      >
                        <span>{propValue}</span>

                        <ElIcon>
                          <Link />
                        </ElIcon>
                      </a>
                    ) : (
                      <div class="text-red-500">
                        {Array.isArray(propValue)
                          ? propValue.join(',')
                          : propValue}
                      </div>
                    )}
                  </div>
                )
              }
            )}
          </div>
        )
      }
    },
    {
      label: 'SPU',
      prop: 'thirdLineProdSpuName'
    },
    {
      label: '数量',
      prop: 'thirdLineProdNum'
    },
    {
      label: '支付金额',
      prop: 'thirdLineProdPayed',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '成本',
      prop: 'customCostAmount',
      formatter: (r, c, v) => amountFormatter(v / 100)
    }
  ],
  {
    width: 140
  }
)

function setExpansion(status) {
  tableData.value.forEach((row) => {
    tableRef.value.toggleRowExpansion(row, status)
  })
}

const query = reactive({
  ...toRefs(modelForm),
  page: 1,
  pageSize: 20
})
const tableData = ref([])
const total = ref(0)

async function handleQuery(pagination) {
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) => userStore.roles.includes(i)) && modelForm.storeList.length == 0) {
      ElMessage.error('店铺不能为空')
      return
    }
  
  query.page = pagination?.page || query.page
  for (let key in modelForm) {
    if (key !== 'createTime' && key !== 'orderComplete' && key !== 'storeList') {
      modelForm[key] = modelForm[key]?.trim?.() ?? null
    }
  }
  const res = await run({
    ...query,
    ...modelForm,
    createStartTime: modelForm.createTime?.length
      ? YYYYMMDD(modelForm.createTime[0])
      : '',
    createEndTime: modelForm.createTime?.length
      ? YYYYMMDD(modelForm.createTime[1])
      : '',
    createTime: '',
    storeList: modelForm.storeList? modelForm.storeList: [] 
  })
  tableData.value = res.data.records
  total.value = res.data.total
}
function getDetail(id) {
  router.push({
    name: ROUTE_NAME_ENUM.DSPRODUCE_ORDER_DETAIL,
    query: { systemOrderId: id }
  })
}

async function sync(row) {
  row.syncLoading = true
  const [err, res] = await to(OrderAPI.syncBoxOrder(row.thirdOrderNo))
  if (!err) {
    handleQuery()
    ElMessage.success('同步成功')
  }
  delete row.syncLoading
}

async function syncAll() {
  syncLoading.value = true
  const [err, res] = await to(OrderAPI.syncBoxOrder())
  if (!err) {
    handleQuery()
    ElMessage.success('同步成功')
  }
  syncLoading.value = false
}

async function deleteOrders(orders) {
  deleteLoading.value = true
  orders = orders ?? tableRef.value.getSelectionRows()
  const [err, res] = await to(
    OrderAPI.deleteOrder(orders.map((order) => order.systemOrderId))
  )
  if (!err) {
    handleQuery()
  }
  deleteLoading.value = false
}

async function init() {
  await userStore.getUserShops()
  storeList.value = userStore.shops
  // console.log(1, userStore.roles, storeList.value?.length)
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) => userStore.roles.includes(i))){
    if(storeList.value?.length > 0) {
      console.log('213', modelForm.storeList)
      modelForm.storeList = storeList.value.map(i => i.shopName )
    } 
  }
  if (route.query?.created) {
    let start = new Date()
    let end = new Date()
    end.setDate(start.getDate() - 30)
    modelForm.createTime = [end, start]
    delete route.query?.created
  }
  handleQuery()
}

init()
</script>

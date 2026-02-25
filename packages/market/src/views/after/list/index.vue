<template>
  <div class="attribute-wrapper">
    <div>
      <div v-compute>
        <div class="text-3xl">售后列表</div>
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
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.afterSaleStatus"
              clearable
              @change="getAfterList({ page: 1 })"
            >
              <el-option
                v-for="item in configs"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.userName"
              clearable
              placeholder="客户"
              @keydown.enter.prevent="getAfterList({ page: 1 })"
              @clear="getAfterList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.afterSaleOrderNo"
              clearable
              placeholder="售后单号"
              @keydown.enter.prevent="getAfterList({ page: 1 })"
              @clear="getAfterList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.systemOrderNo"
              clearable
              placeholder="订单编号或名称"
              @keydown.enter.prevent="getAfterList({ page: 1 })"
              @clear="getAfterList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getAfterList({ page: 1 })" type="primary">
              查询
            </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['market:after:export']"
              @click="handleExport"
              type="warning"
              plain
              icon="Download"
            >
              导出售后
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
          row-key="afterSaleOrderNo"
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
          @pagination="getAfterList"
        />
      </div>
    </div>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="SellingAPI.getCategory"
      :save-api="SellingAPI.moveBatch"
      :default-code="selection.map((item) => item.afterSaleOrderNo)"
      code="sellingWareCateCode"
      name="cateName"
      :prefix="CODE_ENUM.CRAFT_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          getAfterList()
          selection = []
          tableRef.clearSelection()
        }
      "
    />

    <qy-dialog
      :model-value="repoCheckFlag"
      title="确认仓库"
      @close="
        () => {
          repoCheckFlag = false
        }
      "
      width="750px"
      draggable
      @confirm="submitStore"
      @cancel="
        () => {
          repoCheckFlag = false
        }
      "
    >
      <div
        class="grid grid-cols-2 gap-3 w-full border border-solid border-gray-300 p-6"
      >
        <div class="flex text-gray-500">
          <div class="w-[80px]">工厂名称:</div>
          <div class="w-full mr-2" style="border-bottom: 1px solid gray">
            {{
              clickRow?.dealRecord?.dealExpress?.factoryAddress
                ?.factoryAddressName
            }}
          </div>
        </div>
        <div class="flex text-gray-500">
          <div class="w-[80px]">详细地址:</div>
          <div
            class="w-full mr-2"
            style="border-bottom: 1px solid gray"
            v-if="
              clickRow?.dealRecord?.dealExpress?.factoryAddress?.addressDetail
            "
          >
            {{
              clickRow?.dealRecord?.dealExpress.factoryAddress?.addressDetail
            }}
          </div>
        </div>
        <div class="flex text-gray-500">
          <div class="w-[80px]">快递面单:</div>
          <div class="w-full mr-2" style="border-bottom: 1px solid gray">
            {{ clickRow?.dealRecord?.dealExpress.expressNo }}
          </div>
        </div>
        <div class="flex text-gray-500">
          <div class="w-[80px]">物流费用:</div>
          <div class="w-full mr-2" style="border-bottom: 1px solid gray">
            &yen;{{
              amountFormatRatio(
                clickRow?.dealRecord?.dealExpress.expressFee / 100
              )
            }}
          </div>
        </div>
        <div class="flex text-gray-500">
          <div class="w-[80px]">负责人员:</div>
          <div class="w-full mr-2" style="border-bottom: 1px solid gray">
            {{
              clickRow?.dealRecord?.dealExpress.factoryAddress?.administrator
            }}
          </div>
        </div>
        <div class="flex text-gray-500">
          <div class="w-[80px]">联系方式:</div>
          <div class="w-full mr-2" style="border-bottom: 1px solid gray">
            {{ clickRow?.dealRecord?.dealExpress.factoryAddress?.adminPhone }}
          </div>
        </div>
      </div>
    </qy-dialog>
  </div>
</template>

<script setup name="After" lang="jsx">
import { AdminAPI, AppAPI } from '@/api/__generated__'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM, orderMenu } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useReload, useCol } from '@qiyin/hooks'
import { onActivated, onDeactivated, onMounted, ref } from 'vue'
import movingPacket from '@/components/movingPacket'
import { amountFormatRatio, YYYYMMDD } from '@qiyin/utils'
import { useRoute } from 'vue-router'
import Exrel from '@/plugins/download'

const router = useRouter()
const route = useRoute()

const dateRange = ref([])
const isMove = ref(false)
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const configs = ref([])
const selection = ref([])
const repoCheckFlag = ref(false)
const clickRow = ref(null)
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  afterSaleStatus: '',
  userName: '',
  afterSaleOrderNo: '',
  systemOrderNo: route.query?.systemOrderNo ? route.query?.systemOrderNo : ''
})

const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'afterSaleOrderNo',
      label: '售后单号',
      width: 200,
      align: 'center',
      render(h, { row }) {
        return (
          <span
            class="text-blue-600 underline detail cursor-pointer"
            onClick={() => {
              details(row)
            }}
          >
            {row.afterSaleOrderNo}
          </span>
        )
      }
    },
    {
      prop: 'systemOrderNo',
      label: '订单号',
      width: 200,
      align: 'center'
    },
    {
      prop: 'afterSaleStatusName',
      label: '售后状态',
      width: 150,
      align: 'center'
    },
    {
      prop: 'systemOrderStatusName',
      label: '原订单状态',
      width: 100,
      align: 'center'
    },
    {
      prop: 'afterSaleStatusName',
      label: '处理事件',
      width: 400,
      render(h, { row }) {
        return (
          <div class="grid grid-cols-1">
            {!row?.dealRecord && <span>待处理</span>}

            {row?.dealRecord?.dealExpress &&
              (row.dealRecord?.dealExpress?.repoChecked === 0 ? (
                <div>
                  <span class="font-bold">退货</span>(
                  <span class="text-red-600">退货中</span>) 【退货地址：
                  {row?.dealRecord?.dealExpress?.factoryAddress?.addressDetail?.trim()
                    ? row?.dealRecord?.dealExpress.factoryAddress.addressDetail
                    : '暂无'}
                  】
                </div>
              ) : (
                <div>
                  <span class="font-bold">退货</span>（
                  <span class="text-green-600">仓库已确认</span>）【退货地址：
                  {row?.dealRecord?.dealExpress?.factoryAddress?.addressDetail?.trim()
                    ? row?.dealRecord?.dealExpress.factoryAddress.addressDetail
                    : '暂无'}
                  】
                </div>
              ))}

            {row?.dealRecord?.dealMore && (
              <div>
                <span class="font-bold">补款</span>({getListDealMore(row)}
                )【补款金额：&yen;
                {row?.dealRecord?.dealMore
                  ? amountFormatRatio(
                      row?.dealRecord?.dealMore.dealAmount / 100
                    )
                  : '暂无'}
                】
              </div>
            )}

            {row?.dealRecord?.dealRefund && (
              <div>
                <span class="font-bold">退款</span>({getListRefund(row)}
                )【退款金额：&yen;
                {row?.dealRecord?.dealRefund
                  ? amountFormatRatio(
                      row?.dealRecord?.dealRefund.dealAmount / 100
                    )
                  : '暂无'}
                】
              </div>
            )}
          </div>
        )
      }
    },
    {
      prop: 'afterSaleReasonName',
      align: 'center',
      width: 200,
      label: '售后原因'
    },
    {
      prop: 'afterSaleDesc',
      align: 'center',
      label: '售后描述'
    },
    {
      prop: 'createSysUserName',
      align: 'center',
      label: '创建人',
      render(h, { row }) {
        return row.userName
          ? '客户：' + row.userName
          : row.createSysUserName
            ? '创建人:' + row.createSysUserName
            : '暂无'
      }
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
        if (row.afterSaleStatus === 'GC-SD-WAITING') {
          menuItem.push({
            permission: ['market:after:deal'],
            label: '处理',
            function() {
              router.push({
                name: ROUTE_NAME_ENUM.AFTER_APPEND_ROUTE,
                query: { afterSaleOrderNo: row.afterSaleOrderNo }
              })
            }
          })
        }

        if (row.afterSaleStatus !== 'GC-SD-WAITING') {
          menuItem.push({
            permission: ['market:after:check'],
            label: '查看处理信息',
            function() {
              router.push({
                name: ROUTE_NAME_ENUM.AFTER_DETAIL_ROUTE,
                query: { afterSaleOrderNo: row.afterSaleOrderNo }
              })
            }
          })
        }

        if (row.dealRecord?.dealExpress?.repoChecked === 0) {
          menuItem.push({
            label: '确认仓库',
            function() {
              clickRow.value = row
              if (clickRow.value) {
                repoCheckFlag.value = true
              } else {
                ElMessage.warning('未找到仓库数据')
              }
            }
          })
        }

        return [...menuItem]
      }
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'marketAfter'
  }
)

function getListDealMore(row) {
  let list = ''
  if (!row.dealRecord?.dealMore?.settlement) {
    list = <span class="text-green-600">未支付</span>
  } else if (row.dealRecord?.dealMore?.settlement.curStatus === 0) {
    list = <span class="text-yellow-600">支付中</span>
  } else if (row.dealRecord?.dealMore?.settlement.curStatus === 1) {
    list = <span class="text-green-600">已支付</span>
  } else {
    list = <span class="text-red-600">支付失败</span>
  }
  return list
}

function getListRefund(row) {
  let list = ''
  if (row.dealRecord?.dealRefund?.returnCode !== 200) {
    list = (
      <span class="text-yellow-600">
        {row.dealRecord?.dealRefund?.refundStatus}
      </span>
    )
  } else {
    list = <span class="text-green-600">已退款</span>
  }
  return list
}

const { wrapper, vCompute } = useHeight({
  defaultHeight: '140px'
})

function handleSelect(select) {
  selection.value = select
}

const details = (row) => {
  router.push({
    name: ROUTE_NAME_ENUM.AFTER_DETAIL_ROUTE,
    query: {
      afterSaleOrderNo: row.afterSaleOrderNo
    }
  })
}
async function submitStore() {
  const res = await AdminAPI.checkWarehouse({
    afterSaleOrderNo: clickRow.value.afterSaleOrderNo
  })
  if (res.code === 200) {
    ElMessage.success('已确认')
    repoCheckFlag.value = false
    getAfterList()
  }
}

watch(
  () => route.query,
  () => {
    if (route.query?.order) {
      queryForm.afterSaleStatus = 'GC-SD-WAITING'
      getAfterList()
    } else {
      queryForm.afterSaleStatus = ''
      getAfterList()
    }
  }
)
const isFirst = ref(1)
const isFetching = ref(false)

async function getAfterList(pagination) {
  if (isFetching.value) return
  isFetching.value = true

  queryForm.page = pagination?.page || queryForm.page
  if (route.query?.order && isFirst.value) {
    queryForm.afterSaleStatus = 'GC-SD-WAITING'
    isFirst.value = 0
  } else if (isFirst.value) {
    queryForm.afterSaleStatus = ''
    isFirst.value = 0
  }

  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
    startTime: dateRange.value?.length ? dateRange.value[0] : '',
    endTime: dateRange.value?.length ? dateRange.value[1] : '',
    userName: queryForm.userName.trim(),
    afterSaleOrderNo: queryForm.afterSaleOrderNo.trim(),
    systemOrderNo: queryForm.systemOrderNo.trim()
  }

  const res = await AdminAPI.getSaleOrderList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  isFetching.value = false
  return res
}

/** 导出按钮操作 */
async function handleExport() {
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
    userName: queryForm.userName.trim(),
    afterSaleOrderNo: queryForm.afterSaleOrderNo.trim()
  }
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0]
    body.endTime = dateRange.value[1]
  }
  body.saleOrderNoList = selection.value.map((val) => val.afterSaleOrderNo)
  Exrel.name('admin/order/getSaleOrderExport', body)
}

useReload('systemOrderNo', () => {
  queryForm.systemOrderNo = route.query?.systemOrderNo
    ? route.query?.systemOrderNo
    : ''
  ;((queryForm.afterSaleStatus = ''),
    (queryForm.userName = ''),
    (queryForm.afterSaleOrderNo = ''),
    (dateRange.value = []))
  getAfterList()
})

async function init() {
  const res = await AppAPI.getMarketConfig({ num: 5 })
  configs.value = res

  // if (route.query?.order) {
  //   queryForm.afterSaleStatus = 'GC-SD-WAITING'
  //   getAfterList()
  // }
}
init()
getAfterList()
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}

.tree-wrapper {
  margin-top: 12px;
  max-height: 570px;
  /* height: 70%; */
  overflow: auto;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}

.node-icon-wrapper > * {
  margin-left: 4px;
}

.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}

.attribute-wrapper .el-tree-node__label {
  width: 100%;
}

.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>

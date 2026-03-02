<template>
  <div>
    <div v-compute>
      <el-form size="small" label-position="top">
        <div class="flex flex-wrap">
          <!-- <form-items class="mr-2" @keydown.enter="handleQuery()" /> -->
          <form-item
            class="mr-1"
            prop="storeList"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="openBuyerNick"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="orderComplete"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="auditName"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="thirdOrderNo"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="thirdLineProdSpuCode"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="isHaveCostAmount"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="prodMark"
            @keydown.enter="handleQuery()"
          />
          <form-item
            class="mr-1"
            prop="createTime"
            @keydown.enter="handleQuery()"
          />
          <div class="mt-7">
            <el-button
              type="primary"
              class=""
              :loading="loading"
              @click="handleQuery"
            >
              查询
            </el-button>
            <SaveComponent class="ml-1" />
          </div>
        </div>
      </el-form>
    </div>
    <div>
      <div v-compute>
        <div class="flex justify-end my-2">
          <el-button @click="tabsHandle">同步标志</el-button>
          <el-button
            @click="exportHandle"
            plain
            :loading="exportloading"
            v-hasPermi="['erp:labelD3Order:export']"
            >导出</el-button
          >
          <el-button @click="dadan">轻定制打单</el-button>
          <el-button
            @click="queryQuotationFun"
            v-hasPermi="['erp:labelD3Order:searchquote']"
            >查价</el-button
          >
          <el-button @click="setExpansion(true)">展开</el-button>
          <el-button @click="setExpansion(false)">折叠</el-button>
          <el-button
            type="primary"
            :loading="quoteLoading"
            :disabled="!selection.length"
            plain
            @click="quotateSelect"
            v-hasPermi="['erp:labelD3Order:quote']"
            >报价
          </el-button>
          <el-button
            type="primary"
            :loading="calcCostLoading"
            :disabled="!selection.length"
            plain
            @click="calcCost"
            v-hasPermi="['erp:labelD3Order:quote']"
            >计算成本
          </el-button>
          <el-button
            type="primary"
            :loading="syncLoading"
            plain
            @click="syncAll"
            v-hasPermi="['erp:labelD3Order:sync']"
          >
            同步
          </el-button>
          <el-button
            type="danger"
            :loading="deleteLoading"
            :disabled="!selection.length"
            plain
            @click="deleteList"
            v-hasPermi="['erp:labelD3Order:delete']"
          >
            批量删除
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
          :cell-style="columnStyle"
          height="100%"
          @selection-change="handleSelect"
          border
        >
          <cols />
          <el-table-column label="操作" fixed="right" :width="100">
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
          </el-table-column>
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
      <update-cost
        :open="updateCostDialog"
        :order-prod="orderProd"
        @success="
          () => {
            updateCostDialog = false
            handleQuery()
          }
        "
        @close="
          () => {
            updateCostDialog = false
          }
        "
      />
      <typeset
        v-if="typesetDialog"
        :open="!!typesetDialog"
        :order-prod="orderProd"
        @close="
          () => {
            typesetDialog = false
          }
        "
        @success="
          () => {
            typesetDialog = false
            handleQuery()
          }
        "
      />
    </div>
  </div>
</template>

<script setup lang="jsx">
import { h, render, withModifiers, resolveDirective } from 'vue'
import { OrderAPI, RequestAPI } from '@api/index'
import { timeFormat, amountFormat } from '@/utils/qiyin/table'
import {
  useCol,
  useFormItem,
  useHeight,
  useCreateInstance,
  usePermission
} from '@qiyin/hooks'
import { getCurrentInstance } from 'vue'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import {
  ElMessage,
  ElButton,
  ElMessageBox,
  ElLink,
  ElTable,
  dayjs,
  ElDatePicker,
  ElPopover,
  ElIcon
} from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { FLAG_TYPES, DIANSAN_STATUS } from '@/utils/d3/enum'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { amountFormatter, YYYYMMDD } from '@qiyin/utils'
import { checkPermi } from '@/utils/permission'
import updateCost from './updateCost'
import typeset from './typeset'
import QueryQuotation from './queryQuotation'
import QyDialog from '@qiyin/components/qyDialog'
import downloadPlugin from '@/plugins/download'
import clsx from 'clsx'
import html2canvas from 'html2canvas'
import printJs from 'print-js'
import { sum } from 'lodash-es'
import useUserStore from '@/store/modules/user'
import { Edit } from '@element-plus/icons-vue'

const ComponentName = 'LabelD3Order'

defineOptions({
  name: ComponentName
})

const userStore = useUserStore()
const colors = ref(['', 'text-red-400', 'text-green-400'])
// const showCustomCostAmount = ref(checkPermi(['erp:labelD3Order:customCostAmount']))

const { hasRole } = usePermission()

const createInstance = useCreateInstance(getCurrentInstance())
const queryQuotation = ref(false)
const syncLoading = ref(false)
const exportloading = ref(false)
const deleteLoading = ref(false)
const storeList = ref([])
const tableRef = ref(null)
const spus = ref([])
const orderProd = ref()
const selection = ref([])
const updateCostDialog = ref(false)
const typesetDialog = ref(false)
const systemOrderLineId = ref()
const quoteLoading = ref(false)
const changeObj = reactive({})
const calcCostLoading = ref(false)
const queryModel = reactive([
  {
    label: '三方订单id',
    key: 'thirdOrderNo',
    type: 'string'
  },
  {
    label: '审核人',
    key: 'auditName',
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
    label: '匹配点三分类',
    key: 'thirdLineProdSpuCode',
    type: 'select',
    props: {
      clearable: true,
      remote: true,
      filterable: true
    },
    options: computed(() =>
      spus.value.map((i) => ({
        label: i.title,
        value: i.outerId
      }))
    )
  },
  {
    label: '预估成本',
    key: 'isHaveCostAmount',
    type: 'select',
    props: {
      clearable: true
    },
    value: hasRole('admin') || hasRole('manageAll') ? null : 0,
    // options: computed(() =>
    //   spus.value.map((i) => ({
    //     label: i.title,
    //     value: i.outerId
    //   }))
    // )
    options:
      hasRole('admin') || hasRole('manageAll')
        ? [
            {
              label: '包含报价0',
              value: 2
            },
            {
              label: '全部报价',
              value: 1
            },
            {
              label: '存在未报价',
              value: 0
            },
            {
              label: '报价被修改',
              value: 3
            }
          ]
        : [
            ,
            {
              label: '存在未报价',
              value: 0
            },
            {
              label: '报价被修改',
              value: 3
            }
          ]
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

const { modelForm, formItems, formItem, SaveComponent } = useFormItem(
  queryModel,
  {
    syncQuery: true,
    id: ComponentName
  }
)
const { run, loading } = useRequest(OrderAPI.getOrderList)

const router = useRouter()
const route = useRoute()
const { wrapper, vCompute } = useHeight()
const show = ref()

const colModels = [
  { type: 'setup', fixed: 'left' },
  { type: 'selection', fixed: 'left' },
  {
    type: 'expand',
    fixed: 'left',
    render(h, { row }) {
      return (
        <div class="pl-2">
          <table class="table-auto w-[85vw] border-collapse border-slate-300 bg-slate-500 text-sm">
            <thead class="bg-slate-50 border border-solid border-slate-200">
              <tr>
                {goodColsList.map((col) => {
                  return (
                    <th
                      class={`${
                        col.width ? `w-[${col.width}px]` : ''
                      } border-slate-300 border bg-slate-100 border-solid font-semibold p-4 text-slate-900 text-left`}
                    >
                      {col.label}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {row.orderProds.map((i) => {
                return (
                  <tr>
                    {goodColsList.map((item) => {
                      return (
                        <td class="border border-solid border-slate-300 p-4 text-slate-500">
                          {item.render ? (
                            item.render(h, { row: i })
                          ) : (
                            <span>{i[item.prop]}</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )
    }
  },
  { label: 'id', prop: 'systemOrderId', fixed: 'left' },
  {
    label: '三方id',
    prop: 'thirdOrderNo',
    render(h, { row }) {
      return (
        <div
          class="text-blue-600 underline cursor-pointer"
          onClick={() => getDetail(row.systemOrderId)}
        >
          {row.thirdOrderNo}
        </div>
      )
    }
  },
  { prop: 'classify', label: '货品分类' },
  { prop: 'markAndFlag', width: 120, label: '标志' },
  { prop: 'thirdPlatform', label: '平台' },
  {
    prop: 'storeName',
    width: 150,
    label: '店铺名称',
    render(h, { row }) {
      return (
        <RouterLink
          class="text-primary underline"
          to={{ name: 'ShopDetail', query: { id: row.systemShopId } }}
        >
          {row.storeName}
        </RouterLink>
      )
    }
  },
  { prop: 'thirdUserNick', width: 120, label: '业务员旺旺名' },
  { prop: 'logisticsName', label: '物流', width: 150 },
  { prop: 'logisticsOrderNo', label: '物流单号', width: 200 },
  {
    prop: 'totalPay',
    align: 'center',
    width: 130,
    formatter: (a, b, value) => amountFormatter(value / 100),
    label: '付款金额'
  },
  // { prop: 'orderFormula', width: 180, label: '利润公式' },
  { prop: 'refFullArea', width: 180, label: '平台省市区/县' },
  { prop: 'receiverAddress', width: 180, label: '详细地址' },
  { prop: 'receiverName', width: 100, label: '收件人姓名' },
  { prop: 'receiverMobile', width: 100, label: '手机' },
  { prop: 'openBuyerNick', width: 100, label: '客户网名' },
  { prop: 'payType', label: '支付方式' },
  { prop: 'serialNo', width: 250, label: '支付单号' },
  {
    prop: 'postFee',
    formatter: (a, b, value) => amountFormatter(value / 100),
    label: '邮费'
  },
  {
    prop: 'totalSellPrice',
    formatter: (a, b, value) => amountFormatter(value / 100),
    label: '售价合计'
  },
  {
    prop: 'totalFee',
    formatter: (a, b, value) => amountFormatter(value / 100),
    width: 130,
    label: '订单应收金额'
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
  {
    prop: 'refundAmount',
    width: 130,
    formatter: (a, b, value) => amountFormatter(value / 100),
    label: '退款金额'
  },
  { prop: 'remark', label: '本地备注' },
  {
    prop: 'orderComplete',
    width: 130,
    label: '订单完成状态',
    render(h, { row }) {
      return h('span', row.orderComplete ? '已完成' : '未完成')
    }
  },

  {
    prop: 'thirdLineProdPayed',
    width: 90,
    fixed: 'right',
    label: '实际支付',
    render(h, { row }) {
      return (
        <span class="font-bold">
          {amountFormatter(
            sum(row.orderProds.map((val) => val.thirdLineProdPayed)) / 100
          )}
        </span>
      )
    }
  },
  {
    prop: 'customPayedAmount',
    width: 90,
    fixed: 'right',
    label: '预估支付',
    render(h, { row }) {
      return (
        <span
          class={clsx(['font-bold', colors.value[row.customPayedAmountColor]])}
        >
          {amountFormatter(
            sum(row.orderProds.map((val) => val.customPayedAmount)) / 100
          )}
        </span>
      )
    }
  },
  {
    prop: 'customCostAmount',
    width: 90,
    fixed: 'right',
    label: '预估成本',
    render(h, { row }) {
      return (
        <span
          class={clsx(['font-bold', colors.value[row.customCostAmountColor]])}
        >
          {amountFormatter(
            sum(row.orderProds.map((val) => val.customCostAmount)) / 100
          )}
        </span>
      )
    }
  },
  {
    prop: 'orderProfit',
    width: 165,
    fixed: 'right',
    label: '订单利润(点击查看详情)',
    visible: hasRole('admin'),
    render(h, { row }) {
      return (
        <el-popover
          ref="popoverRef"
          popper-style="--el-popover-padding: 0px"
          trigger="click"
          width="600"
          placement="right"
        >
          {{
            reference() {
              return (
                <span
                  class="font-bold cursor-pointer text-red-400"
                  onClick={() => {
                    looking(row.systemOrderId)
                  }}
                >
                  {amountFormatter(
                    (sum(row.orderProds.map((val) => val.thirdLineProdPayed)) -
                      sum(row.orderProds.map((val) => val.customCostAmount))) /
                        100
                  )}
                </span>
              )
            },
            default() {
              return <div class=" min-h-[40px] p-4">{show.value}</div>
            }
          }}
        </el-popover>
      )
    }
  }
]
const { cols } = useCol(colModels, {
  showOverflowTooltip: true,
  id: 'LabelDiansanListTable'
})

async function looking(id) {
  const [err, res] = await to(OrderAPI.getOrderFormula({ id }))
  show.value = res.data
}

const { cols: dadanCols } = useCol(
  colModels.filter((i) => !['orderProfit'].includes(i.prop)),
  {
    showOverflowTooltip: true,
    id: 'LabelDiansanDadanTable'
  }
)

function handleSelect(select) {
  selection.value = select
}

function tabsHandle() {
  const date = ref([
    dayjs().add(-1, 'M').startOf('M').toDate(),
    dayjs().add(-1, 'M').endOf('M').toDate()
  ])
  const loadingT = ref(false)
  let title = '同步标志'
  const { destroy } = createInstance(
    <QyDialog
      width={'600px'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: loadingT.value
      }))}
      show-fullscreen={false}
      title={title}
      onCancel={() => destroy()}
      onConfirm={async () => {
        const [err, res] = await to(
          OrderAPI.syncOrderMarkAndStatus({
            createStartTime: date.value[0],
            createEndTime: date.value[1]
          })
        )
        if (!err) {
          ElMessage.success('同步标志成功')
        }
        loadingT.value = false
      }}
    >
      <div class="w-full flex justify-center">
        <ElDatePicker v-model={date.value} type="daterange"></ElDatePicker>
      </div>
    </QyDialog>
  )
}

function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的订单吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    await deleteOrders(selection.value)
    loading.value = false
  })
}
function exportHandle(params) {
  if (!modelForm.createTime) {
    ElMessage.error('请选择创建时间！！！')
    return
  }
  exportloading.value = true
  const fromData = {
    ...query,
    ...modelForm,
    createStartTime: modelForm.createTime?.length
      ? YYYYMMDD(modelForm.createTime[0])
      : '',
    createEndTime: modelForm.createTime?.length
      ? YYYYMMDD(modelForm.createTime[1])
      : '',
    createTime: ''
  }
  console.log({ fromData })
  downloadPlugin.nameSave(
    '/order/costExport',
    {
      data: fromData
    },
    `不干胶成本.xlsx`,
    'POST',
    () => {
      exportloading.value = false
    },
    () => {
      exportloading.value = false
    }
  )
}
const goodColsList = [
  {
    label: '货品id',
    prop: 'systemOrderLineId',
    width: 80
  },
  {
    label: '商品图片',
    prop: 'thirdLineProdImg',
    type: 'image',
    width: 100,
    render(h, { row }) {
      return <ElImage class="w-[80px]" src={row.thirdLineProdImg} />
    }
  },
  {
    label: '商品编码',
    prop: 'thirdLineProdCode'
  },
  {
    label: '商品名称',
    width: 120,
    prop: 'thirdLineProdName'
  },
  {
    label: '商品属性',
    prop: 'thirdLineProdProp',
    width: 300,
    render(h, { row }) {
      if (!row?.thirdLineProdProp) {
        return <div>无</div>
      }
      const prop = JSON.parse(row.thirdLineProdProp)
      let newProp = []
      if (prop.cusProps) {
        newProp = Object.entries(prop.cusProps)
        // 将包含报价单号的数组项移到数组最后
        if (newProp.length > 0) {
          const quotationIndex = newProp.findIndex(([key]) =>
            key.includes('报价单号')
          )
          if (quotationIndex !== -1) {
            const quotationItem = newProp.splice(quotationIndex, 1)[0]
            newProp.push(quotationItem)
          }
        }
      }
      return (
        <div class="grid grid-cols-2">
          {prop.cusProps
            ? newProp.map(([propName, propValue]) => {
                return (
                  <div class="flex">
                    <div class="font-bold mr-2 whitespace-nowrap">
                      {propName}:
                    </div>
                    <div class="text-red-500">
                      {Array.isArray(propValue)
                        ? propValue.join(',')
                        : propValue}
                    </div>
                  </div>
                )
              })
            : null}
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
    prop: 'thirdLineProdNum',
    width: 90
  },
  {
    label: '实际支付',
    prop: 'thirdLineProdPayed',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 100,
    render(h, { row }) {
      return <span>{amountFormatter(row.thirdLineProdPayed / 100)}</span>
    }
  },
  {
    label: '实际成本',
    prop: 'actualCostAmount',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 120,
    render(h, { row }) {
      // console.log(213)
      return (
        <span>
          {changeObj[row.systemOrderLineId + 'actualCostAmount'] ? (
            <span class="flex items-center">
              <el-input
                type="text"
                autofocus
                ref={(el) => (changeObj[row.systemOrderLineId + 'ref2'] = el)}
                modelValue={
                  changeObj[row.systemOrderLineId + 'moneyactualCostAmount']
                }
                onInput={(e) => {
                  changeObj[row.systemOrderLineId + 'moneyactualCostAmount'] = e
                  changeObj['edit'] = true
                }}
                onBlur={async () => {
                  if (
                    changeObj[row.systemOrderLineId + 'moneyactualCostAmount'] *
                      100 ==
                      row.actualCostAmount ||
                    !changeObj['edit']
                  ) {
                    changeObj[row.systemOrderLineId + 'actualCostAmount'] =
                      false
                  } else {
                    let [err, res] = await to(
                      OrderAPI.updateCostAmount({
                        systemOrderLineId: row.systemOrderLineId,
                        actualCostAmount:
                          changeObj[
                            row.systemOrderLineId + 'moneyactualCostAmount'
                          ] * 100,
                        prodMark: dealProdMark(row.prodMark, 0)
                      })
                    )
                    if (!err) {
                      changeObj[row.systemOrderLineId + 'actualCostAmount'] =
                        false
                      handleQuery()
                      {
                        /* ElMessage.success(`修改成功`) */
                      }
                    }
                  }
                }}
              />
            </span>
          ) : (
            <span>
              <span
                class={clsx(['font-bold', getNumber(row.prodMark, 0).color])}
              >
                {amountFormatter(row.actualCostAmount / 100)}
              </span>
              {checkPermi(['erp:labelD3Order:actualCostAmount']) && (
                <ElIcon
                  onClick={() => {
                    changeObj[row.systemOrderLineId + 'actualCostAmount'] = true
                    nextTick(() => {
                      changeObj[row.systemOrderLineId + 'ref2'].focus()
                      changeObj['edit'] = false
                    })
                  }}
                  class="ml-1 cursor-pointer mt-1"
                >
                  <Edit />
                </ElIcon>
              )}
            </span>
          )}
        </span>
      )
    }
  },
  {
    label: '预估支付',
    prop: 'customPayedAmount',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 120,
    render(h, { row }) {
      return (
        <span>
          {changeObj[row.systemOrderLineId + 'PayedAmount'] ? (
            <span class="flex items-center">
              <el-input
                type="text"
                autofocus
                ref={(el) => (changeObj[row.systemOrderLineId + 'ref1'] = el)}
                modelValue={
                  changeObj[row.systemOrderLineId + 'moneyPayedAmount']
                }
                onInput={(e) => {
                  changeObj[row.systemOrderLineId + 'moneyPayedAmount'] = e
                  changeObj['edit'] = true
                }}
                onBlur={async () => {
                  if (
                    changeObj[row.systemOrderLineId + 'moneyPayedAmount'] *
                      100 ==
                      row.customPayedAmount ||
                    !changeObj['edit']
                  ) {
                    changeObj[row.systemOrderLineId + 'PayedAmount'] = false
                  } else {
                    let [err, res] = await to(
                      OrderAPI.updatePayedAmount({
                        systemOrderLineId: row.systemOrderLineId,
                        customPayedAmount:
                          changeObj[
                            row.systemOrderLineId + 'moneyPayedAmount'
                          ] * 100,
                        prodMark: dealProdMark(row.prodMark, 1)
                      })
                    )
                    if (!err) {
                      changeObj[row.systemOrderLineId + 'PayedAmount'] = false
                      handleQuery()
                      {
                        /* ElMessage.success(`修改成功`) */
                      }
                    }
                  }
                }}
              />
            </span>
          ) : (
            <span>
              <span
                class={clsx(['font-bold', getNumber(row.prodMark, 1).color])}
              >
                {amountFormatter(row.customPayedAmount / 100)}
              </span>
              {checkPermi(['erp:labelD3Order:customPayedAmount']) && (
                <el-icon
                  onClick={() => {
                    changeObj[row.systemOrderLineId + 'PayedAmount'] = true
                    nextTick(() => {
                      changeObj[row.systemOrderLineId + 'ref1'].focus()
                    })
                  }}
                  class="ml-1 cursor-pointer mt-1"
                >
                  <Edit />
                </el-icon>
              )}
            </span>
          )}
        </span>
      )
    }
  },

  {
    label: '预估成本',
    prop: 'customCostAmount',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 120,
    render(h, { row }) {
      return (
        <span>
          {changeObj[row.systemOrderLineId + 'CostAmount'] ? (
            <span class="flex items-center">
              <el-input
                type="text"
                autofocus
                ref={(el) => (changeObj[row.systemOrderLineId + 'ref'] = el)}
                modelValue={
                  changeObj[row.systemOrderLineId + 'moneyCostAmount']
                }
                onInput={(e) => {
                  changeObj[row.systemOrderLineId + 'moneyCostAmount'] = e
                  changeObj['edit'] = true
                }}
                onBlur={async () => {
                  if (
                    changeObj[row.systemOrderLineId + 'moneyCostAmount'] *
                      100 ==
                      row.customCostAmount ||
                    !changeObj['edit']
                  ) {
                    changeObj[row.systemOrderLineId + 'CostAmount'] = false
                  } else {
                    let [err, res] = await to(
                      OrderAPI.updateCustomAmount({
                        systemOrderLineId: row.systemOrderLineId,
                        customCostAmount:
                          changeObj[row.systemOrderLineId + 'moneyCostAmount'] *
                          100,
                        prodMark: dealProdMark(row.prodMark, 3)
                      })
                    )
                    if (!err) {
                      changeObj[row.systemOrderLineId + 'CostAmount'] = false
                      handleQuery()
                      {
                        /* ElMessage.success(`修改成功`) */
                      }
                    }
                  }
                }}
              />
            </span>
          ) : (
            <span>
              <span
                class={clsx(['font-bold', getNumber(row.prodMark, 3).color])}
              >
                {amountFormatter(row.customCostAmount / 100)}
              </span>
              <span>
                {checkPermi(['erp:labelD3Order:customCostAmount']) && (
                  <el-icon
                    onClick={withModifiers(() => {
                      changeObj[row.systemOrderLineId + 'CostAmount'] = true
                      nextTick(() => {
                        changeObj[row.systemOrderLineId + 'ref']?.focus()
                        changeObj.edit = false
                      })
                    }, ['prevent'])}
                    class="ml-1 cursor-pointer mt-1 hover:text-primary transition-colors"
                  >
                    <Edit />
                  </el-icon>
                )}
              </span>
            </span>
          )}
        </span>
      )
    }
  },

  {
    label: '验证成本',
    prop: 'customProdQuote',
    formatter: (r, c, v) => amountFormatter(v / 100),
    width: 120,
    render(h, { row }) {
      return (
        <span>
          {changeObj[row.systemOrderLineId + 'CustomProdQuote'] ? (
            <span class="flex items-center">
              <el-input
                type="text"
                autofocus
                ref={(el) =>
                  (changeObj[row.systemOrderLineId + 'refProdQuote'] = el)
                }
                modelValue={
                  changeObj[row.systemOrderLineId + 'moneyCustomProdQuote']
                }
                onInput={(e) => {
                  changeObj[row.systemOrderLineId + 'moneyCustomProdQuote'] = e
                  changeObj['edit'] = true
                }}
                onBlur={async () => {
                  if (
                    changeObj[row.systemOrderLineId + 'moneyCustomProdQuote'] *
                      100 ==
                      row.customCostAmount ||
                    !changeObj['edit']
                  ) {
                    changeObj[row.systemOrderLineId + 'CustomProdQuote'] = false
                  } else {
                    let [err, res] = await to(
                      OrderAPI.updateProdQuote({
                        systemOrderLineId: row.systemOrderLineId,
                        customProdQuote:
                          changeObj[
                            row.systemOrderLineId + 'moneyCustomProdQuote'
                          ] * 100,
                        prodMark: dealProdMark(row.prodMark, 2)
                      })
                    )
                    if (!err) {
                      changeObj[row.systemOrderLineId + 'CustomProdQuote'] =
                        false
                      handleQuery()
                      {
                        /* ElMessage.success(`修改成功`) */
                      }
                    }
                  }
                }}
              />
            </span>
          ) : (
            <span>
              <span
                class={clsx(['font-bold', getNumber(row.prodMark, 2).color])}
              >
                {amountFormatter(row.customProdQuote / 100)}
              </span>
              <span>
                {checkPermi(['erp:labelD3Order:customProdQuote']) && (
                  <el-icon
                    onClick={withModifiers(() => {
                      changeObj[row.systemOrderLineId + 'CustomProdQuote'] =
                        true
                      nextTick(() => {
                        changeObj[
                          row.systemOrderLineId + 'refProdQuote'
                        ]?.focus()
                        changeObj.edit = false
                      })
                    }, ['prevent'])}
                    class="ml-1 cursor-pointer mt-1 hover:text-primary transition-colors"
                  >
                    <Edit />
                  </el-icon>
                )}
              </span>
            </span>
          )}
        </span>
      )
    }
  },
  {
    label: '错误原因',
    width: 120,
    render(h, { row }) {
      return !row.customProdQuote && row.prodMatch?.length > 0 ? (
        <el-tooltip content={row.prodMatch.join('。')} placement="top">
          <div class="cursor-pointer gap-1 overflow-hidden text-ellipsis whitespace-nowrap w-[120px]">
            {row.prodMatch[0]}
          </div>
        </el-tooltip>
      ) : null
    }
  },
  {
    label: '操作',
    type: 'menu',
    fixed: 'right',
    width: 140,
    render(h, { row }) {
      return (
        <el-dropdown trigger="click">
          {{
            default: () => (
              <div class="flex items-center text-gray-800 hover:text-sky-600 cursor-pointer transition-all">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1.6em"
                  height="1.6em"
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="currentColor"
                    d="M8 17q.425 0 .713-.288T9 16q0-.425-.288-.712T8 15q-.425 0-.712.288T7 16q0 .425.288.713T8 17m0-4q.425 0 .713-.288T9 12q0-.425-.288-.712T8 11q-.425 0-.712.288T7 12q0 .425.288.713T8 13m0-4q.425 0 .713-.288T9 8q0-.425-.288-.712T8 7q-.425 0-.712.288T7 8q0 .425.288.713T8 9m3 8h6v-2h-6zm0-4h6v-2h-6zm0-4h6V7h-6zM5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h14q.825 0 1.413.588T21 5v14q0 .825-.587 1.413T19 21zm0-2h14V5H5zM5 5v14z"
                  />
                </svg>
              </div>
            ),
            dropdown: () => (
              <el-dropdown-menu>
                <el-dropdown-item
                  onClick={async () => {
                    let [err, res] = await to(
                      OrderAPI.clearMark({
                        systemOrderLineId: row.systemOrderLineId,
                        customCostAmount:
                          changeObj[row.systemOrderLineId + 'moneyCostAmount'] *
                          100
                      })
                    )
                    if (!err) {
                      handleQuery()
                      ElMessage.success(`清除成功`)
                    }
                  }}
                >
                  确认金额
                </el-dropdown-item>
                <el-dropdown-item
                  onClick={() => {
                    orderProd.value = row
                    typesetDialog.value = true
                  }}
                >
                  工厂成本
                </el-dropdown-item>
                <el-dropdown-item
                  onClick={() => {
                    orderProd.value = row
                    updateCostDialog.value = true
                  }}
                >
                  报价成本
                </el-dropdown-item>
              </el-dropdown-menu>
            )
          }}
        </el-dropdown>
      )
    }
  }
]

//  处理 数据 place
function dealProdMark(data = '00', index, placeNumber = 4) {
  let numberString = data?.toString()
  for (let indexNum = numberString.length; indexNum < placeNumber; indexNum++) {
    numberString = '0' + numberString
  }
  let numberArray = numberString.split('')
  numberArray[index] = 1
  return numberArray.join('')
}
function getNumber(data = '00', index, placeNumber = 4) {
  let numberString = data?.toString()
  for (let indexNum = numberString.length; indexNum < placeNumber; indexNum++) {
    numberString = '0' + numberString
  }
  let numberArray = numberString.split('')
  // console.log('213', numberArray)

  return {
    number: +numberArray[index],
    color: colors.value[+numberArray[index]]
  }
}
const { cols: goodCols } = useCol(goodColsList, {
  width: 140
})

const query = reactive({
  ...toRefs(modelForm),
  page: 1,
  pageSize: 20
})
const tableData = ref([])
const total = ref(0)

function queryQuotationFun() {
  const { destroy } = createInstance(
    <QueryQuotation
      open
      title="文件名查找报价"
      onClose={() => destroy()}
      onAdd={() => {
        destroy()
      }}
    />
  )
}

function dadan() {
  const dadanTableData = ref([])
  const tableRef = ref()
  const query = reactive({
    openBuyerNick: '',
    page: 1,
    pageSize: 99
  })
  const loading = ref(false)

  async function handleQuery() {
    // if (
    // !['admin', 'manageAll', 'aftersaler'].some((i) => userStore.roles.includes(i)) && modelForm.shopList.length == 0) {
    //   ElMessage.error('店铺不能为空')
    //   return
    // }
    loading.value = true
    const [err, res] = await to(
      OrderAPI.getOrderList({
        ...query
      })
    )
    dadanTableData.value = res.data.records
    loading.value = false
  }

  const { destroy } = createInstance(
    <QyDialog
      width="80vw"
      title="轻定制打单"
      onConfirm={() => dadanPrint(tableRef.value)}
      confirmProps={{ title: '打 印' }}
    >
      {{
        default() {
          return (
            <div>
              <div class="flex space-x-2">
                <ElInput
                  class="basis-[400px]"
                  placeholder="客户旺旺号"
                  v-model={query.openBuyerNick}
                  onKeydown={(e) => {
                    if (e.key === 'Enter') {
                      handleQuery()
                    }
                  }}
                ></ElInput>
                <ElButton loading={loading.value} onClick={handleQuery}>
                  搜索
                </ElButton>
              </div>
              <div class="mt-2">
                <ElTable
                  defaultExpandAll
                  row-key="systemOrderId"
                  data={dadanTableData.value}
                  ref={(el) => (tableRef.value = el)}
                  cell-style={columnStyle}
                  height="75vh"
                  border
                >
                  <dadanCols />
                </ElTable>
              </div>
            </div>
          )
        }
      }}
    </QyDialog>
  )
}

const { cols: PrintCols } = useCol([
  {
    label: '图片',
    prop: 'prod.thirdLineProdImg',
    render(h, { row }) {
      return (
        <img
          class="max-h-[400px] object-contain"
          src="http://192.168.22.102:31700/order/downloadFile?code=BLLH-ZQSKM-05-04"
        />
      )
    },
    renderHeader(h) {
      return <div class="text-3xl">图片</div>
    }
  },
  {
    label: '货品信息',
    width: 260,
    renderHeader(h) {
      return <div class="text-3xl">货品信息</div>
    },
    render(h, { row }) {
      const prod = JSON.parse(row.prod.thirdLineProdProp)
      return (
        <div class="grid grid-cols-1 text-2xl">
          {prod.cusProps
            ? Object.entries(prod.cusProps)
                .concat([
                  ['名称', row.prod.thirdLineProdName],
                  ['数量', row.prod.thirdLineProdNum]
                ])
                .map(([propName, propValue]) => {
                  return (
                    <div class="flex">
                      <div class="font-bold mr-2 whitespace-nowrap">
                        {propName}:
                      </div>
                      <div class="text-red-500">
                        {Array.isArray(propValue)
                          ? propValue.join(',')
                          : propValue}
                      </div>
                    </div>
                  )
                })
            : null}
        </div>
      )
    }
  },
  {
    label: '订单信息',
    width: 260,
    renderHeader(h) {
      return <div class="text-3xl">订单信息</div>
    },
    render(h, { row }) {
      return (
        <div class="grid grid-cols-1 text-2xl">
          <div class="flex">
            <span class="font-bold mr-2 whitespace-nowrap">订单号:</span>
            <span class="text-red-500">{row.thirdOrderNo}</span>
          </div>
          <div class="flex">
            <span class="font-bold mr-2 whitespace-nowrap">平台:</span>
            <span class="text-red-500">{row.thirdPlatform}</span>
          </div>
          <div class="flex">
            <span class="font-bold mr-2 whitespace-nowrap">店铺:</span>
            <span class="text-red-500">{row.storeName}</span>
          </div>
          <div class="flex">
            <span class="font-bold mr-2 whitespace-nowrap">快递:</span>
            <span class="text-red-500">{row.logisticsName}</span>
          </div>
          <div class="flex">
            <span class="font-bold mr-2 whitespace-nowrap">支付方式:</span>
            <span class="text-red-500">{row.payType}</span>
          </div>
          <div class="flex">
            <span class="font-bold mr-2 whitespace-nowrap">快递信息:</span>
            <span class="text-red-500">
              {row.receiverName}
              {row.receiverMobile}
              {row.refFullArea}
              {row.receiverAddress}
            </span>
          </div>
          <div class="flex">
            <span class="font-bold mr-2 whitespace-nowrap">备注:</span>
            <span class="text-red-500">{row.remark}</span>
          </div>
        </div>
      )
    }
  }
])

function dadanPrint(tableRef) {
  const selections = tableRef.getSelectionRows()
  const data = []
  selections.forEach((i) => {
    i.orderProds.forEach((prod, index) => {
      data.push({
        ...i,
        prod
      })
    })
  })
  const { destroy } = createInstance(
    <div id="dadan-print-content">
      <div class="text-center">
        <h1 class="text-5xl">浙江起印包装</h1>
        <h2 class="text-4xl">轻定制发货清单</h2>
      </div>
      <div class="flex justify-between text-md text-2xl">
        <div>
          <span>客户旺旺号:</span>
          <span>{selections[0].openBuyerNick}</span>
        </div>
        <div>
          <span>打印时间:</span>
          <span>{dayjs().format('YYYY-MM-DD HH:mm:ss')}</span>
        </div>
      </div>
      <div class="mt-2 flex justify-between space-x-1">
        <ElTable data={data.filter((i, index) => index % 2 === 0)} border>
          <PrintCols />
        </ElTable>
        {data.filter((i, index) => index % 2 !== 0).length > 0 && (
          <ElTable data={data.filter((i, index) => index % 2 !== 0)} border>
            <PrintCols />
          </ElTable>
        )}
      </div>
    </div>
  )

  setTimeout(() => {
    const de = document.querySelector('#dadan-print-content')
    html2canvas(de, {
      useCORS: true,
      width: de.offsetWidth,
      height: de.offsetHeight,
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0
    })
      .then((canvas) => {
        let dataURL = canvas.toDataURL('image/png')
        printJs({
          printable: dataURL,
          type: 'image'
        })
      })
      .then(() => {
        destroy()
      })
  }, 500)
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

function quotateSelect() {
  const ids = selection.value
    .map((item) => {
      return item.orderProds.map((j) => j.systemOrderLineId)
    })
    .flat(1)
  quotate(ids)
  handleQuery()
}

async function calcCost() {
  calcCostLoading.value = true
  const ids = selection.value
    .map((item) => {
      return item.orderProds.map((j) => j.systemOrderLineId)
    })
    .flat(1)

  const [err, res] = await to(OrderAPI.recalculateCostAmount(ids))
  if (!err) {
    ElMessage.success(`${res.data}条数据成功计算成本`)
  }
  calcCostLoading.value = false
}

async function quotate(ids) {
  quoteLoading.value = true
  const [err, res] = await to(OrderAPI.quoteMatchByProd(ids))
  if (!err) {
    ElMessage.success(`${res.data}条数据成功报价`)
  }
  quoteLoading.value = false
}

async function handleQuery(pagination) {
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    ) &&
    !modelForm.storeList?.length
  ) {
    ElMessage.error('店铺不能为空')
    return
  }
  query.page = pagination?.page || query.page
  // for (let key in modelForm) {
  //   if (
  //     key !== 'createTime' &&
  //     key !== 'orderComplete' &&
  //     key !== 'isHaveCostAmount' &&
  //     key !== 'storeList'
  //   ) {
  //     modelForm[key] = modelForm[key]?.trim?.() ?? ''
  //   }
  // }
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
    storeList: modelForm.storeList ? modelForm.storeList : []
  })
  let list = res.data.records
  list.map((item) => {
    // prodMark
    if (item.orderProds.length) {
      item.customCostAmountColor = item.orderProds
        .map((item1) => {
          return getNumber(item1.prodMark, 3).number
        })
        .sort((a, b) => b - a)[0]

      item.customPayedAmountColor = item.orderProds
        .map((item1) => {
          return getNumber(item1.prodMark, 1).number
        })
        .sort((a, b) => b - a)[0]
    } else {
      item.customCostAmountColor = 0
      item.customPayedAmountColor = 0
    }
  })
  tableData.value = list
  total.value = res.data.total
}

function setExpansion(status) {
  tableData.value.forEach((row) => {
    tableRef.value.toggleRowExpansion(row, status)
  })
}

function getDetail(id) {
  router.push({
    name: 'LabelD3OrderDetail',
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
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    if (storeList.value?.length > 0) {
      // console.log('213', modelForm.storeList)
      modelForm.storeList = storeList.value.map((i) => i.shopName)
    }
  }
  if (route.query?.created) {
    let start = new Date()
    let end = new Date()
    end.setDate(start.getDate() - 30)
    modelForm.createTime = [end, start]
    delete route.query?.created
  }

  const [spuErr, spuRes] = await to(RequestAPI.getSpus())
  if (!spuErr) {
    spus.value = spuRes.data
  }
  console.log('handleQuery', modelForm)
  await handleQuery()
}

function columnStyle(col) {
  var bg = '#ffffff'
  if ([3, 7, 11, 12, 35].indexOf(col.columnIndex) !== -1) bg = '#f1f6ff'
  return {
    backgroundColor: bg
  }
}

init()
</script>
<style lang="scss"></style>

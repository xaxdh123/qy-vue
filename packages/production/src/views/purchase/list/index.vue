<template>
  <div>
    <div v-compute>
      <el-form size="small">
        <div class="flex flex-wrap">
          <!-- <form-items class="mr-2" @keydown.enter="handleFilter()" /> -->
          <form-items class="mr-2" @keydown.enter="handleFilter()" />
          <el-button type="primary" @click="handleFilter" class="mr-2"
            >查询
          </el-button>
          <el-button @click="resetQuery" class="mr-6">重置</el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <el-button
        plain
        @click="handleCreate"
        v-hasPermi="['production:orders:append']"
        >新建采购单</el-button
      >
      <el-button
        plain
        @click="exportExcel"
        v-hasPermi="['production:orders:append']"
        >导出</el-button
      >
    </div>
    <wrapper>
      <el-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="subPurchaseId"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        height="100%"
        border
        :span-method="spanMethod"
      >
        <cols />
      </el-table>
    </wrapper>
    <!-- <div>
      <tablePrint ref="tableref" :printData="printData" style="display: none" />
    </div> -->
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />
  </div>
</template>
<script setup lang="jsx" name="PurchaseOrderList">
import { useCol, useCreateInstance, useFormItem, useHeight } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import {
  amountFormat,
  amountFormatter,
  isEmpty,
  timeFormat
} from '@qiyin/utils'
import { ElForm, ElButton, ElTable, ElMessage } from 'element-plus'
import { ArrangeAPI, OutgoAPI, RequestAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { ref, reactive, getCurrentInstance, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import QyDialog from '@qiyin/components/qyDialog'
import CompeletePurchase from '../compelete'
import to from 'await-to-js'
import tablePrint from './tablePrintLand.vue'
import { divide } from 'lodash-es'
import { getType } from '@/api/system/dict/type'
import { YYYYMMDD } from '@qiyin/utils'
import downloadPlugin from '@/plugins/download'
const router = useRouter()
const route = useRoute()

const records = ref([])
const orders = ref([])
const total = ref(0)
const tableRef = ref(null)
const printRef = ref(null)
const applyFilter = ref(false)
const outgoMerchant = ref([])

const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(ArrangeAPI.getPurchasePage)
const createInstance = useCreateInstance()

const tableref = ref(null)
const { formItems, modelForm, reset, formItem, getFormProps } = useFormItem(
  computed(() => {
    return [
      {
        type: 'string',
        label: '采购单号:',
        key: 'producePurchaseNo'
      },
      {
        type: 'string',
        label: '大单号:',
        value: route.query.orders,
        key: 'flowNo'
      },
      {
        type: 'string',
        label: '大版号:',
        key: 'typesettingNo'
      },
      {
        type: 'select',
        label: '状态:',
        key: 'curStatus',
        props: {
          multiple: true,
          collapseTags: true,
          clearable: true
        },
        options: ['未采购', '部分采购', '全部采购'].map((i, index) => ({
          label: i,
          value: index + ''
        }))
      },
      {
        type: 'select',
        label: '供应商:',
        key: 'purchaseMerchantCode',
        props: {
          clearable: true
        },
        options: outgoMerchant.value.map((i) => ({
          label: i.outgoMerchantName,
          value: i.outgoMerchantCode
        }))
      },
      {
        label: '创建人:',
        key: 'createUserName',
        props: {
          clearable: true
        }
      },
      {
        type: 'date',
        label: '创建时间:',
        key: 'lastestPlanTime',
        props: {
          type: 'datetimerange'
        }
      },
      {
        type: 'string',
        label: '备注:',
        key: 'remark'
      }
    ]
  }),
  { syncQuery: true }
)

async function getoutgoMerchant() {
  const [err, res] = await to(
    OutgoAPI.getMerchantMainList({
      merchantType: 1
    })
  )
  if (!err) {
    outgoMerchant.value = res.data
  }
}

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      label: '采购单号',
      prop: 'producePurchaseNo',
      width: 180,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'PurchaseOrderDetail',
                query: { producePurchaseNo: row.producePurchaseNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.producePurchaseNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '大版号',
      prop: 'flowNo',
      width: 160,
      render(h, { row }) {
        return (
          <RouterLink
            class="text-blue-600 underline cursor-pointer"
            to={{
              name: 'TypesettingDetail',
              query: { typesetNo: row.flowNo }
            }}
          >
            {row.flowNo}
          </RouterLink>
        )
      }
    },
    {
      label: '采购商',
      width: 100,
      prop: 'purchaseMerchantName'
    },
    {
      label: '采购人',
      prop: 'purchaseUserName',
      type: 'profile',
      width: 100,
      profiles({ row }) {
        return [{ label: row.purchaseUserName, value: row.purchaseUser }]
      }
    },
    {
      label: '采购金额',
      prop: 'totalPlanAmount',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '采购状态',
      prop: 'curStatus',
      width: 100,
      render(h, { row }) {
        const m = {
          0: '未完成',
          1: '部分完成',
          2: '已完成'
        }
        return <span>{m[row.curStatus]}</span>
      }
    },

    {
      label: '材料名',
      prop: 'sourceName'
    },
    {
      label: '规格',
      prop: 'sourceSpec'
    },
    {
      label: '补料数量',
      prop: 'sourceInputNum'
    },
    {
      label: '预估费用',
      prop: 'planAmount',
      formatter(r, c, v) {
        return amountFormat(r, c, parseInt(v) / 100)
      }
    },

    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat
    },
    {
      label: '预估到货时间',
      prop: 'planTime',
      formatter: timeFormat
    },
    {
      label: '采购备注',
      width: 100,
      prop: 'remark'
    },
    {
      label: '操作',
      type: 'menu',
      fixed: 'right',
      menus: [
        {
          label: '预览/打印',
          async function({ row }, { setLoading }) {
            setLoading(true)
            await print(row.producePurchaseNo)
            const { destroy } = createInstance(
              <QyDialog
                title="打印"
                width="80vw"
                modelValue={true}
                fullscreen
                show-fullscreen
                confirmProps={{
                  title: '打 印'
                }}
                onConfirm={() => {
                  printRef.value.print()
                }}
              >
                {{
                  default: () => {
                    return (
                      <div class="border border-solid border-gray-50">
                        <tablePrint
                          ref={(el) => (printRef.value = el)}
                          printData={printData}
                        />
                      </div>
                    )
                  },
                  footer({ layoutsNode }) {
                    return h('div', [...layoutsNode])
                  }
                }}
              </QyDialog>
            )
            setLoading(false)
            // print(row.producePurchaseNo)
          }
        },
        {
          label: '完成采购单',
          function({ row }) {
            const compeleteRef = ref()
            const compeleteOrderLoading = ref(false)
            const purchaseDetail = ref({})
            const { destroy } = createInstance(
              <QyDialog
                title="完成采购单"
                confirmProps={computed(() => {
                  return {
                    loading: compeleteOrderLoading.value,
                    disabled: purchaseDetail.value.curStatus === 2
                  }
                })}
                show-fullscreen
                width={1200}
                onConfirm={async () => {
                  compeleteOrderLoading.value = true
                  const [err, res] = await to(compeleteRef.value.submit(row))
                  if (!err) {
                    ElMessage.success('操作成功')
                    destroy()
                  } else {
                    ElMessage.error(err)
                  }
                  compeleteOrderLoading.value = false
                }}
                onCancel={() => destroy()}
              >
                <CompeletePurchase
                  ref={(el) => (compeleteRef.value = el)}
                  onLoad={(data) => {
                    purchaseDetail.value = data
                  }}
                  purchaseNo={row.producePurchaseNo}
                />
              </QyDialog>
            )
          }
        },
        {
          label: '采购单编辑',
          function({ row }) {
            router.push({
              name: 'PurchaseOrderEdit',
              query: { producePurchaseNo: row.producePurchaseNo }
            })
          }
        },
        {
          label: '作废采购单',
          async function({ row }, { setLoading }) {
            setLoading(true)
            const [err, res] = await to(
              ArrangeAPI.deleteProducePurchase({
                producePurchaseNo: row.producePurchaseNo
              })
            )
            if (!err) {
              handleQuery()
            }
            setLoading(false)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const query = reactive({
  page: 1,
  pageSize: 20
})

const printData = reactive({
  data: {
    productMain: {
      productRealNum: '',
      markName: '',
      flowProductRemark: ''
    }
  },
  url: '',
  mainData: {
    data: [
      {
        flowProductName: ''
      }
    ]
  }
})

async function print(producePurchaseNo) {
  const [err, res] = await to(
    ArrangeAPI.getPurchaseDetails({
      producePurchaseNo: producePurchaseNo
    })
  )

  const [err2, res2] = await to(
    ArrangeAPI.getQrCodePurchase({
      baseCode: producePurchaseNo
    })
  )
  // 打印数据
  printData.data = res.data
  printData.url = res2.data.url

  //tableref.value.preview()
}

async function handleQuery(pagination) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...modelForm
  })
  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records
      .map((record) => {
        return record.orderSubList.map((subOrder, index) => ({
          ...subOrder,
          ...record,
          _subIndex: index,
          _subLength: record.orderSubList.length
        }))
      })
      .flat(1)
    records.value = res.data.records
    total.value = res.data.total
  }
}

function spanMethod({ row, column, rowIndex, columnIndex }) {
  if (
    column.property === 'producePurchaseNo' ||
    ['采购商', '采购人', '采购备注', '操作', '采购状态'].includes(column.label)
  ) {
    if (row._subIndex === 0) {
      return {
        rowspan: row._subLength,
        colspan: 1
      }
    } else {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
  }
}

function handleCreate() {
  const selections = tableRef.value?.getSelectionRows()
  router.push({
    name: 'CreatePurchaseOrder'
  })
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
}
const exportExcel = async () => {
 
  const body = {
    curStatus: modelForm.curStatus
  }
  if (modelForm.lastestPlanTime) {
    body.createStartTime = modelForm.lastestPlanTime[0]
    body.createEndTime = modelForm.lastestPlanTime[1]
  } else {
    body.createStartTime = ''
    body.createEndTime = ''
  }
  console.log(body, 33)
 await downloadPlugin.export('/arrange/exportPurchase',body,'采购单.xlsx')
  // const res = await ArrangeAPI.exportPurchase(body)
}
handleQuery()
getoutgoMerchant()
</script>

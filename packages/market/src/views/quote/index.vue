<template>
  <div class="attribute-wrapper">
    <div>
      <div v-compute>
        <div class="text-3xl">报价单</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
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
            <el-input
              v-model="queryForm.quoteOrderNo"
              clearable
              placeholder="报价单号"
              @keydown.enter.prevent="getQuote({ page: 1 })"
              @clear="getQuote({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.systemOrderNo"
              clearable
              placeholder="系统单号"
              @keydown.enter.prevent="getQuote({ page: 1 })"
              @clear="getQuote({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getQuote({ page: 1 })" type="primary">
              查询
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
          row-key="quoteOrderNo"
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
          @pagination="getQuote"
        />
      </div>
    </div>

    <qy-dialog
      title="报价详情"
      v-if="detailDialog"
      v-model="detailDialog"
      width="90vw"
      @cancel="detailDialog = false"
      @confirm="detailDialog = false"
    >
      <detailQuote :data="result" />
    </qy-dialog>
  </div>
</template>

<script setup name="Commodities">
import { AdminAPI } from '@api/index'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import { getCodePath } from '@/utils'
import { YYYYMMDD, amountFormatter, timeFormat } from '@qiyin/utils'
// import detailQuote from './detail'
import detailQuote from '@/components/detail'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
const updateTabel = function (value) {
  queryForm.category = []
  getQuote({ page: 1 })
}

const dateRange = ref([])
provide('updateTabel', updateTabel)
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const result = ref()
const detailDialog = ref(false)

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: '',
  quoteOrderNo: '',
  systemOrderNo: ''
})

const router = useRouter()

const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'quoteOrderNo',
      label: '报价单号',
      width: 220,
      align: 'center'
    },
    {
      prop: 'systemOrderNo',
      label: '系统单号',
      width: 220,
      align: 'center'
    },
    {
      prop: 'sellingWareCode',
      label: '商品编码',
      align: 'center'
    },
    {
      prop: 'sellingWareName',
      label: '商品名称',
      align: 'center'
    },
    {
      prop: 'sellingWareNum',
      label: '数量',
      align: 'center'
    },
    {
      prop: 'sellingWareWeight',
      label: '重量(克)',
      align: 'center'
    },
    {
      prop: 'quoteOrderAmount',
      label: '报价单金额',
      align: 'center',
      formatter: (a, b, value) => amountFormatter(value / 100)
    },
    {
      prop: 'quoteOrderSummary',
      label: '报价单概要',
      align: 'center'
    },
    {
      prop: 'createTime',
      label: '创建时间',
      align: 'center',
      formatter: timeFormat
    },
    {
      prop: 'setting',
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['market:quote:check'],
          label: '查看报价明细',
          function({ row }) {
            preQuote(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'marketQuote'
  }
)
const { wrapper, vCompute } = useHeight({
  defaultHeight: '140px'
})

function handleSelect(select) {
  selection.value = select
}

async function preQuote(data) {
  const res = await AdminAPI.getQuoteDetail({
    quoteOrderNo: data.quoteOrderNo
  })
  console.log()
  result.value = JSON.parse(pakoParse(res.data.snapQuoteDetail)).firstResult[0]

  // console.log(result.value);
  detailDialog.value = true
}

async function getQuote(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0]
    body.endTime = dateRange.value[1]
  } else {
    body.startTime = ''
    body.endTime = ''
  }
  const res = await AdminAPI.getQuoteDetailList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getQuote()
  loading.value = false
}

getQuote()
// getAttrValue()
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}
</style>

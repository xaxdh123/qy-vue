<template>
  <div class="attribute-wrapper">
    <div>
      <div v-compute>
        <div class="text-3xl">物流单</div>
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
              @change="getLogistics({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.logisticsOrderNo"
              clearable
              placeholder="物流单号"
              @keydown.enter.prevent="getLogistics({ page: 1 })"
              @clear="getLogistics({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.systemOrderNo"
              clearable
              placeholder="系统单号"
              @keydown.enter.prevent="getLogistics({ page: 1 })"
              @clear="getLogistics({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getLogistics({ page: 1 })" type="primary">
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
          row-key="systemOrderNo"
          :row-class-name="rowClassName"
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
          @pagination="getLogistics"
        />
      </div>
    </div>
    <addPackagePage
      v-if="isAdd"
      :open="isAdd"
      @close="isAdd = false"
      @save="
        () => {
          isAdd = false
          getLogistics()
        }
      "
      :row="isPackage"
      :add="true"
    />
  </div>
</template>

<script setup name="Logistics" lang="jsx">
import { AdminAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useReload, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import addPackagePage from '@/components/submitShipment'
import { YYYYMMDD, amountFormatter, timeFormat } from '@qiyin/utils'
import { useRoute } from 'vue-router'

const updateTabel = function (value) {
  queryForm.category = []
  getLogistics({ page: 1 })
}
const route = useRoute()

const dateRange = ref([])
const isAdd = ref(false)
provide('updateTabel', updateTabel)
const isPackage = ref({})
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: '',
  systemOrderNo: route.query?.systemOrderNo ? route.query?.systemOrderNo : '',
  logisticsOrderNo: ''
})

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '140px'
})

const { cols: colLog } = useCol(
  [
    {
      prop: 'logisticsOrderNo',
      label: '物流单号',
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
      prop: 'expressOrderNo',
      label: '快递面单',
      align: 'center'
    },
    {
      prop: 'sellingWareName',
      label: '商品',
      align: 'center'
    },
    {
      prop: 'recvName',
      label: '收货人',
      align: 'center'
    },
    {
      prop: 'sellingWareDescription',
      label: '收货地址',
      align: 'center',
      render(h, { row }) {
        return row.recvAddress + row.recvArea
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const rowClassName = ({ row }) => {
  return !row.subOrderList || row.subOrderList.length === 0
    ? 'no-expand-icon'
    : ''
}

const { cols } = useCol(
  [
    { type: 'setup' },
    {
      type: 'expand',
      label: '展开',
      render(h, { row }) {
        return (
          <div class="px-4">
            <ElTable data={row.subOrderList} border>
              <colLog />
            </ElTable>
          </div>
        )
      }
    },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'logisticsOrderNo',
      label: '物流单号',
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
      prop: 'expressOrderNo',
      label: '快递面单',
      align: 'center'
    },
    {
      prop: 'sellingWareName',
      label: '商品',
      align: 'center'
    },
    {
      prop: 'recvName',
      label: '收货人',
      align: 'center'
    },
    {
      prop: 'sellingWareDescription',
      label: '收货地址',
      align: 'center',
      render(h, { row }) {
        return row.recvAddress + row.recvArea
      }
    },
    {
      prop: 'packageNum',
      label: '包裹数量',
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
          permission: ['market:logistics:addPackage'],
          label: '添加包裹',
          function({ row }) {
            addPackage(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'marketLog'
  }
)

function handleSelect(select) {
  selection.value = select
}

async function addPackage(row) {
  const res = await AdminAPI.getOrderMainDetails({
    systemOrderNo: row.systemOrderNo
  })
  isPackage.value = res.data
  isAdd.value = true
}

async function getLogistics(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    logisticsOrderNo: queryForm.logisticsOrderNo.trim(),
    systemOrderNo: queryForm.systemOrderNo.trim()
  }
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0]
    body.endTime = dateRange.value[1]
  } else {
    body.startTime = ''
    body.endTime = ''
  }
  const res = await AdminAPI.getLogisticsOrderList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

useReload('systemOrderNo', () => {
  queryForm.systemOrderNo = route.query?.systemOrderNo
    ? route.query?.systemOrderNo
    : ''
  queryForm.page = 1
  queryForm.pageSize = 20
  queryForm.logisticsOrderNo = ''
  dateRange.value = []
  getLogistics()
})

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getLogistics()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的商品吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await AdminAPI.delSellingWare(
      selection.value.map((i) => i.sellingWareCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    // getLogistics()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function delSellingWareHandler({ sellingWareCode }) {
  ElMessageBox({
    title: '删除商品',
    message: '确认要删除该商品吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await AdminAPI.delSellingWare([sellingWareCode])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        // getLogistics()
        done()
      } else {
        done()
      }
    }
  })
}

getLogistics()
// getAttrValue()
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}
.tree-wrapper {
  margin-top: 12px;
  max-height: 570px;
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
::v-deep .no-expand-icon .el-table__expand-column .cell .el-table__expand-icon {
  display: none;
}
</style>
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}
.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>

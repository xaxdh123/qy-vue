<template>
  <el-container>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">生产单列表</div>
        <div class="text-primary">
          <!-- <router-link :to="{ name: 'AttributeTemplate' }">
            <span class="text-base">商品值模板管理</span>
            <el-icon size="12px">
              <ArrowRightBold />
            </el-icon>
          </router-link> -->
        </div>
      </div>
      <div v-compute class="text-right">
        <el-button type="primary" @click="batchGenerateOrder" v-hasPermi="['repository:pack:batchProduct']"
          >批量生成发货单</el-button
        >
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          height="100%"
          :data="tableData"
          class="mt-4"
          row-key="manageProductCode"
          border
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </wrapper>
      <div v-compute>
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getProductList"
        />
      </div>
    </el-main>
    <send-order
      :open="appendDialog"
      :detail="order"
      @success="getProductList"
      @close="() => {
        appendDialog = false
        order = null
      }"
    />
    <order-detail-comp
      :open="!!orderDetail"
      @close="orderDetail = null"
      :detail="orderDetail"
    />
  </el-container>
</template>

<script setup lang="jsx">
import { PackProduceAPI, PackFormAPI } from '@api/index'
import { ElMessage, ElMessageBox, ElButton, ElPopconfirm } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol } from '@qiyin/hooks'
import { timeFormat, amountFormat } from '@/utils/qiyin/table'
import sendOrder from './sendOrder.vue'
import to from 'await-to-js'
import orderDetailComp from './orderDetail.vue'

const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const order = ref()
const loading = ref(true)
const appendDialog = ref(false)
const orderDetail = ref(null)
// 表格 prop
const { cols } = useCol(
  [
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'wmsProdOrderId',
      label: 'id',
      width: 80
    },
    {
      prop: 'flowProductCode',
      align: 'left',
      label: '产品编码',
      render: (h, { row }) => {
        return (
          <a>
            <span class="text-primary text-blue-600 underline">
              {row.flowProductCode}
            </span>
          </a>
        )
      }
    },
    { prop: 'flowProduceNo', label: '大单编号' },
    { prop: 'attrInfo', label: '属性信息' },
    { prop: 'craftInfo', label: '工艺信息' },
    { prop: 'createTime', label: '创建时间', formatter: timeFormat },
    { prop: 'productRealNum', label: '产品数量' },
    {
      prop: 'setting',
      label: '操作',
      render: (h, { row }) => {
        return (
          <div class="space-x-0">
            <ElButton
              size="small"
              text
              type="primary"
              onClick={() => getDetail(row)}
              v-hasPermi={[['repository:pack:detail']]}
            >
              详情
            </ElButton>
            {row.packStatus === '1' ? (
              <ElButton
                size="small"
                text
                type="success"
                onClick={() => generateOrder(row)}
                v-hasPermi={[['repository:pack:Product']]}
              >
                生成发货单
              </ElButton>
            ) : (
              <ElPopconfirm
                confirm-button-text="确认"
                cancel-button-text="取消"
                icon-color="#626AEF"
                title="确认清空吗?"
                onConfirm={() => clearOrder(row)}
                onCancel="cancelEvent"
                v-slots={{
                  reference: () => (
                    <ElButton size="small" text type="danger" v-hasPermi={[['repository:pack:emptyProduct']]}>
                      清空发货单
                    </ElButton>
                  )
                }}
              ></ElPopconfirm>
            )}
          </div>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const selection = ref([])
// 获取工艺列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '210px'
})

function handleSelect(select) {
  selection.value = select
}

async function getProductList(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await PackProduceAPI.getList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

function generateOrder(row) {
  appendDialog.value = true
  order.value = row
}

function batchGenerateOrder() {
  const orders = selection.value.filter(i => i.packStatus === '1')
  if (!orders.length) return ElMessage.warning('无可发货的生产单')

  appendDialog.value = true
  order.value = orders
}

async function clearOrder(row) {
  const [err, res] = await to(PackFormAPI.delBatchPackForm([row.wmsProdOrderId]))
  if (!err) {
    ElMessage.success(res.msg)
    row.packStatus = '1'
  }
}

async function getDetail(row) {
  const [err, res] = await to(
    PackProduceAPI.getPackProduceDetails({
      wmsProdOrderId: row.wmsProdOrderId
    })
  )
  if (!err) {
    orderDetail.value = res.data
  }
}

async function init() {
  loading.value = true
  await getProductList()
  loading.value = false
}

init()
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

.table-op .primary {
  color: var(--el-color-primary);
}

.node-icon-wrapper > * {
  margin-left: 4px;
}

.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>

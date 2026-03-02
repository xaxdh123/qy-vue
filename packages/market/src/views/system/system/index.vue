<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside"> </el-aside>
    <el-main>
      <div v-compute>
        <div class="text-3xl mb-2">参数设置</div>
      </div>
      <!-- <div v-compute class="table-controls mb-2 text-right">
        <el-button @click="add = true" type="primary"> 新增 </el-button>
        <el-button type="danger"> 删除 </el-button>
      </div> -->
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="tableData"
          height="100%"
          row-key="sellingWareCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column label="序号" prop="sellingWareCode" align="center" />
          <el-table-column
            prop="sellingWareCode"
            label="分类"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="sellingWareName"
            label="类型"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="sellingWareCateName"
            label="名称"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="sellingWareCateName"
            label="数值"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="sellingWareCateName"
            label="修改时间"
            show-overflow-tooltip
            align="center"
          />
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getSystems"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="SellingAPI.getCategory"
      :save-api="SellingAPI.moveBatch"
      :default-code="selection.map((item) => item.sellingWareCode)"
      code="sellingWareCateCode"
      name="cateName"
      :prefix="CODE_ENUM.CRAFT_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          getSystems()
          selection = []
          tableRef.clearSelection()
        }
      "
    />
    <!-- <addPage
    v-if="add"
    :open="add"
    @close="add = false"
    ></addPage> -->
  </el-container>
</template>

<script setup name="Commodities">
// import { SellingAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import { provide } from 'vue'
import movingPacket from '@/components/movingPacket'
// import addPage from './add.vue'

const updateTabel = function (value) {
  queryForm.category = []
  getSystems({ page: 1 })
}

const add = ref(false)
const activeName = ref('first')
const isMove = ref(false)
provide('updateTabel', updateTabel)
const configs = ref([
  { globalKey: '1', globalValue: '全部订单' },
  { globalKey: '1', globalValue: '待付款' },
  { globalKey: '1', globalValue: '待生产' },
  { globalKey: '1', globalValue: '生产中' },
  { globalKey: '1', globalValue: '已发货' },
  { globalKey: '1', globalValue: '已完成' }
])
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: ''
})

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

function handleSelect(select) {
  selection.value = select
}

const details = (row) => {
  router.push({
    name: ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE,
    query: {
      sellingWareCode: row.sellingWareCode
    }
  })
}
function handleClick(value) {
  console.log(value.props.name)
}

function handleAppendCommodity() {
  router.push({
    name: ROUTE_NAME_ENUM.COMMODITY_APPEND_ROUTE,
    query: { craftCateCode: queryForm.category[0], copy: false }
  })
}

async function getSystems(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await SellingAPI.getList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getSystems()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的商品吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await SellingAPI.delSellingWare(
      selection.value.map((i) => i.sellingWareCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    // getSystems()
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
        const res = await SellingAPI.delSellingWare([sellingWareCode])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        // getSystems()
        done()
      } else {
        done()
      }
    }
  })
}

// getSystems()
// getAttrValue()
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
</style>
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}
.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
.el-tabs__nav > .el-tabs__item {
  min-width: 271px !important;
  /* width: calc(100% / 6) !important; */
}
</style>

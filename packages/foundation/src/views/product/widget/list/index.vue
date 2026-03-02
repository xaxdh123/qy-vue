<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="ProductAPI.getWidgetProductCategory"
        :delete-api="ProductAPI.delWidgetCategory"
        :create-api="ProductAPI.saveWidgetCategory"
        :update-api="ProductAPI.upWidgetCategory"
        :search-api="ProductAPI.getWidgetChildCategory"
        code="catePartCode"
        :prefix="CODE_ENUM.WIDGET_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center">
        <div style="display: flex">
          <div class="text-3xl">部件列表</div>
        </div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="部件名称"
                @keydown.enter.prevent="getProductPage({ page: 1 })"
                @clear="getProductPage({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getProductPage({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:widget:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:widget:append']"
              type="primary"
              @click="handleAppendProduct"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:widget:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </div>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-loading="loading"
          v-compute.target
          :data="tableData"
          height="100%"
          row-key="finishedProductCode"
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
          @pagination="getProductPage"
        />
      </div>
      <moving-packet
        v-if="isMove"
        :open="isMove"
        :get-api="ProductAPI.getWidgetProductCategory"
        :save-api="ProductAPI.moveBatch"
        :default-code="selection.map((item) => item.finishedProductCode)"
        code="catePartCode"
        name="cateName"
        :prefix="CODE_ENUM.WIDGET_CATE_CODE"
        @close="isMove = false"
        @successfulMove="
          () => {
            handleCategoryChange()
            selection = []
            tableRef.clearSelection()
          }
        "
      />
    </el-main>
  </el-container>
</template>

<script setup name="Widget" lang="jsx">
import { Picture as IconPicture } from '@element-plus/icons-vue'
// import { ProductAPI, GlobalAPI } from '@/api/system'
import { ProductAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Category from '@/components/Category'
import { provide } from 'vue'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useAfterSubmit, useCol } from '@qiyin/hooks'
import { getCodePath } from '@/utils'
import movingPacket from '@/components/movingPacket'
const updateTabel = function (value) {
  queryForm.category = []
  getProductPage({ page: 1 })
}

provide('updateTabel', updateTabel)
useAfterSubmit(getProductPage)

const isMove = ref(false)
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: '',
  type: 'GC-FP-TY-WIDGET'
})

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      type: 'image',
      prop: 'tinyLogo',
      image: {
        width: '100%',
        height: 80,
        placeholder: true
      },
      width: 100
    },
    {
      label: '编码',
      prop: 'finishedProductCode',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={getCodePath(row.finishedProductCode, true)}
          >
            {row.finishedProductCode}
          </RouterLink>
        )
      }
    },
    {
      label: '名称',
      prop: 'finishedProductName'
    },
    {
      label: '分类名称',
      prop: 'productCateName',
      width:160
    },
    {
      label: '类型',
      prop: 'productTypeCode',
      render(h, { row }) {
        return row.productTypeCode === 'GC-FP-TY-FULL' ? '成品' : '部件'
      },
      width:70
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      },
      width:70
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      type: 'menu',
      label: '操作',
      menus: [
        {
          permission: ['product:widget:copy'],
          label: '复制',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.WIDGET_APPEND_ROUTE,
              query: { finishedProductCode: row.finishedProductCode }
            })
          }
        },
        {
          permission: ['product:widget:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.WIDGET_EDIT_ROUTE,
              query: { finishedProductCode: row.finishedProductCode }
            })
          }
        },
        {
          type:'danger',
          permission: ['product:widget:delete'],
          label: '删除',
          function({ row }) {
            deleteWidgetHandler(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationProductWidget'
  }
)

function handleSelect(select) {
  selection.value = select
}

function handleAppendProduct() {
  router.push({
    name: ROUTE_NAME_ENUM.WIDGET_APPEND_ROUTE,
    query: { catePartCode: queryForm.category[0] }
  })
}

async function getProductPage(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await ProductAPI.getProductList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getProductPage()
  loading.value = false
}

// async function getAttrValue () {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = configRes
// }

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的部件吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ProductAPI.deleteBatchProductWidget(
      selection.value.map((i) => i.finishedProductCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getProductPage()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function deleteWidgetHandler({ finishedProductCode }) {
  ElMessageBox({
    title: '删除部件',
    message: '确认要删除该部件吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await ProductAPI.deleteBatchProductWidget([
          finishedProductCode
        ])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getProductPage()
        done()
      } else {
        done()
      }
    }
  })
}

getProductPage()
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
</style>

<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="ProductAPI.getProductCategory"
        :delete-api="ProductAPI.delProductCategory"
        :create-api="ProductAPI.saveProductCategory"
        :update-api="ProductAPI.upProductCategory"
        :search-api="ProductAPI.getChildCategory"
        code="cateProductCode"
        :prefix="CODE_ENUM.PRODUCT_CATE_CODE"
        :showType="true"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">产品列表</div>
        <div class="text-lg">
          <el-button
            v-hasPermi="['product:product:widgets']"
            link
            size="large"
            type="primary"
            @click="router.push({ name: 'Widget' })"
          >
            <span class="text-lg">部件管理</span>
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="产品名称"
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
              @click="synAll"
              type="danger"
              :loading="refreshLoading"
              v-hasPermi="['product:product:cache']"
              >同步缓存
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:product:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:product:append']"
              type="primary"
              @click="handleAppendProduct"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:product:batchDelete']"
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
          v-compute.target
          v-loading="loading"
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
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="ProductAPI.getProductCategory"
      :save-api="ProductAPI.moveBatch"
      :default-code="selection.map((item) => item.finishedProductCode)"
      code="cateProductCode"
      name="cateName"
      :prefix="CODE_ENUM.PRODUCT_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          handleCategoryChange()
          selection = []
          tableRef.clearSelection()
        }
      "
    />
  </el-container>
</template>

<script setup name="Products" lang="jsx">
import { Picture as IconPicture } from '@element-plus/icons-vue'
// import { ProductAPI, GlobalAPI } from '@/api/system'
import { ProductAPI, GlobalAPI } from '@api/index'
import { ElIcon, ElMessage, ElMessageBox } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Category from '@/components/Category'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useAfterSubmit, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import { getCodePath } from '@/utils'
import movingPacket from '@/components/movingPacket'
import to from 'await-to-js'
import Exrel from '@/plugins/download'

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
  pageSize: 20,
  category: [],
  code: '',
  conditions: '',
  required: '',
  type: 'GC-FP-TY-FULL'
})

const refreshLoading = ref(false)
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
            to={getCodePath(row.finishedProductCode, true, true)}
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
      width: 160
    },
    {
      label: '类型',
      prop: 'productTypeCode',
      render(h, { row }) {
        return row.productTypeCode === 'GC-FP-TY-FULL' ? '成品' : '部件'
      },
      width: 70
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      },
      width: 70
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
          permission: ['product:product:copy'],
          label: '复制产品',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.PRODUCT_APPEND_ROUTE,
              query: { finishedProductCode: row.finishedProductCode }
            })
          }
        },
        {
          permission: ['product:product:edit'],
          label: '编辑产品',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE,
              query: { finishedProductCode: row.finishedProductCode }
            })
          }
        },
        {
          permission: ['product:product:edit'],
          label: '生成模板',
          async function({ row }, { setLoading }) {
            setLoading(true)
            await Exrel.nameSave(
              'product/exportTemplate',
              {
                data: { code: row.finishedProductCode }
              },
              row.finishedProductName + '导出模板.xlsx',
              'post',
              () => {
                setLoading(false)
              },
              () => {
                setLoading(false)
              }
            )
          }
        },
        {
          type: 'danger',
          permission: ['product:product:delete'],
          label: '删除产品',
          function({ row }) {
            deleteProductHandler(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationProduct'
  }
)

function handleSelect(select) {
  selection.value = select
}

async function synAll() {
  refreshLoading.value = true
  const [err, res] = await to(
    ProductAPI.synProductCache(
      selection.value.map((val) => val.finishedProductCode)
    )
  )
  ElMessage({
    message: '更新缓存成功',
    type: 'success'
  })
  refreshLoading.value = false
  getProductPage()
}

function handleAppendProduct() {
  router.push({
    name: ROUTE_NAME_ENUM.PRODUCT_APPEND_ROUTE,
    query: { productCateCode: queryForm.category[0] }
  })
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getProductPage()
  loading.value = false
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

  tableData.value = res.data.records
  total.value = res.data.total

  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

// async function getAttrValue () {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = configRes
// }

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的产品吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ProductAPI.deleteBatchProduct(
      selection.value.map((i) => i.finishedProductCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getProductPage()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function deleteProductHandler({ finishedProductCode }) {
  ElMessageBox({
    title: '删除产品',
    message: '确认要删除该产品吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await ProductAPI.deleteBatchProduct([finishedProductCode])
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
:deep(.demo-image__error .block) {
  padding: 30px 0;
  text-align: center;
  border-right: solid 1px var(--el-border-color);
  display: inline-block;
  width: 49%;
  box-sizing: border-box;
  vertical-align: top;
}
.demo-image__error .demonstration {
  display: block;
  color: var(--el-text-color-secondary);
  font-size: 14px;
  margin-bottom: 20px;
}
.demo-image__error .el-image {
  padding: 0 5px;
  max-width: 300px;
  max-height: 200px;
  width: 100%;
  height: 200px;
}
</style>
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}
</style>

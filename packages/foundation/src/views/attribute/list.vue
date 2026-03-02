<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="BasicCategoryAPI.getCategoryList"
        :delete-api="BasicAPI.deleteCategory"
        :create-api="BasicCategoryAPI.saveCategory"
        :update-api="BasicCategoryAPI.updateCategory"
        :search-api="BasicCategoryAPI.getChildCategory"
        code="cateAttrCode"
        :prefix="CODE_ENUM.ATTR_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">属性列表</div>
        <div class="text-lg">
          <el-button
            v-hasPermi="['product:attribute:template']"
            link
            size="large"
            type="primary"
            @click="router.push({ name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_ROUTE })"
          >
            <span class="text-lg">属性值模板管理</span>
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
                placeholder="属性名称"
                @keydown.enter="getAttributes({ page: 1 })"
                @clear="getAttributes({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-select
                v-model="queryForm.type"
                clearable
                @change="getAttributes({ page: 1 })"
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
              <el-button @click="getAttributes({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
              v-hasPermi="['product:attribute:move']"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:attribute:append']"
              type="primary"
              @click="handleAppendAttribute"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:attribute:batchDelete']"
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
          row-key="attrCode"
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
          @pagination="getAttributes"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="BasicCategoryAPI.getCategoryList"
      :save-api="BasicAPI.moveBatch"
      :default-code="selection.map((item) => item.attrCode)"
      code="cateAttrCode"
      name="cateName"
      :prefix="CODE_ENUM.ATTR_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          getAttributes()
          selection = []
          tableRef.clearSelection()
        }
      "
    />
    <sync-attr
      :open="!!currentSyncAttr"
      :attr="currentSyncAttr"
      @close="currentSyncAttr = null"
      @success="currentSyncAttr = null"
    />
    <Product
      v-if="productFlag"
      :open="productFlag"
      :attrData="attrData"
      @close="productFlag = false"
    ></Product>
  </el-container>
</template>

<script setup lang="jsx" name="Attributes">
// import { BasicAPI, GlobalAPI, basicCategoryAPI } from '@/api/system'
import { BasicAPI, GlobalAPI, BasicCategoryAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Category from '@/components/Category'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useAfterSubmit, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import { getCodePath } from '@/utils'
import { useConfig } from '@/hooks'
import movingPacket from '@/components/movingPacket'
import syncAttr from './sync-attr/index.vue'
import Product from './component/SelectProduct'
import { RouterLink } from 'vue-router'
// import { useCol, useHeight, useCreateInstance } from '@qiyin/hooks'

const value = ref()
const updateTabel = function (value) {
  queryForm.category = []
  getAttributes({ page: 1 })
}
const currentSyncAttr = ref()

const { configs, getConfig } = useConfig(1)
provide('updateTabel', updateTabel)

useAfterSubmit(getAttributes)

const isMove = ref(false)
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const productFlag = ref(false)
const attrData = ref()
const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: ''
})
const treeNode = ref(null)

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

function handleSelect(select) {
  selection.value = select
}

function handleAppendAttribute() {
  router.push({
    name: 'AttributeAppend',
    query: { attrCateCode: queryForm.category[0], copy: false }
  })
}

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '编码',
      prop: 'attrCode',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={getCodePath(row.attrCode, true)}
          >
            {row.attrCode}
          </RouterLink>
        )
      }
    },
    {
      label: '名称',
      prop: 'attrName'
    },
    {
      label: '分类名称',
      prop: 'attrCateValue',
      width: 160
    },
    {
      label: '选择',
      prop: 'attrIsMulti',
      width: 100,
      render(h, { row }) {
        return <div>{row.attrIsMulti < 1 ? '单选' : '多选'}</div>
      }
    },
    {
      label: '类型',
      prop: 'attrValueType',
      width: 120
    },
    {
      label: '排序',
      prop: 'sortNo',
      width: 70
    },
    {
      label: '关联产品',
      prop: 'product',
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
          permission: ['product:attribute:copy'],
          label: '复制属性',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.ATTR_APPEND_ROUTE,
              query: { attrCode: row.attrCode, copy: true }
            })
          }
        },
        {
          permission: ['product:attribute:edit'],
          label: '编辑属性',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE,
              query: { attrCode: row.attrCode }
            })
          }
        },
        {
          label: '同步属性',
          function({ row }) {
            currentSyncAttr.value = row
          }
        },
        {
          label: '批量处理',
          function({ row }) {
            changeList(row)
          }
        },
        {
          type: 'danger',
          permission: ['product:attribute:delete'],
          label: '删除属性',
          function({ row }) {
            deleteAttribute(row)
          }
        }
      ]
    }
  ],
  { showOverflowTooltip: true, id: 'foundationAttributes' }
)

async function getAttributes(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await BasicAPI.getBasicList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  tableRef.value.setScrollTop(0)
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getAttributes()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的属性吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await BasicAPI.deleteBasicList(
      selection.value.map((i) => i.attrCode)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getAttributes()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteAttribute({ attrCode }) {
  ElMessageBox({
    title: '删除属性',
    message: '确认要删除该属性吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await BasicAPI.deleteBasicList([attrCode])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getAttributes()
          done()
        } else {
          ElMessage.error(res.msg)
        }
      } else {
        done()
      }
    }
  })
}
const changeList = (val) => {
  productFlag.value = true
  attrData.value = val
}
getAttributes()
getConfig()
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

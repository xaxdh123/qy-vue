<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="CraftAPI.getCategory"
        :delete-api="CraftAPI.deleteCraftCategory"
        :create-api="CraftAPI.saveCraftCategory"
        :update-api="CraftAPI.updateCategory"
        :search-api="CraftAPI.getChildCategory"
        code="cateCraftCode"
        :prefix="CODE_ENUM.CRAFT_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute>
        <div class="text-3xl">工艺列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="工艺名称"
                @keydown.enter.prevent="getCrafts({ page: 1 })"
                @clear="getCrafts({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getCrafts({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:craft:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:craft:append']"
              type="primary"
              @click="handleAppendCraft"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:craft:batchDelete']"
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
          row-key="effectCraftCode"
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
          @pagination="getCrafts"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="CraftAPI.getCategory"
      :save-api="CraftAPI.moveBatch"
      :default-code="selection.map((item) => item.effectCraftCode)"
      code="cateCraftCode"
      name="cateName"
      :prefix="CODE_ENUM.CRAFT_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          getCrafts()
          selection = []
          tableRef.clearSelection()
        }
      "
    />
  </el-container>
</template>

<script setup name="Crafts" lang="jsx">
import { CraftAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Category from '@/components/Category'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useAfterSubmit, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import { getCodePath } from '@/utils'
import movingPacket from '@/components/movingPacket'

const updateTabel = function (value) {
  queryForm.category = []
  getCrafts({ page: 1 })
}

useAfterSubmit(getCrafts)
const isMove = ref(false)
provide('updateTabel', updateTabel)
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
      prop: 'effectCraftCode',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={getCodePath(row.effectCraftCode, true)}
          >
            {row.effectCraftCode}
          </RouterLink>
        )
      }
    },
    {
      label: '名称',
      prop: 'effectCraftName'
    },
    {
      label: '分类名称',
      prop: 'craftCateName',
      width:160
    },
    {
      label: '排序',
      prop: 'sortNo',
      width:70
    },
    {
      label: '关联产品',
      prop: 'product',
    },
    {
      label: '已绑定工序',
      prop: 'haveRelatedProcess',
      render(h,{row}){
        return <div class="truncate">
          {row.haveRelatedProcess.map(val=>val).join(',')}
        </div>
      }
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
          permission: ['product:craft:copy'],
          label: '复制工艺',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.CRAFT_APPEND_ROUTE,
              query: { effectCraftCode: row.effectCraftCode, copy: true }
            })
          }
        },
        {
          permission: ['product:craft:edit'],
          label: '编辑工艺',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE,
              query: { effectCraftCode: row.effectCraftCode }
            })
          }
        },
        {
          type:'danger',
          permission: ['product:craft:delete'],
          label: '删除工艺',
          function({ row }) {
            deleteCraftHandler(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationCraft'
  }
)

function handleSelect(select) {
  selection.value = select
}

function handleAppendCraft() {
  router.push({
    name: ROUTE_NAME_ENUM.CRAFT_APPEND_ROUTE,
    query: { craftCateCode: queryForm.category[0], copy: false }
  })
}

async function getCrafts(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await CraftAPI.getCraftList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getCrafts()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的工艺吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await CraftAPI.deleteCraft(
      selection.value.map((i) => i.effectCraftCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getCrafts()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function deleteCraftHandler({ effectCraftCode }) {
  ElMessageBox({
    title: '删除工艺',
    message: '确认要删除该工艺吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await CraftAPI.deleteCraft([effectCraftCode])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getCrafts()
        done()
      } else {
        done()
      }
    }
  })
}

getCrafts()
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

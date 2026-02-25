<template>
  <el-container class="">
    <el-aside class="override-aside">
      <Category
        :get-api="WorkshopAPI.getCategory"
        :delete-api="WorkshopAPI.deleteCategory"
        :create-api="WorkshopAPI.saveCategory"
        :update-api="WorkshopAPI.updateCategory"
        :search-api="WorkshopAPI.getChildCategory"
        code="cateWorkshopCode"
        name="cateName"
        :prefix="CODE_ENUM.WORKSHOP_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">车间列表</div>
        <div class="text-lg">
          <el-button
            v-hasPermi="['product:address:manage']"
            link
            size="large"
            type="primary"
            @click="
              router.push({ name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_ROUTE })
            "
          >
            <span class="icon-[ep--coin] text-lg"></span>
            <span class="text-lg">工厂地址管理</span>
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
                placeholder="车间名称"
                @keydown.enter.prevent="getWorkshopList({ page: 1 })"
                @clear="getWorkshopList({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getWorkshopList({ page: 1 })">
                查询
              </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:workshop:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:workshop:append']"
              type="primary"
              @click="handleAppendAttribute"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:workshop:batchDelete']"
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
          height="100%"
          class="table"
          :data="tableData"
          row-key="factoryWorkshopCode"
          border
          :show-empty-pic="false"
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
          @pagination="getWorkshopList"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="WorkshopAPI.getCategory"
      :save-api="WorkshopAPI.moveBatch"
      :default-code="selection.map((item) => item.factoryWorkshopCode)"
      code="cateWorkshopCode"
      name="cateName"
      :prefix="CODE_ENUM.WORKSHOP_CATE_CODE"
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

<script setup name="Workshop" lang="jsx">
// import { WorkshopAPI, GlobalAPI } from '@/api/system'
import { WorkshopAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import Category from '@/components/Category'
import { provide } from 'vue'
import { useConfig } from '@/hooks'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol } from '@qiyin/hooks'
import { words } from 'lodash-es'
import movingPacket from '@/components/movingPacket'

const updateTabel = function (value) {
  queryForm.category = []
  getWorkshopList({ page: 1 })
}

const isMove = ref(false)

provide('updateTabel', updateTabel)
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const tableItemSelectionRef = ref(null)
const selectionTable = computed(() => {
  return tableItemSelectionRef?.value?.multipleSelection || []
})
const { mapping, configs, getConfig } = useConfig(8)

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'factoryWorkshopCode',
      align: 'left',
      label: '编码',
      render: (h, { row }) => {
        return (
          <a
            v-hasPermi={[['product:attribute:detail']]}
            class="text-blue-600 underline"
            onClick={() => {
              router.push({
                name: ROUTE_NAME_ENUM.WORKSHOP_DETAIL_ROUTE,
                query: { factoryWorkshopCode: row.factoryWorkshopCode }
              })
            }}
          >
            <span class="text-primary">{row.factoryWorkshopCode}</span>
          </a>
        )
      }
    },
    { prop: 'factoryWorkshopName', label: '名称' },
    { prop: 'workshopCateName', label: '分类名称' },
    {
      prop: 'workshopAdminName',
      label: '主管',
      type: 'profile',
      profiles: ({ row }) => [
        {
          label: row.workshopAdminName,
          value: row.workshopAdmin
        }
      ]
    },
    {
      prop: 'curStatus',
      label: '状态',
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      ),
      width: 70
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      prop: 'setting',
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['product:workshop:copy'],
          label: '复制',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.WORKSHOP_APPEND_ROUTE,
              query: {
                factoryWorkshopCode: row.factoryWorkshopCode
              }
            })
          }
        },
        {
          permission: ['product:workshop:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.WORKSHOP_EDIT_ROUTE,
              query: {
                factoryWorkshopCode: row.factoryWorkshopCode
              }
            })
          }
        },
        {
          type: 'danger',
          permission: ['product:workshop:delete'],
          label: '删除',
          function({ row }) {
            deleteAttribute(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationWorkShop'
  }
)

const selection = ref([])
// 获取工艺列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

const router = useRouter()

const { vCompute, wrapper } = useHeight({
  defaultHeight: '210px'
})
function handleAppendAttribute() {
  router.push({
    name: ROUTE_NAME_ENUM.WORKSHOP_APPEND_ROUTE,
    query: { attrCateCode: queryForm.category[0] }
  })
}

function handleSelect(select) {
  selection.value = select
}

async function getWorkshopList(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await WorkshopAPI.getList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getWorkshopList()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的属性吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await WorkshopAPI.deleteWorkshop(
      selection.value.map((i) => i.factoryWorkshopCode)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getWorkshopList()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteAttribute({ factoryWorkshopCode }) {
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
        const res = await WorkshopAPI.deleteWorkshop([factoryWorkshopCode])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getWorkshopList()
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

async function init() {
  loading.value = true
  await getConfig()
  await getWorkshopList()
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

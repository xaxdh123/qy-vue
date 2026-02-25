<template>
  <el-container class="">
    <el-aside class="override-aside">
      <Category
        :get-api="ProcessAPI.getCategory"
        :delete-api="ProcessAPI.deleteCategory"
        :create-api="ProcessAPI.saveCategory"
        :update-api="ProcessAPI.updateCategory"
        :search-api="ProcessAPI.getChildCategory"
        code="cateProcessCode"
        name="processCateName"
        :prefix="CODE_ENUM.PROCESS_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">工序列表</div>
        <div v-hasPermi="['product:attribute:template']" class="text-primary">
          <!-- <router-link :to="{ name: 'AttributeTemplate' }">
            <span class="text-base">属性值模板管理</span>
            <el-icon size="12px">
              <ArrowRightBold />
            </el-icon>
          </router-link> -->
        </div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="工序名称"
                @keydown.enter="getWorkingProcedureList({ page: 1 })"
                @clear="getWorkingProcedureList({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-select
                v-model="queryForm.type"
                clearable
                @change="getWorkingProcedureList({ page: 1 })"
              >
                <el-option
                  v-for="item in config"
                  :key="item.arrangeTypeCode"
                  :label="item.arrangeTypeName"
                  :value="item.arrangeTypeCode"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button @click="getWorkingProcedureList({ page: 1 })">
                查询
              </el-button>
            </el-form-item>
          </div>

          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:process:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:process:append']"
              type="primary"
              @click="handleAppendAttribute"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:process:batchDelete']"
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
          row-key="craftProcessCode"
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
          @pagination="getWorkingProcedureList"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="ProcessAPI.getCategory"
      :save-api="ProcessAPI.moveBatch"
      :default-code="selection.map((item) => item.craftProcessCode)"
      code="cateProcessCode"
      name="processCateName"
      :prefix="CODE_ENUM.PROCESS_CATE_CODE"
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

<script setup name="Processes" lang="jsx">
// import { ProcessAPI, GlobalAPI } from '@/api/system'
import { ProcessAPI, GlobalAPI, TemplateAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import Category from '@/components/Category'
import { provide } from 'vue'
import { ROUTE_NAME_ENUM, CODE_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol, useAfterSubmit } from '@qiyin/hooks'
import movingPacket from '@/components/movingPacket'

const isMove = ref(false)
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const tableItemSelectionRef = ref(null)

const updateTabel = function (value) {
  queryForm.category = []
  getWorkingProcedureList({ page: 1 })
}
provide('updateTabel', updateTabel)

useAfterSubmit(getWorkingProcedureList)
// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'craftProcessCode',
      align: 'left',
      label: '编码',
      render: (h, { row }) => {
        return (
          <a
            v-hasPermi={[['product:attribute:detail']]}
            class="text-blue-600 underline"
            onClick={() => {
              router.push({
                name: ROUTE_NAME_ENUM.PROCESS_DETAIL_ROUTE,
                query: { craftProcessCode: row.craftProcessCode }
              })
            }}
          >
            <span class="text-primary">{row.craftProcessCode}</span>
          </a>
        )
      }
    },
    {
      prop: 'craftProcessName',
      label: '名称',
      spanMethod: { rowspan: 3, colspan: 4 }
    },
    { prop: 'craftProcessCateName', label: '分类名称', width: 160 },
    {
      prop: 'craftProcessTypeName',
      label: '类型',
      width: 120
    },
    { prop: 'sortNo', label: '排序', width: 70 },
    {
      prop: 'curStatus',
      label: '状态',
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      ),
      width:70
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
          permission: ['product:process:copy'],
          label: '复制',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.PROCESS_APPEND_ROUTE,
              query: { craftProcessCode: row.craftProcessCode }
            })
          }
        },
        {
          permission: ['product:process:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.PROCESS_EDIT_ROUTE,
              query: { craftProcessCode: row.craftProcessCode }
            })
          }
        },
        {
          type: 'danger',
          permission: ['product:process:delete'],
          label: '删除',
          function({ row }) {
            deleteProcess(row)
          }
        }
      ]
    }
    // {
    //   prop: 'setting',
    //   label: '操作',
    //   render: (h, { row }) => {
    //     return (
    //       <div class="table-op">
    //         <a
    //           v-hasPermi={[['product:process:copy']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.PROCESS_APPEND_ROUTE,
    //               query: { craftProcessCode: row.craftProcessCode }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">复制</span>
    //         </a>
    //         <a
    //           v-hasPermi={[['product:process:edit']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.PROCESS_EDIT_ROUTE,
    //               query: { craftProcessCode: row.craftProcessCode }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">编辑</span>
    //         </a>
    //         <span
    //           v-hasPermi={[['product:process:delete']]}
    //           class="text-red-500"
    //           onClick={() => deleteProcess(row)}
    //         >
    //           删除
    //         </span>
    //       </div>
    //     )
    //   }
    // }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationProcesses'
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

const { wrapper, vCompute } = useHeight({
  defaultHeight: '210px'
})
function handleAppendAttribute() {
  router.push({
    name: 'ProcessAppend',
    query: { attrCateCode: queryForm.category[0] }
  })
}

function handleSelect(select) {
  selection.value = select
  console.log(selection.value)
}

async function getWorkingProcedureList(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await ProcessAPI.getList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getWorkingProcedureList()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的属性吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ProcessAPI.deleteProcess(
      selection.value.map((i) => i.craftProcessCode)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getWorkingProcedureList()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteProcess({ craftProcessCode }) {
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
        const res = await ProcessAPI.deleteProcess([craftProcessCode])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getWorkingProcedureList()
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
  await getWorkingProcedureList()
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

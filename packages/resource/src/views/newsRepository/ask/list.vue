<template>
  <el-container class="">
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">问题列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.ask"
              clearable
              placeholder="问题名称"
              @keydown.enter.prevent="getNews({ page: 1 })"
              @clear="getNews({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getNews({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <!-- <el-button
              v-hasPermi="['resource:ask:append']"
              type="primary"
              @click="appendNews"
            >
              新增
            </el-button> -->
            <el-button
              v-hasPermi="['resource:ask:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          :data="tableData"
          height="100%"
          :table-data="tableData"
          :show-empty-pic="false"
          border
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
          @pagination="getNews"
        />
      </div>
    </el-main>
  </el-container>
</template>

<script setup name="Address" lang="jsx">
// import { KnowledgeAPI } from '@/api/system'
import { KnowledgeAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { provide } from 'vue'
// import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { useCol, useHeight, useAfterSubmit } from '@qiyin/hooks'
import { isEmpty, timeFormat } from '@qiyin/utils'

import Pagination from '@qiyin/components/Pagination'

const updateTabel = function (value) {
  queryForm.category = []
  getNews({ page: 1 })
}
provide('updateTabel', updateTabel)
useAfterSubmit(getNews)

const tableData = ref([])
const tableRef = ref(null)
const loading = ref(false)
const total = ref(0)
// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    { prop: 'createUserName', label: '创建人' },
    {
      prop: 'ask',
      align: 'left',
      label: '问题',
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {
                redirect({
                  name: 'AskDetail',
                  query: { id: row.id }
                })
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.ask}
            </span>
          </div>
        )
      }
    },
    { prop: 'knowledgeRel', label: '关联问答' },
    {
      prop: 'createTime',
      formatter: timeFormat,
      label: '时间'
    },
    {
      prop: 'setting',
      label: '操作',
      type: 'menu',
      menus: [
        // {
        //   permission: ['resource:ask:edit'],
        //   label: '编辑',
        //   function({ row }) {
        //     router.push({
        //       name: 'AskEdit',
        //       query: { id: row.id  }
        //     })
        //   }
        // },
        {
          type: 'danger',
          permission: ['resource:ask:delete'],
          label: '删除',
          function({ row }) {
            deleteAsk(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'resourceAskList'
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
  ask:'',
  type: ''
})

const router = useRouter()

function handleSelect(select) {
  selection.value = select
}
const { vCompute, wrapper } = useHeight({
  defaultHeight: '180px'
})
function appendNews() {
  router.push({ name: 'AskAppend' })
}

async function getNews(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
    // conditions: queryForm.conditions.trim()
  }
  const res = await KnowledgeAPI.getKnowAskPage(queryForm)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的问题吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await KnowledgeAPI.delBatchAsk(
      selection.value.map((i) => i.id)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getNews()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function redirect(params) {
  router.push(params)
}

function deleteAsk({ id }) {
  ElMessageBox({
    title: '删除问题',
    message: '确认要删除该问题吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await KnowledgeAPI.delBatchAsk([id])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getNews()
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
  await getNews()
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

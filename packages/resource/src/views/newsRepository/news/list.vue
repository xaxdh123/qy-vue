<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside !bg-white">
      <Category
        :get-api="KnowledgeAPI.getKnowCateList"
        :delete-api="KnowledgeAPI.delKnowCate"
        :create-api="KnowledgeAPI.saveKnowCate"
        :update-api="KnowledgeAPI.updateKnowCate"
        :search-api="KnowledgeAPI.getKnowCateList"
        name="knowledgeCateName"
        code="knowledgeCateId"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute>
        <div class="text-3xl">知识列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.askInfo"
                clearable
                placeholder="问题名称"
                @keydown.enter.prevent="getNews({ page: 1 })"
                @clear="getNews({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-input
                v-model="queryForm.answerContent"
                clearable
                placeholder="答案关键词"
                @keydown.enter.prevent="getNews({ page: 1 })"
                @clear="getNews({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getNews({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['resource:news:append']"
              type="primary"
              @click="handleBatchAppendNews"
            >
              批量新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['resource:news:append']"
              type="primary"
              @click="handleAppendNews"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['resource:news:batchDelete']"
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
          @pagination="getNews"
        />
      </div>
    </el-main>
    <!-- <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="KnowledgeAPI.getCategory"
      :save-api="KnowledgeAPI.moveBatch"
      :default-code="selection.map((item) => item.effectCraftCode)"
      code="cateCraftCode"
      name="cateName"
      :prefix="CODE_ENUM.CRAFT_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          getNews()
          selection = []
          tableRef.clearSelection()
        }
      "
    /> -->
  </el-container>
</template>

<script setup lang="jsx" name="NewsRepositoryList">
import { KnowledgeAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
// import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Category from './component/Category/index.vue'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useAfterSubmit, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import to from 'await-to-js'
import { timeFormat } from '@qiyin/utils'
import { RouterLink } from 'vue-router'
import {  useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
// import { getCodePath } from '@/utils'
// import movingPacket from '@/components/movingPacket'

const updateTabel = function (value) {
  queryForm.category = []
  getNews({ page: 1 })
}
const createInstance = useCreateInstance()
useAfterSubmit(getNews)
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
  // category:[],
  knowledgeId: 0,
  askInfo: '',
  answerInfo: '',
  answerContent: '',
  answerFile: '',
  answerFileDesc: '',
  createTime: '',
  isDel: 0,
  knowCate: {
    knowledgeCateId: 0,
    knowledgeCateName: '',
    isDel: 0
  }
})
const cateId = ref()

const router = useRouter()
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'knowledgeId',
      align: 'left',
      label: 'id',
      width: '50',
      render(h, { row }) {
        return (
          <div>
            <RouterLink
              class="text-primary underline"
              to={{
                name: 'NewsDetail',
                query: { knowledgeId: row.knowledgeId }
              }}
            >
              {row.knowledgeId}
            </RouterLink>
          </div>
        )
      }
    },
    { prop: 'knowCate.knowledgeCateName', label: '主分类', width: '120' },
    { prop: 'askInfo', label: '问题名称', width: '120' },
    {
      prop: 'answerContent',
      label: '答案关键词',
      width: '160'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: '160'
    },
    {
      label: '文件',
      prop: 'answerFile'
    },
    {
      label: '文件描述',
      prop: 'answerFileDesc'
    },
    {
      prop: 'setting',
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['resource:news:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: 'NewsEdit',
              query: { knowledgeId: row.knowledgeId }
            })
          }
        },
        {
          type: 'danger',
          permission: ['resource:news:delete'],
          label: '删除',
          function({ row }) {
            deleteNews(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'resourceNewsList'
  }
)

function handleSelect(select) {
  selection.value = select
}

function handleAppendNews() {
  router.push({
    name: 'NewsAppend',
    query: { knowledgeCateId: queryForm.cateId, copy: false }
  })
}
function handleBatchAppendNews() {
  if(!queryForm.cateId) {
    ElMessage.error('请先点击左侧分类选择分类')
    return
  }
  const ask = ref('')
  const btnLoading=ref(false)
  const { destroy } = createInstance(
    <qyDialog
      width={600}
      modelValue={true}
      show-fullscreen={false}
      title="批量新增"
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        if(!ask.value.trim()) {
          ElMessage.error('请输入批量新增的问题')
          return
        }
        btnLoading.value = true
        await Promise.all(
          ask.value.trim()
            .split('\n')
            .filter((item) => item.trim() !== '')
            .map((item) =>
              KnowledgeAPI.saveKnowledge({
                askInfo: item,
                answerContent: '',
                answerFile: '',
                answerFileDesc: '',
                cateId: queryForm.cateId,
                knowCate: queryForm.knowCate,
                isDel:0
              })
            )
        )
        ElMessage.success('批量新增成功')
        getNews()
        btnLoading.value = false
        destroy()
       
      }}
    >
      <div class="rounded bg-gray-100 text-gray-400 text-xs px-4 py-3 text-center">
        请输入批量新增的问题，每个问题用回车分隔
      </div>
      <ElInput
        class="mt-2"
        type="textarea"
        rows={6}
        v-model={ask.value}
      ></ElInput>
    </qyDialog>
  )
}
async function getNews(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const [err, res] = await to(KnowledgeAPI.getKnowledgePage(queryForm))
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.knowCate = node
  queryForm.cateId = node.knowledgeCateId
  loading.value = true
  await getNews()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的知识吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await KnowledgeAPI.delBatchKnowledge(
      selection.value.map((i) => i.knowledgeId)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getNews()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function deleteNews({ knowledgeId }) {
  ElMessageBox({
    title: '删除知识',
    message: '确认要删除该知识吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await KnowledgeAPI.delBatchKnowledge([knowledgeId])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getNews()
        done()
      } else {
        done()
      }
    }
  })
}

getNews()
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
:deep(.el-aside) {
  background: white !important;
}
</style>

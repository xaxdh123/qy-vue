<template>
  <el-container class="">
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <router-link
          :to="{ name: 'Processflow' }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <div class="text-3xl">加工类型列表</div>
        </router-link>
      </div>

      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="加工类型名称"
                @keydown.enter.prevent="getProcesscateList({ page: 1 })"
                @clear="getProcesscateList({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-select
                v-model="queryForm.type"
                clearable
                @change="getProcesscateList({ page: 1 })"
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
              <el-button @click="getProcesscateList({ page: 1 })">
                查询
              </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              v-hasPermi="['product:processcate:append']"
              type="primary"
              @click="handleAppendAttribute"
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['product:processcate:batchDelete']"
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
          @pagination="getProcesscateList"
        />
      </div>
    </el-main>
  </el-container>
</template>

<script setup name="Processcate" lang="jsx">
// import { TemplateAPI, GlobalAPI } from '@/api/system'
import { TemplateAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import Category from '@/components/Category'
import { provide } from 'vue'
import { useConfig } from '@/hooks'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol,useAfterSubmit } from '@qiyin/hooks'
import { words } from 'lodash-es'

const updateTabel = function (value) {
  queryForm.category = []
  getProcesscateList({ page: 1 })
}
provide('updateTabel', updateTabel)
useAfterSubmit(getProcesscateList)
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const tableItemSelectionRef = ref(null)
const selectionTable = computed(() => {
  return tableItemSelectionRef?.value?.multipleSelection || []
})
const { mapping, configs, getConfig } = useConfig(13)

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择' },
    {
      prop: 'arrangeTypeCode',
      align: 'left',
      label: '编码',
      render: (h, { row }) => {
        return (
          <a
            v-hasPermi={[['product:processcate:detail']]}
            class="text-blue-600 underline"
            onClick={() => {
              router.push({
                name: ROUTE_NAME_ENUM.PROCESSCATE_DETAIL_ROUTE,
                query: { arrangeTypeCode: row.arrangeTypeCode }
              })
            }}
          >
            <span class="text-primary">{row.arrangeTypeCode}</span>
          </a>
        )
      }
    },
    { prop: 'arrangeTypeName', label: '名称' },
    // { prop: 'arrangeTemplateCateCode', label: '分类名称' },
    {
      prop: 'limitTableFrom',
      label: '关联类型',
      render(h, { row }) {
        return <div>{mapping[row.limitTableFrom]}</div>
      }
    },
    {
      prop: 'curStatus',
      label: '状态',
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      )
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
          permission: ['product:processcate:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.PROCESSCATE_EDIT_ROUTE,
              query: { arrangeTypeCode: row.arrangeTypeCode }
            })
          }
        },
        {
          type:'danger',
          permission: ['product:processcate:delete'],
          label: '删除',
          function({ row }) {
            deleteAttribute(row)
          }
        }
      ]
    },
    // {
    //   prop: 'setting',
    //   label: '操作',
    //   render: (h, { row }) => {
    //     return (
    //       <div class="space-x-2">
    //         <a
    //           v-hasPermi={[['product:processcate:edit']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.PROCESSCATE_EDIT_ROUTE,
    //               query: { arrangeTypeCode: row.arrangeTypeCode }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">编辑</span>
    //         </a>
    //         <span
    //           v-hasPermi={[['product:processcate:delete']]}
    //           class="text-red-500"
    //           onClick={() => deleteAttribute(row)}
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
    id: 'foundationProcesscate'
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

const { vCompute, wrapper } = useHeight({
  defaultHeight: '210px'
})
function handleAppendAttribute() {
  router.push({
    name: ROUTE_NAME_ENUM.PROCESSCATE_APPEND_ROUTE,
    query: { attrCateCode: queryForm.category[0] }
  })
}

function handleSelect(select) {
  selection.value = select
  console.log(selectionTable.value)
}

async function getProcesscateList(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await TemplateAPI.getTypeList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getProcesscateList()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的属性吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await TemplateAPI.deleteType(
      selection.value.map((i) => i.arrangeTypeCode)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getProcesscateList()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteAttribute({ arrangeTypeCode }) {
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
        const res = await TemplateAPI.deleteType([arrangeTypeCode])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getProcesscateList()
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
  await getProcesscateList()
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

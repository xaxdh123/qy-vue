<template>
  <el-container class="attribute-wrapper app-container">
    <el-aside class="override-aside">
      <Category
        :get-api="FormModeCategoryAPI.getCategoryList"
        :create-api="FormModeCategoryAPI.saveCategory"
        :delete-api="FormModeCategoryAPI.delMoldCategory"
        :update-api="FormModeCategoryAPI.upMoldCategory"
        :search-api="FormModeCategoryAPI.getCategoryList"
        get-cate="cateFormCode"
        code="cateFormCode"
        del-code="map"
        prefix="MC"
        :isflag="false"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div class="flex items-center justify-between title">
        <h2>计算模型</h2>
        <div v-hasPermi="['product:attribute:template']" class="text-primary" />
      </div>
      <div class="table-controls">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="listForm.conditions"
              clearable
              placeholder="名称/编码"
              @keydown.enter.prevent="init({ conditions: listForm.conditions })"
              @clear="init({ page: 1 })"
            />
          </el-form-item>

          <el-form-item>
            <el-button @click="init({ conditions: listForm.conditions })">
              查询
            </el-button>
            <el-button @click="funSynRegister()" type="primary">
              更新缓存
            </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              type="primary"
              @click="openAdd"
              v-hasPermi="['quotation:formCalculationModel:append']"
            >
              新增
            </el-button>
            <el-button
              style="margin-left: 8px"
              type="danger"
              @click="deleteList"
              v-hasPermi="['quotation:formCalculationModel:batchDelete']"
            >
              批量删除
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="multipleTableRef"
          :data="variables.tableData"
          style="width: 100%"
          border="true"
          height="640px"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column
            label="编码"
            property="formModelCode"
            show-overflow-tooltip
            ><template #default="{ row }">
              <span
                class="text-blue-600 underline detail"
                v-hasPermi="['quotation:formCalculationModel:detail']"
                @click="details(row)"
              >
                {{ row.formModelCode }}
              </span></template
            ></el-table-column
          >

          <el-table-column
            property="formModelName"
            label="名称"
            show-overflow-tooltip
          />

          <el-table-column property="curStatus" label="是否启用" width="120"
            ><template #default="{ row }">{{
              row.curStatus === 0 ? '启用' : '禁用'
            }}</template></el-table-column
          >
          <el-table-column
            property="formModelDescription"
            show-overflow-tooltip
            label="详细说明"
          />
          <el-table-column label="操作"
            ><template #default="{ row }"
              ><span
                class="text-primary"
                v-hasPermi="['quotation:formCalculationModel:copy']"
                @click="copy(row)"
                >复制</span
              ><span
                class="text-primary"
                v-hasPermi="['quotation:formCalculationModel:edit']"
                @click="edit(row)"
                >编辑</span
              ><span
                class="text-red-500"
                v-hasPermi="['quotation:formCalculationModel:delete']"
                @click="del(row)"
                >删除</span
              >
            </template>
          </el-table-column>
        </el-table>
        <pagination
          v-show="variables.total > 0"
          v-model:page="listForm.page"
          v-model:limit="listForm.pageSize"
          :total="variables.total"
          @pagination="init"
        />
      </div>
    </el-main>
  </el-container>
</template>

<script setup lang="jsx">
// hoook
import { useIndex, formModelCode } from './use-index'
import Category from '@/components/Category'
import TableItem from '@/components/TableItem'
import { provide } from 'vue'
import customInterval from '@/store/modules/customInterval'

const router = useRouter()
const updateTabel = function (value) {
  listForm.category = ''
  init()
}

provide('updateTabel', updateTabel)
const state = reactive({})
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const {
  variables,
  PriceFormCategoryAPI,
  getTableList,
  selectdel,
  listForm,
  RangeCategoryAPI,
  formSynchronousCache,
  FormModeCategoryAPI
} = useIndex(state, props)
// 表格 prop
const followTableTitle = [
  { type: 'selection', align: 'center', label: '选择', width: 40 },
  { prop: 'formModelCode', align: 'left', label: '编码' },
  { prop: 'formModelName', label: '名称' },

  // {
  //   prop: 'curStatus',
  //   label: '是否启用',
  //   render: (row) => (
  //         <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
  //   )
  // },
  // { prop: 'formDescription', label: '详细说明' },
  // <a v-hasPermi={[['product:attribute:detail']]} onClick={details(row) }>
  {
    prop: 'setting',
    label: '操作',

    render: (row) => {
      return (
        <div class="table-op">
          <a
            onClick={() => details(row)}
            v-hasPermi="['quotation:formCalculationModel:detail']"
          >
            <span class="text-primary">详情</span>
          </a>
          <a
            onClick={() => {
              copy(row)
            }}
            v-hasPermi="['quotation:formCalculationModel:copy']"
          >
            <span class="text-primary">复制</span>
          </a>
          <a
            onClick={() => {
              edit(row)
            }}
            v-hasPermi="['quotation:formCalculationModel:edit']"
          >
            <span class="text-primary">编辑</span>
          </a>
          <span
            class="text-red-500"
            onClick={() => deleteList([row])}
            v-hasPermi="['quotation:formCalculationModel:delete']"
          >
            删除
          </span>
        </div>
      )
    }
  }
]
const tableItemSelectionRef = ref(null)
const selectionTable = ref([])
const init = async (param) => {
  getTableList()
}
const funSynRegister = () => {
  formSynchronousCache()
}
const handleSelectionChange = (val) => {
  selectionTable.value = val
}
const handleCategoryChange = (val) => {
  listForm.category = val
  init()
}
const openAdd = () => {
  router.push({
    name: 'ModelsAppend',
    query: {
      cate: listForm.category
    }
  })
}

const deleteList = () => {
  selectdel(selectionTable.value)
}
const del = (row) => {
  selectdel([row])
}
const copy = (row) => {
  router.push({
    name: 'ModelsAppend',
    query: {
      code: row.formModelCode
    }
  })
}
const edit = (row) => {
  router.push({
    name: 'ModelseditAppend',
    query: {
      code: row.formModelCode
    }
  })
}

const details = (row) => {
  // formModelCode.value = row.formModelCode
  router.push({
    name: 'ModelsdetailsAppend',
    query: {
      code: row.formModelCode
    }
  })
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
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}

.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
.text-primary {
  margin-right: 5px;
  cursor: pointer;
}
.text-red-500 {
  cursor: pointer;
}
.detail {
  cursor: pointer;
}
.el-main {
  padding: 0;
  padding-left: 10px;
}
.app-container {
  padding: 0;
}
.title {
  height: 40px;
}
</style>

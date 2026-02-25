<template>
  <el-container class="attribute-wrapper app-container">
    <el-aside class="override-aside">
      <Category
        :get-api="RangeCategoryAPI.getRangeCategoryList"
        :create-api="RangeCategoryAPI.saveRangeCategory"
        :delete-api="RangeCategoryAPI.delRangeCategory"
        :update-api="RangeCategoryAPI.upRangeCategory"
        :search-api="RangeCategoryAPI.getRangeCategoryList"
        get-cate="rangeCateCode"
        code="rangeCateCode"
        del-code="code"
        prefix="RC"
        :isflag="false"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div class="flex items-center justify-between title">
        <h2>区间列表</h2>
      </div>
      <div class="table-controls">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="form.conditions"
              clearable
              placeholder="名称/编码"
              @keydown.enter.prevent="init({ conditions: form.conditions })"
              @clear="init({ page: 1 })"
            />
          </el-form-item>

          <el-form-item>
            <el-button @click="init({ conditions: form.conditions })">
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
              v-hasPermi="['quotation:customInterval:append']"
            >
              新增
            </el-button>
            <el-button
              style="margin-left: 8px"
              type="danger"
              @click="deleteList"
              v-hasPermi="['quotation:customInterval:batchDelete']"
            >
              批量删除
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        ref="multipleTableRef"
        :data="variables.tableData"
        style="width: 100%"
        border="true"
        height="640px"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="编码" property="rangeCode" show-overflow-tooltip
          ><template #default="{ row }">
            <span
              class="text-blue-600 underline detail"
              v-hasPermi="['quotation:customInterval:detail']"
              @click="details(row)"
            >
              {{ row.rangeCode }}
            </span></template
          ></el-table-column
        >

        <el-table-column
          property="rangeName"
          label="名称"
          show-overflow-tooltip
        />

        <el-table-column property="curStatus" label="是否启用" width="120"
          ><template #default="{ row }">{{
            row.curStatus === 0 ? '启用' : '禁用'
          }}</template></el-table-column
        >
        <el-table-column
          property="rangeDescription"
          label="详细说明"
          show-overflow-tooltip
        />
        <el-table-column label="操作"
          ><template #default="{ row }"
            ><span
              class="text-primary"
              v-hasPermi="['quotation:customInterval:copy']"
              @click="copy(row)"
              >复制</span
            ><span
              class="text-primary"
              v-hasPermi="['quotation:customInterval:edit']"
              @click="edit(row)"
              >编辑</span
            ><span
              class="text-red-500"
              v-hasPermi="['quotation:customInterval:delete']"
              @click="del(row)"
              >删除</span
            >
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="variables.total > 0"
        v-model:page="variables.page"
        v-model:limit="variables.pageSize"
        :total="variables.total"
        @pagination="init"
      />
    </el-main>
  </el-container>
</template>

<script setup lang="jsx">
// hoook
import { useIndex } from './use-index'
import Category from '@/components/Category'
import TableItem from '@/components/TableItem'
import { provide } from 'vue'
import customInterval from '@/store/modules/customInterval'

const router = useRouter()
const updateTabel = function (value) {
  form.category = ''
  init()
}
const code = ref(null)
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
  priceVariable,
  form,
  getTableList,
  selectdel,
  RangeCategoryAPI
} = useIndex(state, props)
// 表格 prop

const tableItemSelectionRef = ref(null)
const selectionTable = ref([])
const handleSelectionChange = (val) => {
  selectionTable.value = val
}
const init = async (param) => {
  getTableList()
}
const funSynRegister = () => {
  priceVariable()
}
const handleCategoryChange = (val) => {
  form.category = val
  init()
}
const openAdd = () => {
  router.push({
    name: 'CustomIntervalsAppend',
    query: {
      cate: form.category
    }
  })
}

const deleteList = () => {
  selectionTable.value
  selectdel(selectionTable.value)
}
const del = (row) => {
  selectdel([row])
}
const copy = (row) => {
  router.push({
    name: 'CustomIntervalsAppend',
    query: {
      code: row.rangeCode
    }
  })
}
const edit = (row) => {
  // customInterval().setRangeCode(row.rangeCode)
  router.push({
    name: 'EditCustomInterval',
    query: {
      code: row.rangeCode
    }
  })
}

const details = (row) => {
  router.push({
    path: 'detailsCustomIntervals',
    query: {
      code: row.rangeCode
    }
  })
}
init()
const getPrice = (row) => {
  router.push({ path: 'IntervalPricing', query: { code: row.rangeCode } })
}
</script>
<style scoped lang="scss">
.table-controls {
  height: 40px;
  .el-form {
    height: 40px;
  }
}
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
.table {
  width: calc(100% - 40px);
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

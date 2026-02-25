<template>
  <el-container class="attribute-wrapper app-container">
    <el-aside class="override-aside">
      <Category
        :get-api="PriceFormCategoryAPI.formCategoryList"
        :create-api="PriceFormCategoryAPI.saveFormCategory"
        :delete-api="PriceFormCategoryAPI.delFormCategory"
        :update-api="PriceFormCategoryAPI.upFormCategory"
        :search-api="PriceFormCategoryAPI.formCategoryList"
        get-cate="cateFormCode"
        code="cateFormCode"
        del-code="cateFormCode"
        prefix="FC"
        :isflag="false"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div class="flex items-center justify-between title">
        <h2>表单列表</h2>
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
              v-hasPermi="['quotation:form:append']"
            >
              新增
            </el-button>
            <el-button
              style="margin-left: 8px"
              type="danger"
              @click="deleteList"
              v-hasPermi="['quotation:form:batchDelete']"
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
            property="formCode"
            show-overflow-tooltip
            ><template #default="{ row }">
              <span
                class="text-blue-600 underline detail"
                v-hasPermi="['quotation:form:detail']"
                @click="details(row)"
              >
                {{ row.formCode }}
              </span></template
            ></el-table-column
          >

          <el-table-column
            property="formName"
            label="名称"
            show-overflow-tooltip
          />

          <el-table-column property="curStatus" label="是否启用" width="120"
            ><template #default="{ row }">{{
              row.curStatus === 0 ? '启用' : '禁用'
            }}</template></el-table-column
          >
          <el-table-column
            property="formDescription"
            show-overflow-tooltip
            label="详细说明"
          />
          <el-table-column label="操作"
            ><template #default="{ row }"
              ><span
                class="text-primary"
                v-hasPermi="['quotation:form:copy']"
                @click="copy(row)"
                >复制</span
              ><span
                class="text-primary"
                v-hasPermi="['quotation:form:edit']"
                @click="edit(row)"
                >编辑</span
              ><span
                class="text-red-500"
                v-hasPermi="['quotation:form:delete']"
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
import { useIndex } from './use-index'
import Category from '@/components/Category'
import TableItem from '@/components/TableItem'
import { provide } from 'vue'
import customInterval from '@/store/modules/customInterval'
import { ElMessage, ElMessageBox } from 'element-plus'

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
  PriceFormyAPI
} = useIndex(state, props)
// 表格 prop

const tableItemSelectionRef = ref(null)
const selectionTable = ref([])
const init = async (param) => {
  getTableList()
}
const funSynRegister = () => {
  formSynchronousCache()
}
const handleCategoryChange = (val) => {
  listForm.category = val
  init()
}
const openAdd = () => {
  router.push({
    name: 'FormAppend',
    query: {
      cate: listForm.category
    }
  })
}
const handleSelectionChange = (val) => {
  selectionTable.value = val
}
const deleteList = (row) => {
  selectdel(selectionTable.value)
}
const del = async (val) => {
  ElMessageBox({
    title: '删除表单',
    message: '确认要删除该表单吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const

        const res = await PriceFormyAPI.delForm([val.formCode])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getTableList()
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
const copy = (row) => {
  router.push({ name: 'FormAppend', query: { code: row.formCode } })
}
const edit = (row) => {
  router.push({ name: 'Editform', query: { code: row.formCode } })
}

const details = (row) => {
  router.push({ name: 'Detailsform', query: { code: row.formCode } })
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

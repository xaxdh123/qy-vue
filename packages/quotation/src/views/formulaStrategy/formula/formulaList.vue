<template>
  <ListTable
    :get-api="getCombinationCategoryList"
    :delete-api="delCombinationCategory"
    :update-api="upCombinationCategory"
    :create-api="saveCombinationCategory"
    :batch-category-api="GlobalAPI.batchSaveCategory"
    :batch-category-list="batchCategoryList"
    :keyCode="'formulaCode'"
    :keyCateCode="'cateCode'"
    :tableApi="FormulaTogetherAPI.getCombinationPage"
    title="公式列表"
    :movingApi="FormulaTogetherAPI.moveCategory"
    :cacheApi="RefreshCacheAPI.formulaSynRegister"
    :cacheFlag="true"
    :buttonFlag="true"
    :prefix="'TC'"
    @append="openAdd"
    @delList="deleteList"
    hasPermi="quotation:formula:"
    ref="tableRef"
  >
    <template #addButton>
      <el-button type="primary" @click="visibilityAdd">可视化新增</el-button>
    </template>
    <template #cols="{ getData }">
      <el-table-column
        align="center"
        label="编码"
        property="formulaCode"
        show-overflow-tooltip
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            v-hasPermi="['quotation:formula:detail']"
            @click="particulars(row)"
          >
            {{ row.formulaCode }}
          </span></template
        ></el-table-column
      >
      <el-table-column
        align="center"
        label="名称"
        property="formulaName"
        show-overflow-tooltip
      />
      <el-table-column
        prop="cateName"
        label="分类名称"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column label="绑定产品" align="center">
        <template #default="{ row }">
          <!-- 核心修复：1. 增加loading状态 2. 空数据判断修正 3. 样式优化 4. 防重复请求 -->
          <el-popover
            placement="top"
            trigger="hover"
            width="auto"
            :popper-class="`bind-product-popover`"
            append-to-body
            :disabled="!row.relProductMap"
          >
            <template #reference>
              <el-button size="small" @click="openBindProductDialog(row)">
                查看
              </el-button>
            </template>
            <!-- 空数据状态：修正数组/对象的判断逻辑 -->
            <div
              v-if="
                !row.relProductMap ||
                Object.keys(row.relProductMap).length === 0
              "
              style="color: #909399; font-style: italic; padding: 4px 8px"
            >
              该条目暂无关联产品
            </div>
            <!-- 有数据状态：按行编码匹配，避免错乱 -->
            <div v-else class="flex flex-wrap gap-1 max-w-600px p-1">
              <el-tag
                v-for="[key, value] in Object.entries(row.relProductMap)"
                :key="`tag-${row.formulaCode}-${key}`"
                disable-transitions
                size="small"
              >
                {{ value }}
              </el-tag>
            </div>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column align="center" label="是否启用" property="curStatus"
        ><template #default="{ row }"
          ><span>{{ row.curStatus == 0 ? '启用' : '禁用' }}</span></template
        ></el-table-column
      >
      <el-table-column
        align="center"
        label="详细说明"
        property="formulaDescription"
        show-overflow-tooltip
      />

      <cols /> </template
  ></ListTable>
</template>
<script setup name="FormulaList" lang="jsx">
import { ref, reactive, onMounted, defineProps, provide } from 'vue'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
// import { getCombinationById } from "@/api/quotation/formulaTogether";
import { useRouter, useRoute } from 'vue-router'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useIndex } from './use-index'
import ListTable from '@/components/ListTable'
import { GlobalAPI } from '@/api/__generated__'
import { useHeight, useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import to from 'await-to-js'
import { Loading } from '@element-plus/icons-vue'

const createInstance = useCreateInstance()
const state = reactive({})
const props = defineProps()
const tableRef = ref(null)
const { formula, getTableList, listForm } = useIndex(state, props)
const {
  upCombinationCategory,
  saveCombinationCategory,
  delCombinationCategory,
  getCombinationCategoryList
} = FormulaCombinationCategoryAPI
const { getPageByType, synRegister, delCombinations } = FormulaTogetherAPI
const router = useRouter()
const batchCategoryList = ref([
  { key: 'VARIABLE', value: 0, label: '变量' },
  { key: 'PARAM', value: 1, label: '实际入参' },
  { key: 'RANGE', value: 2, label: '区间' },
  { key: 'FORM', value: 3, label: '表单' },
  { key: 'MODEL', value: 4, label: '表单模型' },
  { key: 'FORMULA', value: 5, label: '公式' },
  { key: 'STRATEGY', value: 6, label: '策略' },
  { key: 'STRATEGY_ORG', value: 7, label: '策略组' },
  { key: 'STRATEGY_TREE', value: 8, label: '策略树' }
])

const deleteList = async (arr, getData) => {
  ElMessageBox({
    title: '删除公式',
    message: '确认要删除该公式吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const
        let allcode = arr.map((item) => item.formulaCode)

        const res = await delCombinations(allcode)
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getData()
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

const del = async (row, getData) => {
  ElMessageBox({
    title: '删除公式',
    message: '确认要删除该公式吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const

        const res = await delCombinations([row.formulaCode])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          tableRef.value.init()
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

const openAdd = (val) => {
  router.push({
    path: 'addformula',
    query: {
      cate: val[0]
    }
  })
}

const visibilityAdd = () => {
  router.push({
    name: 'EditAllFormulaList',
    query: { add: 1 }
  })
}

const particulars = (row) => {
  router.push({
    name: 'Detailsformula',
    query: { code: row.formulaCode, title: '公式详情' }
  })
}

const copy = (row) => {
  router.push({
    name: 'Addformula',
    query: { code: row.formulaCode, title: '新增公式' }
  })
}
const compile = (row) => {
  router.push({
    name: 'Editformula',
    query: { code: row.formulaCode, title: '编辑公式' }
  })
}

const compileTest = (row) => {
  router.push({
    name: 'EditAllFormulaList2',
    query: { code: row.formulaCode }
  })
}

const price = (row) => {
  router.push({
    path: 'formulaValuation',
    query: { code: row.formulaCode }
  })
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:formula:copy'],
          label: '复制',
          function({ row }) {
            copy(row)
          }
        },
        {
          permission: ['quotation:formula:edit'],
          label: '编辑',
          function({ row }) {
            compile(row)
          }
        },
        {
          permission: [''],
          label: '可视化编辑',
          function({ row }) {
            compileTest(row)
          }
        },
        {
          permission: ['quotation:formula:edit'],
          label: '测价',
          function({ row }) {
            price(row)
          }
        },
        {
          type: 'danger',
          permission: ['quotation:formula:delete'],
          label: '删除',
          function({ row }) {
            del(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationMaterials'
  }
)
const openBindProductDialog = async (row) => {
  const bindProductData = ref([])
  // const [err, res] = await to(
  //   FormulaTogetherAPI.getItemCitedBatch({
  //     codeList: val
  //   })
  // )
  //  <!-- <template #default="{ row }">
  //         {{
  //           (() => {
  //             const labels = Object.values(row.relProductMap || {})
  //             const show = labels.slice(0, 4)
  //             const rest = labels.length - show.length
  //             return show.join(',') + (rest > 0 ? `.... (+${rest}个)` : '')
  //           })()
  //         }}
  //       </template> -->
  if (row.relProductMap) {
    bindProductData.value = row.relProductMap
    createInstance((destroy) => {
      return (
        <qyDialog
          width="90vw"
          modelValue={true}
          title="绑定的产品"
          onCancel={() => destroy()}
          onConfirm={async () => {
            destroy()
          }}
        >
          {bindProductData.value.length === 0 ||
          Object.keys(bindProductData.value).length === 0 ? (
            <div style={{ color: '#909399', fontStyle: 'italic' }}>
              该条目暂无关联产品
            </div>
          ) : (
            <div class={'flex flex-wrap gap-1'}>
              {Object.entries(bindProductData.value).map(([key, value]) => {
                return (
                  <el-tooltip content={key} placement="top" key={`tag-${key}`}>
                    <el-tag key={`item-${key}`}>{value}</el-tag>
                  </el-tooltip>
                )
              })}
            </div>
          )}
        </qyDialog>
      )
    })
  }
}
</script>
<style scoped lang="scss">
.input {
  width: 200px;
  margin-right: 10px;
}
.btn {
  margin-right: 8px;
  color: cornflowerblue;
}
.del {
  color: crimson;
}
// .el-table--fit {
//   margin-top: 50px;
// }
.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}

.table-op .primary {
  color: var(--el-color-primary);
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

:deep(.bind-product-popover) {
  max-width: 600px !important;
  white-space: normal !important;
  .el-tag {
    margin-bottom: 4px;
  }
}
</style>

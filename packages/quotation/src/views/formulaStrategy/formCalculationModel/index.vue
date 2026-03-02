<template>
  <ListTable
    :get-api="FormModeCategoryAPI.getCategoryList"
    :delete-api="FormModeCategoryAPI.delMoldCategory"
    :update-api="FormModeCategoryAPI.upMoldCategory"
    :create-api="FormModeCategoryAPI.saveCategory"
    :batch-category-api="GlobalAPI.batchSaveCategory"
    :batch-category-list="batchCategoryList"
    :keyCode="'formModelCode'"
    :keyCateCode="'cateFormCode'"
    :tableApi="FormModeAPI.getFormModelPage"
    title="计算模型"
    :movingApi="FormModeAPI.moveCategory"
    :cacheApi="RefreshCacheAPI.modelSynRegister"
    :cacheFlag="true"
    :buttonFlag="true"
    :prefix="'MC'"
    @append="openAdd"
    @delList="deleteList"
    hasPermi="quotation:formCalculationModel:"
    ref="tableRef"
    ><template #cols="{ getData }">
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
      <el-table-column prop="cateName" label="分类名称" show-overflow-tooltip />
      <el-table-column align="center" label="绑定的产品" width="100">
        <template #default="{ row }">
          <!-- 核心修复：1. 增加loading状态 2. 空数据判断修正 3. 样式优化 4. 防重复请求 -->
          <el-popover
            placement="top"
            trigger="hover"
            width="auto"
            :popper-class="`bind-product-popover`"
            append-to-body
            :disabled="!row.formModelCode"
            @before-show="() => loadBindProductData(row.formModelCode)"
          >
            <template #reference>
              <el-button
                size="small"
                @click="openBindProductDialog(row.formModelCode)"
              >
                查看
              </el-button>
            </template>
            <!-- 加载中状态 -->
            <div
              v-if="currentLoadingCode.value === row.formModelCode"
              class="flex justify-center py-2"
            >
              <el-icon size="16"><Loading /></el-icon>
            </div>
            <!-- 空数据状态：修正数组/对象的判断逻辑 -->
            <div
              v-else-if="
                !currentBindProductData[row.formModelCode] ||
                Object.keys(currentBindProductData[row.formModelCode])
                  .length === 0
              "
              style="color: #909399; font-style: italic; padding: 4px 8px"
            >
              该条目暂无关联产品
            </div>
            <!-- 有数据状态：按行编码匹配，避免错乱 -->
            <div v-else class="flex flex-wrap gap-1 max-w-600px p-1">
              <el-tag
                v-for="[key, value] in Object.entries(
                  currentBindProductData[row.formModelCode]
                )"
                :key="`tag-${row.formModelCode}-${key}`"
                disable-transitions
                size="small"
              >
                {{ value }}
              </el-tag>
            </div>
          </el-popover>
        </template>
      </el-table-column>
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
      <cols /> </template
  ></ListTable>
</template>

<script setup lang="jsx" name="ModelsList">
// hoook

import { useIndex, formModelCode } from './use-index'
import ListTable from '@/components/ListTable'
import { provide } from 'vue'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import { useHeight, useCol } from '@qiyin/hooks'
import { GlobalAPI } from '@/api/__generated__'
import { useCreateInstance } from '@qiyin/hooks'
import { FormulaTogetherAPI } from '@/api/__generated__'
import qyDialog from '@qiyin/components/qyDialog'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'

const router = useRouter()
const createInstance = useCreateInstance()
const tableRef = ref(null)
const state = reactive({})
const currentBindProductData = ref({})
const currentLoadingCode = ref('')
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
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
const {
  variables,
  PriceFormCategoryAPI,
  getTableList,
  selectdel,
  listForm,
  RangeCategoryAPI,
  formSynchronousCache,
  FormModeCategoryAPI,
  FormModeAPI
} = useIndex(state, props)
// 表格 prop

const openAdd = (val) => {
  router.push({
    name: 'ModelsAppend',
    query: {
      cate: val[0] || val
    }
  })
}

const deleteList = (arr, getData) => {
  selectdel(arr, getData)
}
const del = (row, getData) => {
  selectdel([row], tableRef.value.init)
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
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:formCalculationModel:copy'],
          label: '复制',
          function({ row }) {
            copy(row)
          }
        },
        {
          permission: ['quotation:formCalculationModel:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },
        {
          type: 'danger',
          permission: ['quotation:formCalculationModel:delete'],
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
const loadBindProductData = async (code) => {
  if (!code) return
  // 防重复请求：同一编码正在加载/已加载，直接返回
  if (currentLoadingCode.value === code || currentBindProductData.value[code]) {
    return
  }
  currentLoadingCode.value = code // 标记正在加载
  const [err, res] = await to(
    FormulaTogetherAPI.getItemCitedBatch({
      codeList: code
    })
  )
  currentLoadingCode.value = '' // 取消加载标记
  if (!err && res.data) {
    // 按编码缓存数据，key为模型编码，value为接口返回的绑定产品对象
    currentBindProductData.value[code] = res.data[code] || {}
  } else {
    // 接口失败时，初始化空对象，避免重复请求
    currentBindProductData.value[code] = {}
    ElMessage.warning('加载绑定产品失败，请稍后再试')
  }
}

const openBindProductDialog = async (val) => {
  const bindProductData = ref([])
  const [err, res] = await to(
    FormulaTogetherAPI.getItemCitedBatch({
      codeList: val
    })
  )
  if (!err) {
    bindProductData.value = res.data[val]
    console.log('bindProductData', bindProductData.value)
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

:deep(.bind-product-popover) {
  max-width: 600px !important;
  white-space: normal !important;
  .el-tag {
    margin-bottom: 4px;
  }
}
</style>

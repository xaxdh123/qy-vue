<template>
  <ListTable
    :get-api="PriceVariableCategoryAPI.variableCategoryList"
    :delete-api="PriceVariableCategoryAPI.delVariableCategory"
    :update-api="PriceVariableCategoryAPI.upVariableCategory"
    :create-api="PriceVariableCategoryAPI.savaVariableCategory"
    :batch-category-api="GlobalAPI.batchSaveCategory"
    :batch-category-list="batchCategoryList"
    :keyCode="'publicVariableCode'"
    :keyCateCode="'cateVariableCode'"
    :tableApi="PriceVariableAPI.getVariablePage"
    title="公共变量"
    :movingApi="PriceVariableAPI.moveCategory"
    :cacheApi="RefreshCacheAPI.variableSynRegister"
    :cacheFlag="true"
    :buttonFlag="true"
    :prefix="'VC'"
    @append="openAdd"
    @delList="deleteList"
    hasPermi="quotation:commonVariable:"
    ref="tableRef"
    ><template #cols="{ getData }">
      <el-table-column label="编码" show-overflow-tooltip
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            v-hasPermi="['quotation:commonVariable:detail']"
            @click="details(row)"
          >
            {{ row.publicVariableCode }}
          </span></template
        ></el-table-column
      >

      <el-table-column
        property="publicVariableName"
        label="名称"
        show-overflow-tooltip
        align="center"
      />
      <el-table-column
        property="cateName"
        label="分类名称"
        show-overflow-tooltip
        align="center"
      />
      <el-table-column
        property="publicVariableRealValue"
        label="变量值"
        align="center"
        ><template #default="{ row }">
          <div class="num">
            <span v-if="!row.flag">{{ row.publicVariableRealValue }}</span>
            <el-input
              v-model="row.publicVariableRealValue"
              class="RealValue"
              v-else
              autofocus
              type="text"
              min="0"
              ref="RealValue"
              :controls="false"
              @blur="closeInput(row)"
              @input="saveNumber(row)"
            />
            <div v-if="!row.flag" class="symbol">
              <el-button
                :icon="Edit"
                circle
                text
                @click="openInput(row)"
                v-hasPermi="['quotation:commonVariable:edit']"
              />
            </div>
            <div v-else class="symbol">
              <el-button
                :icon="Check"
                circle
                size="small"
                text
                class="ml-1"
                @click="updateValue(row, getData)"
                @mouseenter="upFlag = true"
                @mouseleave="upFlag = false"
              />
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="绑定的产品" width="100">
        <template #default="{ row }">
          <!-- 核心修复：1. 增加loading状态 2. 空数据判断修正 3. 样式优化 4. 防重复请求 -->
          <el-popover
            placement="top"
            trigger="hover"
            width="auto"
            :popper-class="`bind-product-popover`"
            append-to-body
            :disabled="!row.publicVariableCode"
            @before-show="() => loadBindProductData(row.publicVariableCode)"
          >
            <template #reference>
              <el-button
                size="small"
                @click="openBindProductDialog(row.publicVariableCode)"
              >
                查看
              </el-button>
            </template>
            <!-- 加载中状态 -->
            <div
              v-if="currentLoadingCode.value === row.publicVariableCode"
              class="flex justify-center py-2"
            >
              <el-icon size="16"><Loading /></el-icon>
            </div>
            <!-- 空数据状态：修正数组/对象的判断逻辑 -->
            <div
              v-else-if="
                !currentBindProductData[row.publicVariableCode] ||
                Object.keys(currentBindProductData[row.publicVariableCode])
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
                  currentBindProductData[row.publicVariableCode]
                )"
                :key="`tag-${row.publicVariableCode}-${key}`"
                disable-transitions
                size="small"
              >
                {{ value }}
              </el-tag>
            </div>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        property="curStatus"
        align="center"
        label="是否启用"
        width="120"
        ><template #default="{ row }">{{
          row.curStatus === 0 ? '启用' : '禁用'
        }}</template></el-table-column
      >
      <el-table-column
        property="variableDescription"
        show-overflow-tooltip
        label="详细说明"
        align="center"
      />

      <cols /> </template
  ></ListTable>
</template>

<script setup name="CommonVariablelist" lang="jsx">
// hoook
import { useIndex } from './use-index'
import { nextTick, provide } from 'vue'
import ListTable from '@/components/ListTable'
import { useRouter } from 'vue-router'
import { Edit, Check, Loading } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PriceVariableAPI from '@/api/__generated__/PriceVariable'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import { useHeight, useCol } from '@qiyin/hooks'
import { GlobalAPI } from '@/api/__generated__'
import { useCreateInstance } from '@qiyin/hooks'
import { FormulaTogetherAPI } from '@/api/__generated__'
import qyDialog from '@qiyin/components/qyDialog'
import to from 'await-to-js'

const router = useRouter()
const createInstance = useCreateInstance()
const state = reactive({})
const currentBindProductData = ref({})
const currentLoadingCode = ref('')
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const {
  variables,
  PriceVariableCategoryAPI,
  priceVariable,
  form,
  getTableList,
  selectform,
  selectdel,
  CommonVariableAPI
} = useIndex(state, props)
// 表格 prop
const RealValue = ref(null)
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
const upFlag = ref(false)
const tableRef = ref(null)
const openAdd = (val) => {
  router.push({
    name: 'CommonVariableAppend',
    query: {
      cate: val[0]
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
          permission: ['quotation:commonVariable:copy'],
          label: '复制',
          function({ row }) {
            copy(row)
          }
        },
        {
          permission: ['quotation:commonVariable:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },
        {
          type: 'danger',
          permission: ['quotation:commonVariable:delete'],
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
const del = (row) => {
  let arr = []
  arr.push(row)
  selectdel(arr, tableRef.value.init)
}
const deleteList = (arr, getData) => {
  selectdel(arr, getData)
}
const copy = (row) => {
  const newForm = Object.assign({}, selectform, row)
  router.push({
    name: 'CommonVariableAppend',
    query: {
      row: JSON.stringify(newForm)
    }
  })
}
const edit = (row) => {
  const newForm = Object.assign({}, selectform, row)
  router.push({
    name: 'EditCommonVariableAppend',
    query: {
      row: JSON.stringify(newForm)
    }
  })
}

const details = (row) => {
  const newForm = Object.assign({}, selectform, row)
  router.push({
    name: 'DetailsVariableAppend',
    query: {
      row: JSON.stringify(newForm)
    }
  })
}

const updateValue = async (row, getData) => {
  row.flag = false

  const data = await CommonVariableAPI.upVariable(row)
  if (data.code == 200) {
    ElMessage({
      message: '修改变量值成功',
      type: 'success'
    })
  }
  getData()
}
const openInput = (row) => {
  row.flag = true
  nextTick(() => {
    RealValue.value.focus()
  })

  // input.value.focus();
}
const saveNumber = (row) => {
  row.publicVariableRealValue = row.publicVariableRealValue.replace(
    /[^\d.-]/g,
    ''
  )
}
const closeInput = (val) => {
  if (!upFlag.value) {
    val.flag = false
  }
}

const loadBindProductData = async (code) => {
  if (!code) return
  // 防重复请求：同一编码正在加载/已加载，直接返回
  if (currentLoadingCode.value === code || currentBindProductData.value[code]) {
    return
  }
  currentLoadingCode.value = code // 标记正在加载
  const [err, res] = await to(
    FormulaTogetherAPI.getItemCitedBatch({ codeList: code })
  )
  currentLoadingCode.value = '' // 取消加载标记
  if (!err && res.data) {
    // 按编码缓存数据，key为变量编码，value为接口返回的绑定产品对象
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
<style scoped lang="scss">
.table-controls {
  height: 40px;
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

.node-icon-wrapper > * {
  margin-left: 4px;
}

.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>
<style lang="scss" scoped>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}

.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
.tableBox {
  width: 100%;
}
.table {
  width: 100%;
  flex-grow: 1;
}
.text-primary {
  margin-right: 5px;
  cursor: pointer;
}
.text-red-500 {
  cursor: pointer;
}
.button {
  background-color: #fff;
  color: #000;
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
.num {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  .symbol {
    // position: absolute;
    // top: 0;
    // right: 22px;
    // width: 20px;
    // height: 20px;
  }
  span {
    display: inline-block;
  }
}
.RealValue {
  width: 180px;
}
:deep(.cate) {
  width: 200px;
  margin-bottom: 30px;
  margin-left: 24px;
}

:deep(.bind-product-popover) {
  max-width: 600px !important; // 限制最大宽度，避免撑破
  white-space: normal !important; // 允许标签换行
  .el-tag {
    margin-bottom: 4px; // 标签换行后加间距，更美观
  }
}
</style>

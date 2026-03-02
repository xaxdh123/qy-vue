<template>
  <ListTable
    :get-api="GroupCategoryAPI.getCategoryList"
    :delete-api="GroupCategoryAPI.delCategory"
    :update-api="GroupCategoryAPI.upCategory"
    :create-api="GroupCategoryAPI.saveCategory"
    :batch-category-api="GlobalAPI.batchSaveCategory"
    :batch-category-list="batchCategoryList"
    :keyCode="'inputParamGroupCode'"
    :keyCateCode="'cateCode'"
    :tableApi="ParamGroupAPI.getParamGroups"
    title="实际入参"
    :movingApi="ParamGroupAPI.moveCategory"
    :cacheApi="RefreshCacheAPI.inputParamSynRegister"
    :cacheFlag="true"
    :buttonFlag="true"
    :prefix="'GC'"
    @append="handleAppendFormula"
    @delList="deleteList"
    hasPermi="quotation:actualInput:"
    ref="tableList"
    ><template #cols="{ getData }">
      <el-table-column
        prop="inputParamGroupCode"
        label="编码"
        show-overflow-tooltip
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            v-hasPermi="['quotation:actualInput:detail']"
            @click="details(row)"
          >
            {{ row.inputParamGroupCode }}
          </span></template
        ></el-table-column
      >
      <el-table-column
        prop="inputParamGroupName"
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
            :disabled="!row.inputParamGroupCode"
            @before-show="() => loadBindProductData(row.inputParamGroupCode)"
          >
            <template #reference>
              <el-button
                size="small"
                @click="openBindProductDialog(row.inputParamGroupCode)"
              >
                查看
              </el-button>
            </template>
            <!-- 加载中状态 -->
            <div
              v-if="currentLoadingCode.value === row.inputParamGroupCode"
              class="flex justify-center py-2"
            >
              <el-icon size="16"><Loading /></el-icon>
            </div>
            <!-- 空数据状态：修正数组/对象的判断逻辑 -->
            <div
              v-else-if="
                !currentBindProductData[row.inputParamGroupCode] ||
                Object.keys(currentBindProductData[row.inputParamGroupCode])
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
                  currentBindProductData[row.inputParamGroupCode]
                )"
                :key="`tag-${row.inputParamGroupCode}-${key}`"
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
        prop="inputParamGroupDescription"
        label="说明"
        show-overflow-tooltip
      />

      <cols /> </template
  ></ListTable>
</template>

<script setup name="ActualInputList" lang="jsx">
import { ParamGroupAPI, GlobalAPI, GroupCategoryAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import ListTable from '@/components/ListTable'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import qyDialog from '@qiyin/components/qyDialog'
import { FormulaTogetherAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { useCreateInstance } from '@qiyin/hooks'
import { Loading } from '@element-plus/icons-vue'

// import associatedRole from './associatedRole'
import { useHeight, useCol } from '@qiyin/hooks'
const loading = ref(false)
const dialogOpen = ref(false)
const editData = ref({})
const router = useRouter()
const tableList = ref(null)
const createInstance = useCreateInstance()
const currentBindProductData = ref({})
const currentLoadingCode = ref('')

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

async function deleteList(arr, getData) {
  ElMessageBox.confirm('确定批量删除选中的实际入参吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ParamGroupAPI.delParamGroup(
      arr.map((i) => i.inputParamGroupCode)
    )
    ElMessage.success('批量删除成功')
    getData()
    loading.value = false
  })
}

function deleteCraftHandler(row) {
  ElMessageBox({
    title: '删除实际入参',
    message: '确认要删除该实际入参吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'

        const res = await ParamGroupAPI.delParamGroup([row.inputParamGroupCode])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        tableList.value.init()
        done()
      } else {
        done()
      }
    }
  })
}

function handleAppendFormula(val) {
  router.push({
    name: 'ActualInputAppend',
    query: {
      cate: val[0]
    }
  })
}

function edit(row) {
  editData.value = JSON.parse(JSON.stringify(row))
  dialogOpen.value = true
}
const details = (row) => {
  router.push({
    name: 'ActualInputDetail',
    query: {
      code: row.inputParamGroupCode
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
          permission: ['quotation:actualInput:copy'],
          label: '复制',
          function({ row }) {
            router.push({
              name: 'ActualInputAppend',
              query: { code: row.inputParamGroupCode }
            })
          }
        },
        {
          permission: ['quotation:actualInput:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: 'ActualInputEdit',
              query: { code: row.inputParamGroupCode }
            })
          }
        },
        {
          type: 'danger',
          permission: ['quotation:actualInput:delete'],
          label: '删除',
          function({ row }) {
            deleteCraftHandler(row)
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
    // 按编码缓存数据，key为实际入参编码，value为接口返回的绑定产品对象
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
.detail {
  cursor: pointer;
}
.cate {
  width: 200px;
  margin-bottom: 30px;
  margin-left: 24px;
}

:deep(.bind-product-popover) {
  max-width: 600px !important;
  white-space: normal !important;
  .el-tag {
    margin-bottom: 4px;
  }
}
</style>

<template>
  <div>
    <ListTable
      :get-api="PriceFormCategoryAPI.formCategoryList"
      :delete-api="PriceFormCategoryAPI.delFormCategory"
      :update-api="PriceFormCategoryAPI.upFormCategory"
      :create-api="PriceFormCategoryAPI.saveFormCategory"
      :batch-category-api="GlobalAPI.batchSaveCategory"
      :batch-category-list="batchCategoryList"
      :keyCode="'formCode'"
      :keyCateCode="'cateFormCode'"
      :tableApi="PriceFormAPI.getFormPage"
      title="表单列表"
      :movingApi="PriceFormAPI.moveCategory"
      :cacheApi="RefreshCacheAPI.formSynRegister"
      :cacheFlag="true"
      :buttonFlag="true"
      :prefix="'FC'"
      @append="openAdd"
      @delList="deleteList"
      hasPermi="quotation:form:"
      ref="tableRef"
      ><template #cols="{ getData }">
        <el-table-column label="编码" property="formCode" show-overflow-tooltip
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
          show-overflow-tooltip
          label="表单名称"
        />
        <el-table-column property="formResultType" label="表单类型"
          ><template #default="{ row }">
            <span>{{ changeType(row.formResultType) }}</span></template
          ></el-table-column
        >
        <el-table-column align="center" label="绑定的产品" width="100">
          <template #default="{ row }">
            <!-- 核心修复：1. 增加loading状态 2. 空数据判断修正 3. 样式优化 4. 防重复请求 -->
            <el-popover
              placement="top"
              trigger="hover"
              width="auto"
              :popper-class="`bind-product-popover`"
              append-to-body
              :disabled="!row.formCode"
              @before-show="() => loadBindProductData(row.formCode)"
            >
              <template #reference>
                <el-button
                  size="small"
                  @click="openBindProductDialog(row.formCode)"
                >
                  查看
                </el-button>
              </template>
              <!-- 加载中状态 -->
              <div
                v-if="currentLoadingCode.value === row.formCode"
                class="flex justify-center py-2"
              >
                <el-icon size="16"><Loading /></el-icon>
              </div>
              <!-- 空数据状态：修正数组/对象的判断逻辑 -->
              <div
                v-else-if="
                  !currentBindProductData[row.formCode] ||
                  Object.keys(currentBindProductData[row.formCode]).length === 0
                "
                style="color: #909399; font-style: italic; padding: 4px 8px"
              >
                该条目暂无关联产品
              </div>
              <!-- 有数据状态：按行编码匹配，避免错乱 -->
              <div v-else class="flex flex-wrap gap-1 max-w-600px p-1">
                <el-tag
                  v-for="[key, value] in Object.entries(
                    currentBindProductData[row.formCode]
                  )"
                  :key="`tag-${row.formCode}-${key}`"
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
          property="formDescription"
          show-overflow-tooltip
          label="详细说明"
        />
        <cols /> </template
    ></ListTable>
    <el-dialog
      :model-value="showChartRow"
      @closed="showChartRow = null"
      destroy-on-close
      title="折线图"
      width="1000px"
      align-center
      append-to-body
      draggable
      z-index="2000"
    >
      <chart :formula="showChartRow" />
    </el-dialog>
  </div>
</template>

<script setup lang="jsx" name="FormList">
// hoook
import { useIndex } from './use-index'
import { provide } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ListTable from '@/components/ListTable'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import chart from './chart.vue'
import { useHeight, useCol } from '@qiyin/hooks'
import { GlobalAPI } from '@/api/__generated__'
import { useCreateInstance } from '@qiyin/hooks'
import { FormulaTogetherAPI } from '@/api/__generated__'
import qyDialog from '@qiyin/components/qyDialog'
import to from 'await-to-js'
import { Loading } from '@element-plus/icons-vue'

const createInstance = useCreateInstance()
const router = useRouter()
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
const showChartRow = ref()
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
  PriceFormAPI,
  queryData,
  form,
  getFormTypeList,
  TypeList
} = useIndex(state, props)
// 表格 prop

const openAdd = (val) => {
  router.push({
    name: 'FormAppend',
    query: {
      cate: val[0]
    }
  })
}

const deleteList = (arr, getData) => {
  selectdel(arr, getData)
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

        const [err, res] = await to(PriceFormAPI.delForm([val.formCode]))
        if (err) {
          console.log('err', err.message.includes('存在关联的工艺或材质'))
          ElMessageBox({
            title: '删除确认',
            message: err.message,
            type: 'warning',
            showCancelButton: true,
            confirmButtonText: '确认删除',
            cancelButtonText: '取消',
            beforeClose: async (secondAction, secondInstance, secondDone) => {
              if (secondAction === 'confirm') {
                secondInstance.confirmButtonLoading = true
                secondInstance.confirmButtonText = '删除中...'

                // 调用强制删除接口（需要根据实际API调整）
                const forceRes = await PriceFormAPI.delFormConfirm([
                  val.formCode
                ])
                if (forceRes.code === 200) {
                  secondInstance.confirmButtonLoading = false
                  ElMessage.success('删除成功')
                  tableRef.value.init()
                  secondDone()
                  done()
                } else {
                  ElMessage.error(forceRes.msg)
                  secondInstance.confirmButtonLoading = false
                }
              } else {
                secondDone()
              }
            }
          })
        } else {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          tableRef.value.init()
          done()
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
const openChart = async (row) => {
  if (
    row.formResultType !== 'GC_FORM_ASC' &&
    row.formResultType !== 'GC_FORM_DES'
  )
    return ElMessage.error('该类型没有折线图')
  const { tableheader, table } = await queryData(row.formCode)
  let flag = true
  form.xAxis = []
  form.yAxis = []
  table.map((item) => {
    item.productOriginMaterialSkuAttrValues.map((item2) => {
      if (item2.attrCode == form.formMatchCode) {
        let num = Number(item2.attrLimitDevelopValue)
        form.xAxis.push(num)
        if (isNaN(num)) {
          flag = false
        }
      }

      form.formModifyCode.map((item3) => {
        if (item3 == item2.attrCode) {
          let num2 = Number(item2.attrLimitDevelopValue)

          if (isNaN(num2)) {
            flag = false
          }
        }
      })
    })
  })

  if (!flag) return ElMessage.error('匹配值和结果项的值必须是数字')
  form.table = table
  form.formModifyCode.map((item) => {
    let arr = []
    form.table.map((item2) => {
      item2.productOriginMaterialSkuAttrValues.map((item3) => {
        if (item == item3.attrCode) {
          arr.push(Number(item3.attrLimitDevelopValue))
        }
      })
    })
    form.yAxis.push(arr)
  })

  showChartRow.value = form
}
const changeType = (val) => {
  let str = ''
  TypeList.value.map((item) => {
    if (item.globalKey == val) {
      str = item.globalValue
    }
  })
  return str
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:form:copy'],
          label: '复制',
          function({ row }) {
            copy(row)
          }
        },
        {
          permission: ['quotation:form:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },
        {
          permission: ['quotation:form:edit'],
          label: '折线图',
          function({ row }) {
            openChart(row)
          }
        },
        {
          type: 'danger',
          permission: ['quotation:form:delete'],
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
    // 按编码缓存数据，key为表单编码，value为接口返回的绑定产品对象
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

getFormTypeList()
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

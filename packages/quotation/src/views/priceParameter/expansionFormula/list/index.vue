<template>
  <ListTable
    :get-api="FormulaWidgetCategoryAPI.getExpansionCategoryList"
    :delete-api="FormulaWidgetCategoryAPI.delCateGory"
    :update-api="FormulaWidgetCategoryAPI.upCateGory"
    :create-api="FormulaWidgetCategoryAPI.saveCateGory"
    :keyCode="'expansionFormulaCode'"
    :keyCateCode="'expansionFormulaCateCode'"
    :tableApi="ExpansionFormulaWidgetAPI.expansionFormulaPage"
    title="展开公式"
    :movingApi="ExpansionFormulaWidgetAPI.moveCategory"
    :buttonFlag="true"
    :prefix="'WC'"
    @append="openAdd"
    @delList="deleteList"
    hasPermi="quotation:expansionFormula:"
    ref="tableRef"
    ><template #cols="{ getData }">
      <el-table-column
        prop="expansionFormulaCode"
        label="编码"
        show-overflow-tooltip
        ><template #default="{ row }">
          <router-link
            :to="{
              name: 'ExpansionFormulaDetail',
              query: { code: row.expansionFormulaCode }
            }"
          >
            <span
              class="text-blue-600 underline detail"
              v-hasPermi="['quotation:expansionFormula:detail']"
              @click="particulars(row)"
            >
              {{ row.expansionFormulaCode }}
            </span>
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="expansionFormulaName"
        label="名称"
        show-overflow-tooltip
      />
      <el-table-column prop="cateName" label="分类名称" show-overflow-tooltip />
      <el-table-column label="绑定产品" align="center">
        <template #default="{ row }">
          <!-- 核心修复：1. 增加loading状态 2. 空数据判断修正 3. 样式优化 4. 防重复请求 -->
          <el-popover
            placement="top"
            trigger="hover"
            width="auto"
            :popper-class="`bind-product-popover`"
            append-to-body
            :disabled="!row.expansionFormulaCode"
            @before-show="() => loadBindProductData(row.expansionFormulaCode)"
          >
            <template #reference>
              <el-button
                size="small"
                @click="openBindProductDialog(row.expansionFormulaCode)"
              >
                查看
              </el-button>
            </template>
            <!-- 加载中状态 -->
            <div
              v-if="currentLoadingCode.value === row.expansionFormulaCode"
              class="flex justify-center py-2"
            >
              <el-icon size="16"><Loading /></el-icon>
            </div>
            <!-- 空数据状态：修正数组/对象的判断逻辑 -->
            <div
              v-else-if="
                !currentBindProductData[row.expansionFormulaCode] ||
                Object.keys(currentBindProductData[row.expansionFormulaCode])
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
                  currentBindProductData[row.expansionFormulaCode]
                )"
                :key="`tag-${row.expansionFormulaCode}-${key}`"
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
        prop="expansionFormulaDescription"
        label="说明"
        show-overflow-tooltip
      />
      <cols /> </template
  ></ListTable>
</template>

<script setup name="ExpansionFormulaList" lang="jsx">
import {
  ExpansionFormulaWidgetAPI,
  GlobalAPI,
  ExpansionAPI,
  FormulaWidgetCategoryAPI
} from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import ListTable from '@/components/ListTable'
import { useRouter } from 'vue-router'
import { useHeight, useCol } from '@qiyin/hooks'
import to from 'await-to-js'
import { useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { Loading } from '@element-plus/icons-vue'

// import associatedRole from './associatedRole'

const tableRef = ref(null)
const loading = ref(false)
const router = useRouter()
const createInstance = useCreateInstance()
const currentBindProductData = ref({})
const currentLoadingCode = ref('')

async function deleteList(arr, getData) {
  ElMessageBox.confirm('确定批量删除选中的展开公式吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ExpansionFormulaWidgetAPI.delExpansionFormula(
      arr.map((i) => i.expansionFormulaCode)
    )
    ElMessage.success('批量删除成功')

    getData()

    loading.value = false
  })
}

function deleteCraftHandler({ expansionFormulaCode }, getData) {
  ElMessageBox({
    title: '删除权限策略',
    message: '确认要删除该权限策略吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await ExpansionFormulaWidgetAPI.delExpansionFormula([
          expansionFormulaCode
        ])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        tableRef.value.init()
        done()
      } else {
        done()
      }
    }
  })
}

function openAdd(val) {
  router.push({
    name: 'ExpansionFormulaAppend',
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
          permission: ['quotation:expansionFormula:copy'],
          label: '复制',
          function({ row }) {
            router.push({
              name: 'ExpansionFormulaAppend',
              query: { code: row.expansionFormulaCode }
            })
          }
        },
        {
          permission: ['quotation:expansionFormula:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: 'ExpansionFormulaEdit',
              query: { code: row.expansionFormulaCode }
            })
          }
        },

        {
          type: 'danger',
          permission: ['quotation:expansionFormula:delete'],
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
    ExpansionAPI.getFormulaRelProduct({
      code: code
    })
  )
  currentLoadingCode.value = '' // 取消加载标记
  if (!err && res.data) {
    // 按编码缓存数据，key为展开公式编码，value为接口返回的绑定产品对象
    currentBindProductData.value[code] = res.data || {}
  } else {
    // 接口失败时，初始化空对象，避免重复请求
    currentBindProductData.value[code] = {}
    ElMessage.warning('加载绑定产品失败，请稍后再试')
  }
}

const openBindProductDialog = async (val) => {
  const bindProductData = ref([])
  const [err, res] = await to(
    ExpansionAPI.getFormulaRelProduct({
      code: val
    })
  )
  if (!err) {
    bindProductData.value = res.data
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
:deep(.bind-product-popover) {
  max-width: 600px !important;
  white-space: normal !important;
  .el-tag {
    margin-bottom: 4px;
  }
}
</style>

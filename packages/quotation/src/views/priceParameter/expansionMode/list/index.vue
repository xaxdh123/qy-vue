<template>
  <ListTable
    :get-api="ExpansionCategoryAPI.getExpansionCategoryList"
    :delete-api="ExpansionCategoryAPI.delCateGory"
    :update-api="ExpansionCategoryAPI.upCateGory"
    :create-api="ExpansionCategoryAPI.saveCateGory"
    :keyCode="'expansionCode'"
    :keyCateCode="'expansionCateCode'"
    :tableApi="ExpansionAPI.expansionPage"
    title="展开方式"
    :movingApi="ExpansionAPI.moveCategory"
    :buttonFlag="true"
    :prefix="'EC'"
    @append="openAdd"
    @delList="deleteList"
    hasPermi="quotation:expansionMode:"
    ref="tableRef"
    ><template #expand>
      <div class="expan" @click="toExpan">展开公式管理></div> </template
    ><template #cols="{ getData }">
      <el-table-column prop="expansionCode" label="编码" show-overflow-tooltip
        ><template #default="{ row }">
          <router-link
            :to="{
              name: 'ExpansionModeDetail',
              query: { code: row.expansionCode }
            }"
          >
            <span
              class="text-blue-600 underline detail"
              v-hasPermi="['quotation:expansionMode:detail']"
            >
              {{ row.expansionCode }}
            </span>
          </router-link>
        </template></el-table-column
      >
      <el-table-column
        prop="expansionName"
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
            :disabled="!row.expansionCode"
            @before-show="() => loadBindProductData(row.expansionCode)"
          >
            <template #reference>
              <el-button
                size="small"
                @click="openBindProductDialog(row.expansionCode)"
              >
                查看
              </el-button>
            </template>
            <!-- 加载中状态 -->
            <div
              v-if="currentLoadingCode.value === row.expansionCode"
              class="flex justify-center py-2"
            >
              <el-icon size="16"><Loading /></el-icon>
            </div>
            <!-- 空数据状态：修正数组/对象的判断逻辑 -->
            <div
              v-else-if="
                !currentBindProductData[row.expansionCode] ||
                Object.keys(currentBindProductData[row.expansionCode])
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
                  currentBindProductData[row.expansionCode]
                )"
                :key="`tag-${row.expansionCode}-${key}`"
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
        prop="expansionDescription"
        label="说明"
        show-overflow-tooltip
      />
      <cols /> </template
  ></ListTable>
</template>

<script setup name="ExpansionModeList" lang="jsx">
import { ExpansionAPI, GlobalAPI, ExpansionCategoryAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import ListTable from '@/components/ListTable'
import { useHeight, useCol } from '@qiyin/hooks'
import to from 'await-to-js'
import { useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { Loading } from '@element-plus/icons-vue'

// import associatedRole from './associatedRole'

import { provide } from 'vue'

const tableRef = ref(null)
const loading = ref(false)
const router = useRouter()
const createInstance = useCreateInstance()
const currentBindProductData = ref({})
const currentLoadingCode = ref('')

function openAdd(val) {
  router.push({
    name: 'ExpansionModeAppend',
    query: { cate: val[0] }
  })
}

async function deleteList(arr, getData) {
  ElMessageBox.confirm('确定批量删除选中的展开方式吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ExpansionAPI.delExpansion(arr.map((i) => i.expansionCode))
    ElMessage.success('批量删除成功')

    getData()

    loading.value = false
  })
}

function deleteCraftHandler({ expansionCode }, getData) {
  ElMessageBox({
    title: '删除展开方式',
    message: '确认要删除该展开方式吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await ExpansionAPI.delExpansion([expansionCode])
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
const toExpan = () => {
  router.push({
    path: '/priceParameter/priceParameter/expansionFormula/expansionFormulaList'
  })
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:expansionMode:copy'],
          label: '复制',
          function({ row }) {
            router.push({
              name: 'ExpansionModeAppend',
              query: { code: row.expansionCode }
            })
          }
        },
        {
          permission: ['quotation:expansionMode:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: 'ExpansionModeEdit',
              query: { code: row.expansionCode }
            })
          }
        },

        {
          type: 'danger',
          permission: ['quotation:expansionMode:delete'],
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
    ExpansionAPI.getExpansionRelProduct({
      code: code
    })
  )
  currentLoadingCode.value = '' // 取消加载标记
  if (!err && res.data) {
    // 按编码缓存数据，key为展开方式编码，value为接口返回的绑定产品对象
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
    ExpansionAPI.getExpansionRelProduct({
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
.expan {
  cursor: pointer;
  font-size: 1.25rem;
  line-height: 1.75rem;
  color: #165dff;
  float: right;
}
:deep(.bind-product-popover) {
  max-width: 600px !important;
  white-space: normal !important;
  .el-tag {
    margin-bottom: 4px;
  }
}
</style>

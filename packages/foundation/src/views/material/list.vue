<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="MaterialAPI.getCategory"
        :delete-api="MaterialAPI.deleteMaterialCategory"
        :create-api="MaterialAPI.saveMaterialCategory"
        :update-api="MaterialAPI.upMaterialCategory"
        :search-api="MaterialAPI.getChildCategory"
        code="cateMaterialCode"
        :prefix="CODE_ENUM.MATERIAL_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute>
        <div class="text-3xl">材质列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="材质名称"
                @keydown.enter.prevent="getMaterial({ page: 1 })"
                @clear="getMaterial({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getMaterial({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button class="mb-2" type="success" @click="expansionfun(true)">
              展开
            </el-button>
            <el-button type="success" @click="expansionfun(false)">
              折叠
            </el-button>
            <el-button
              class="mb-2"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
              v-hasPermi="['product:material:move']"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:material:append']"
              type="primary"
              @click="handleAppendAttribute"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:material:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </div>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="tableData"
          height="100%"
          :default-expand-all="expansion"
          row-key="originMaterialSpuCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getMaterial"
        />
      </div>
      <moving-packet
        v-if="isMove"
        :open="isMove"
        :get-api="MaterialAPI.getCategory"
        :save-api="MaterialAPI.moveBatch"
        :default-code="selection.map((item) => item.originMaterialSpuCode)"
        code="cateMaterialCode"
        name="cateName"
        :prefix="CODE_ENUM.MATERIAL_CATE_CODE"
        @close="isMove = false"
        @successfulMove="
          () => {
            getMaterial()
            selection = []
            tableRef.clearSelection()
          }
        "
      />
      <Select
        v-if="dialogOpen"
        :open="dialogOpen"
        :material="editData"
        :defaultCodes="specification"
        @close="dialogOpen = false"
        @add="subSpecification"
      ></Select>
    </el-main>
  </el-container>
</template>

<script setup name="Materials" lang="jsx">
// import { MaterialAPI, GlobalAPI } from '@/api/system'
import { MaterialAPI, GlobalAPI, RepositoryAPI } from '@api/index'
import { ElMessage, ElMessageBox, ElTabPane } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { useHeight, useCol } from '@qiyin/hooks'
import Category from '@/components/Category'
import Pagination from '@qiyin/components/Pagination'
import movingPacket from '@/components/movingPacket'
import Select from './component/selectSpecification.vue'
import { provide } from 'vue'
import { getCodePath } from '@/utils'
const updateTabel = function (value) {
  queryForm.category = []
  getMaterial({ page: 1 })
}

const isMove = ref(false)

provide('updateTabel', updateTabel)
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const expansion = ref(false)
const selection = ref([])
const dialogOpen = ref(false)
const editData = ref()
const specification = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  productOriginMaterialSpuPage: {
    originMaterialSpuCode: '',
    materialSpuName: '',
    materialCateCode: '',
    page: 0,
    pageSize: 0,
    code: '',
    conditions: '',
    category: '',
    type: ''
  }
})

const { cols: colsku } = useCol(
  [
    {
      label: 'SKU编码',
      prop: 'originMaterialSkuCode'
    },
    {
      label: '名称',
      prop: 'materialSkuName'
    },
    {
      label: '排序',
      prop: 'sortNo'
    },
    {
      label: '关联产品',
      prop: 'product',
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      type: 'expand',
      render(h, { row }) {
        return (
          <div class="px-4">
            <ElTable data={row.productOriginMaterialSkuVoList}>
              <colsku />
            </ElTable>
          </div>
        )
      }
    },
    {
      label: 'SPU编码',
      prop: 'originMaterialSpuCode',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-blue-600 underline cursor-pointer"
            to={getCodePath(row.originMaterialSpuCode, true)}
          >
            {row.originMaterialSpuCode}
          </RouterLink>
        )
      }
    },
    {
      label: '名称',
      prop: 'materialSpuName'
    },
    {
      label: '分类名称',
      prop: 'materialCateName',
      width: 160
    },
    {
      label: '单位',
      prop: 'materialSpuUnit',
      width: 70
    },
    {
      label: '排序',
      prop: 'sortNo',
      width: 70
    },
    {
      label: '关联产品',
      prop: 'product',
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      },
      width: 70
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['product:material:copy'],
          label: '复制材质',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.MATERIAL_APPEND_ROUTE,
              query: {
                originMaterialSpuCode: row.originMaterialSpuCode,
                copy: 1
              }
            })
          }
        },
        {
          permission: ['product:material:edit'],
          label: '编辑材质',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE,
              query: { originMaterialSpuCode: row.originMaterialSpuCode }
            })
          }
        },
        {
          permission: ['product:material:edit'],
          label: '同步材质',
          function({ row }) {
            synchronization(row)
          }
        },
        {
          permission: ['product:material:edit'],
          label: '同步规格',
          function({ row }) {
            synchronizationSpecification(row)
          }
        },
        {
          type: 'danger',
          permission: ['product:material:delete'],
          label: '删除材质',
          function({ row }) {
            deleteAttribute(row)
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

const router = useRouter()

const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

watch(
  () => expansion.value,
  () => {
    console.log(expansion.value)
    nextTick(() => {
      expansion.value = !!expansion.value
      console.log(expansion.value)
    })
  }
)
function expansionfun(tag) {
  tableData.value.forEach((item) => {
    tableRef.value.toggleRowExpansion(item, tag)
  })
}
function handleSelect(select) {
  selection.value = select
}

function handleAppendAttribute() {
  router.push({
    name: ROUTE_NAME_ENUM.MATERIAL_APPEND_ROUTE,
    query: { materialCateCode: queryForm.category[0] }
  })
}

async function getMaterial(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  delete body.productOriginMaterialSpuPage
  const res = await MaterialAPI.getMaterialList(body)
  tableData.value = res.data.records
  tableData.value.forEach((item) => {
    const mappings = {
      GC_G: '克',
      GC_PRICE: '枚',
      GC_VOLUME: '卷',
      GC_SHEET: '张',
      GC_PCS: '个',
      GC_KG: '千克',
      GC_T: '吨',
      GC_CM: '厘米',
      GC_MM: '毫米',
      'GC-G': '克',
      'GC-PRICE': '枚',
      'GC-VOLUME': '卷',
      'GC-SHEET': '张',
      'GC-PCS': '个',
      'GC-KG': '千克',
      'GC-T': '吨',
      'GC-CM': '厘米',
      'GC-MM': '毫米'
    }
    item.materialSpuUnit = mappings[item.materialSpuUnit]
  })
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getMaterial()
  loading.value = false
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的材质吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await MaterialAPI.delMaterialSpu(
      selection.value.map((i) => i.originMaterialSpuCode)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getMaterial()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteAttribute({ originMaterialSpuCode, originMaterialSkuCode }) {
  ElMessageBox({
    title: '删除材质Spu',
    message: '确认要删除该材质Spu吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const api = originMaterialSpuCode
          ? MaterialAPI.delMaterialSpu
          : MaterialAPI.delMaterialSku
        const code = originMaterialSpuCode || originMaterialSkuCode
        const res = await api([code])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getMaterial()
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
const synchronization = async (val) => {
  ElMessageBox({
    title: '同步材质属性',
    message:
      '确认要同步当前材质的SKU中的属性到报价系统的材料表单并覆盖之前的数据吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: ' 确认 ',
    cancelButtonText: '取消',
    confirmButtonClass: 'w-28',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '同步中...'

        const res = await MaterialAPI.syncSpu({
          spuCode: val.originMaterialSpuCode
        })
        if (res.code === 200) {
          instance.confirmButtonLoading = false

          ElMessage.success('同步成功')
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
const synchronizationSpecification = async (row) => {
  editData.value = row
  dialogOpen.value = true
}
const subSpecification = async (arr, arr2) => {
  if (arr.length === 0) return ElMessage.error('请选择规格')
  let array = []
  arr2.map((item) => {
    if (item.flag) {
      let obj = {
        specSuitSpu: item.materialSpuCode,
        specSuitSku: item.originMaterialSkuCode,
        specSuitSpuName: editData.value.materialSpuName,
        specSuitSkuName: item.materialSkuName
      }
      array.push(obj)
    }
  })
  const body = arr.map((item) => {
    let obj = {
      ...item,
      specificationSuitSpuList: array.map((i) => {
        let obj2 = {
          ...i,
          specCode: item.factorySpecificationCode
        }
        return obj2
      }),
      removeSpu: editData.value.originMaterialSpuCode
    }

    return obj
  })

  const res = await RepositoryAPI.updateRepositoryBySpu(body)
  if (res.code === 200) {
    ElMessage.success('同步成功')
  }
  dialogOpen.value = false
}
getMaterial()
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
  color: var(--el-color-primary);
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

.el-tree-node.is-current .el-tree-node__children {
  background-color: var(--el-color-info-light-9);
}

.innerTable .el-table__cell {
  height: 10px;
  padding: 3px 0;
}

.innerTable .el-table__header-wrapper th {
  font-size: 12px;
  padding: 3px 0;
  height: 10px !important;
}

.innerTable tr {
  font-size: 12px;
}
</style>

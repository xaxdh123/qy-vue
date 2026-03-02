<template>
  <div>
    <ListTable
      :get-api="getCategoryList"
      :delete-api="delStrategyCategory"
      :update-api="upStrategyCategory"
      :create-api="saveStrategyCategory"
      :batch-category-api="GlobalAPI.batchSaveCategory"
      :batch-category-list="batchCategoryList"
      :keyCode="'strategyGroupCode'"
      :keyCateCode="'strategyGroupCateCode'"
      :tableApi="getOrgList"
      title="策略组列表"
      :movingApi="OrgAPI.moveCategory"
      :buttonFlag="true"
      :prefix="'OC'"
      @append="openAdd"
      @delList="deleteList"
      ref="listTable"
      hasPermi="quotation:policyGroup:"
    >
      <template #addButton>
        <el-button
          type="primary"
          :disabled="listTable?.selectionTable?.length === 0"
          v-hasPermi="['quotation:policyGroup:edit']"
          @click="typeFlag = true"
        >
          批量新增
        </el-button>
      </template>
      <template #cols="{ getData }">
        <el-table-column
          align="center"
          label="编码"
          property="strategyGroupCode"
          show-overflow-tooltip
          ><template #default="{ row }">
            <span
              class="text-blue-600 underline detail"
              v-hasPermi="['quotation:policyGroup:detail']"
              @click="particulars(row)"
            >
              {{ row.strategyGroupCode }}
            </span></template
          ></el-table-column
        >
        <el-table-column
          align="center"
          label="名称"
          property="strategyGroupName"
          show-overflow-tooltip
        />
        <el-table-column
          prop="cateName"
          label="分类名称"
          align="center"
          show-overflow-tooltip
        />
        <el-table-column
          align="center"
          label="是否启用"
          property="curStatus"
          width="100px"
          ><template #default="{ row }">
            {{ row.curStatus === 0 ? '启用' : '禁用' }}
          </template></el-table-column
        >
        <el-table-column align="center" label="策略类型">
          <template #default="{ row }"
            ><el-tag
              v-for="(item, index) in row.orgLimitTypeList"
              :key="index"
              >{{ geyTypeName(item) }}</el-tag
            ></template
          >
        </el-table-column>
        <el-table-column
          align="center"
          label="关联对象"
          property="strastegyGroupDescription"
          ><template #default="{ row }"
            ><el-tag
              v-for="item in row.orgProductRels"
              :key="item.finishedProductCode"
              >{{ item.finishedProductName }}</el-tag
            ></template
          >
        </el-table-column>

        <cols /> </template
    ></ListTable>
    <Product
      v-if="associationFlag"
      :open="associationFlag"
      :defaultCodes="row.orgProductRels.map((i) => i.finishedProductCode)"
      @close="associationFlag = false"
      @save="saveProduct"
      table-type="multi"
    ></Product>
    <Org
      v-if="orgFlag"
      :open="orgFlag"
      @close="orgFlag = false"
      @save="saveOrg"
    ></Org>
  </div>
  <qyDialog
    title="选择策略类型"
    :model-value="typeFlag"
    destroy-on-close
    draggable
    @confirm="saveType"
    @cancel="
      () => {
        typeFlag = false
        typeValue = ''
        typeValue2 = ''
      }
    "
    width="400px"
    align-center
    append-to-body
  >
    <div class="flex justify-center" v-loading="typeLoading">
      <el-form
        ><el-form-item label="复制的策略类型">
          <el-select
            v-model="typeValue"
            placeholder="请选择策略类型"
            size="default"
            style="width: 240px"
          >
            <el-option
              v-for="item in strategyType"
              :key="item.strategyTypeCode"
              :label="item.strategyTypeName"
              :value="item.strategyTypeCode"
            /> </el-select></el-form-item
        ><el-form-item label="新增的策略类型">
          <el-select
            v-model="typeValue2"
            placeholder="请选择策略类型"
            size="default"
            style="width: 240px"
          >
            <el-option
              v-for="item in strategyType"
              :key="item.strategyTypeCode"
              :label="item.strategyTypeName"
              :value="item.strategyTypeCode"
            /> </el-select></el-form-item
      ></el-form>
    </div>
  </qyDialog>
</template>
<script setup name="PolicyGroupList">
import { ref } from 'vue'
import OrgCategoryAPI from '@/api/__generated__/OrgCategory'
import OrgProductRelAPI from '@/api/__generated__/OrgProductRel'
import OrgAPI from '@/api/__generated__/Org'
import ListTable from '@/components/ListTable'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import Product from '@/components/selectRadioProduct'
import { useHeight, useCol } from '@qiyin/hooks'
import Org from '@/components/selectOrg/index'
import qyDialog from '@qiyin/components/qyDialog'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import { GlobalAPI } from '@/api/__generated__'

const { getOrgList, delOrg } = OrgAPI
const {
  delStrategyCategory,
  getCategoryList,
  saveStrategyCategory,
  upStrategyCategory
} = OrgCategoryAPI

const router = useRouter()
const listTable = ref(null)
const row = ref([])
const associationFlag = ref(false)
const orgFlag = ref(false)
const typeFlag = ref(false)
const orgData = ref()
const typeValue = ref('')
const typeValue2 = ref('')
const strategyType = ref([])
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
const typeLoading = ref(false)
const open = (val) => {
  associationFlag.value = true
  row.value = val
}

const openAdd = (val) => {
  router.push({
    name: 'AddpolicyGroup',
    query: {
      cate: val[0]
    }
  })
}
const particulars = (row) => {
  router.push({
    name: 'DetailpolicyGroup',
    query: { code: row.strategyGroupCode, title: '策略组详情' }
  })
}
const compile = (row) => {
  router.push({
    name: 'EditpolicyGroup',
    query: { code: row.strategyGroupCode, title: '编辑策略组' }
  })
}

const del = async (row, getData) => {
  ElMessageBox({
    title: '删除策略组',
    message: '确认要删除该策略组吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const

        const res = await delOrg([row.strategyGroupCode])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          listTable.value.init()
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
const deleteList = async (arr, getData) => {
  ElMessageBox({
    title: '删除策略组',
    message: '确认要删除该策略组吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const

        let codelist = arr.map((item) => item.strategyGroupCode)

        const res = await delOrg(codelist)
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
const saveProduct = async (selection) => {
  associationFlag.value = false
  row.value.orgProductRels = selection
  const res = await OrgProductRelAPI.upAssociatedObject(row.value)
  if (res.code == 200) {
    ElMessage({
      message: '策略组关联产品成功',
      type: 'success'
    })
  }
  listTable.value.init()
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:policyGroup:edit'],
          label: '编辑',
          function({ row }) {
            compile(row)
          }
        },
        {
          permission: ['quotation:policyGroup:edit'],
          label: '关联对象',
          function({ row }) {
            open(row)
          }
        },

        {
          type: 'danger',
          permission: ['quotation:policyGroup:delete'],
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
function toMultipleOffers() {
  router.push({
    name: 'MultipleOffers'
  })
}

const saveType = async () => {
  if (typeValue.value === '' || typeValue2.value === '')
    return ElMessage.error('策略类型不能为空')
  if (typeValue.value === typeValue2.value)
    return ElMessage.error('策略类型不能相同')
  let orgList = []
  listTable.value.selectionTable.forEach((item) => {
    let arr = item.orgLimitTypeList.filter((i) => i === typeValue.value)
    if (arr.length === 0) {
      orgList.push(item.strategyGroupName)
    }
  })

  let arr = strategyType.value.filter(
    (i) => i.strategyTypeCode === typeValue.value
  )
  let arr2 = strategyType.value.filter(
    (i) => i.strategyTypeCode === typeValue2.value
  )
  if (orgList.length) {
    return ElMessage.error(
      `${orgList.join(',')}中没有${arr[0].strategyTypeName}`
    )
  }
  typeLoading.value = true
  try {
    const res = await OrgAPI.batchSaveOrgTrees({
      orgCodeList: listTable.value.selectionTable.map(
        (i) => i.strategyGroupCode
      ),
      strategyTypeCode: arr2[0].strategyTypeCode,
      strategyTypeName: arr2[0].strategyTypeName,
      originStrategyTypeCode: arr[0].strategyTypeCode
    })
    if (res.code === 200) {
      listTable.value.init()
      ElMessage.success('复制成功')
      typeValue.value = ''
      typeValue2.value = ''
      typeFlag.value = false
    }
    typeLoading.value = false
  } catch (e) {
    typeLoading.value = false
  }
}
const getTypeList = async () => {
  const res = await RoleStrategyAPI.getStrategyPage({
    page: 1,
    pageSize: 10,
    code: '',
    conditions: '',
    category: [],
    type: '',
    required: ''
  })
  strategyType.value = res.data.records
}
const geyTypeName = (val) => {
  let index = strategyType.value.findIndex((i) => i.strategyTypeCode === val)
  if (index != -1) {
    return strategyType.value[index].strategyTypeName
  } else {
    return ''
  }
}
getTypeList()
</script>
<style scoped lang="scss">
.input {
  width: 200px;
  margin-right: 10px;
}
.btn {
  margin-right: 10px;
}
.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}
.detail {
  cursor: pointer;
}
.el-tag {
  margin-right: 5px;
  margin-top: 5px;
}
.el-main {
  padding: 0;
  padding-left: 10px;
}
.app-container {
  padding: 0;
}
.el-aside {
  width: 242px;
}
</style>

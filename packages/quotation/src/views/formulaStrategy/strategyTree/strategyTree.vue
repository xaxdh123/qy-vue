<template>
  <ListTable
    :get-api="getCategoryList"
    :delete-api="delStrategyTreeCategory"
    :update-api="upStrategyTreeCategory"
    :create-api="saveStrategyTreeCategory"
    :batch-category-api="GlobalAPI.batchSaveCategory"
    :batch-category-list="batchCategoryList"
    :keyCode="'strategyTreeCode'"
    :keyCateCode="'strategyTreeCateCode'"
    :tableApi="getStrategyTreeList"
    title="策略树列表"
    :movingApi="AbstractStrategyTreeAPI.moveCategory"
    :buttonFlag="true"
    :prefix="'TA'"
    @append="openAdd"
    @delList="deleteList"
    hasPermi="quotation:strategyTree:"
    ref="tableRef"
    ><template #cols="{ getData }">
      <el-table-column
        align="center"
        label="编码"
        property="strategyTreeCode"
        show-overflow-tooltip
        ><template #default="{ row }">
          <span
            class="text-blue-600 underline detail"
            @click="particulars(row)"
            v-hasPermi="['quotation:strategyTree:detail']"
          >
            {{ row.strategyTreeCode }}
          </span></template
        ></el-table-column
      >
      <el-table-column
        align="center"
        label="名称"
        property="strategyTreeName"
        show-overflow-tooltip
      />
      <el-table-column
        prop="cateName"
        label="分类名称"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column align="center" label="是否启用" property="curStatus"
        ><template #default="{ row }">
          {{ row.curStatus === 0 ? '启用' : '禁用' }}
        </template></el-table-column
      >
      <el-table-column
        align="center"
        label="详细说明"
        property="strategyTreeDescription"
        show-overflow-tooltip
      />
      <!-- <el-table-column
        align="center"
        label="利润表"
        property="profitFormName"
        show-overflow-tooltip
      /> -->
      <cols /> </template
  ></ListTable>
  <profit
    v-if="dialogFlag"
    :open="dialogFlag"
    :data="row"
    :typeFlag="typeFlag"
    :title="typeFlag ? '编辑结果倍数' : '批量赋值结果倍数'"
    @close="dialogFlag = false"
    @save="saveProfit"
  ></profit>
  <selectProfit
    v-if="dialogFlag2"
    :open="dialogFlag2"
    :defaultCodes="
      row.strategyTreeProfitCode ? [row.strategyTreeProfitCode] : []
    "
    @close="dialogFlag2 = false"
    @save="saveProfit2"
  ></selectProfit>
</template>
<script setup name="StrategyTreeList">
import { ref, reactive, onMounted, provide } from 'vue'

import { ElMessage, alertEmits, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import ListTable from '@/components/ListTable'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import TreeCategoryAPI from '@/api/__generated__/TreeCategory'
import { useHeight, useCol } from '@qiyin/hooks'
import profit from './components/profit.vue'
import selectProfit from '@/components/selectProfit'
import { GlobalAPI } from '@/api/__generated__'

const {
  getStrategyTreeList,
  delStrategyTree,
  moveCategory,
  upTreeProfit,
  upTreeProfitBatch
} = AbstractStrategyTreeAPI
const {
  getCategoryList,
  delStrategyTreeCategory,
  saveStrategyTreeCategory,
  upStrategyTreeCategory
} = TreeCategoryAPI
const router = useRouter()
const tableRef = ref(null)
const dialogFlag = ref(false)
const dialogFlag2 = ref(false)
const typeFlag = ref(true)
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
const row = ref()
const openAdd = (val) => {
  router.push({
    path: 'addStrategyTree',
    query: {
      cate: val[0]
    }
  })
}

const compile = (row) => {
  router.push({
    path: 'editStrategyTree',
    query: { code: row.strategyTreeCode, title: '编辑策略树' }
  })
}

const particulars = (val) => {
  router.push({
    path: 'detailStrategyTree',
    query: {
      code: val.strategyTreeCode,
      title: '策略树详情'
    }
  })
}
const del = async (row) => {
  ElMessageBox({
    title: '删除策略树',
    message: '确认要删除该策略树吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'

        const res = await delStrategyTree([row.strategyTreeCode])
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
const deleteList = async (arr, getData) => {
  ElMessageBox({
    title: '删除策略树',
    message: '确认要删除该策略树吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'

        let codelist = arr.map((item) => item.strategyTreeCode)

        const res = await delStrategyTree(codelist)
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
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:strategyTree:edit'],
          label: '编辑',
          function({ row }) {
            compile(row)
          }
        },
        {
          permission: ['quotation:strategyTree:edit'],
          label: '编辑结果倍数',
          function({ row }) {
            openDialog(row, true)
          }
        },
        {
          permission: ['quotation:strategyTree:edit'],
          label: '批量赋值结果倍数',
          function({ row }) {
            openDialog(row, false)
          }
        },
        // {
        //   permission: ['quotation:strategyTree:edit'],
        //   label: '关联利润表',
        //   function({ row }) {
        //     openDialog2(row)
        //   }
        // },
        {
          type: 'danger',
          permission: ['quotation:strategyTree:delete'],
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
const saveProfit = async (val) => {
  console.log(val)
  const res = await upTreeProfitBatch({
    strategyTreeCodeList: val.strategyTreeCodeList,
    strategyTreeProfit: val.strategyTreeProfit
  })
  if (res.code === 200) {
    ElMessage.success('修改成功')
    dialogFlag.value = false
    tableRef.value.init()
  }
}
const openDialog = (val, flag) => {
  typeFlag.value = flag
  dialogFlag.value = true
  row.value = val
  console.log(213321312, val)
}
const openDialog2 = (val) => {
  dialogFlag2.value = true
  row.value = val
}
const saveProfit2 = async (val) => {
  if (val.length) {
    const body = {
      strategyTreeCode: row.value.strategyTreeCode,
      strategyTreeProfitCode: val[0].profitFormCode
    }
    const res = await AbstractStrategyTreeAPI.treeRelProfitForm(body)
    if (res.code === 200) {
      tableRef.value.init()
      ElMessage.success('关联利润表成功')
    }
  } else {
    const body = {
      strategyTreeCode: row.value.strategyTreeCode,
      strategyTreeProfitCode: ''
    }
    const res = await AbstractStrategyTreeAPI.treeRelProfitForm(body)
    if (res.code === 200) {
      tableRef.value.init()
      ElMessage.success('取消关联利润表成功')
    }
  }
  dialogFlag2.value = false
}
</script>
<style scoped lang="scss">
.input {
  width: 200px;
  margin-right: 10px;
}
.btn {
  margin-right: 10px;
  cursor: pointer;
  color: #165dff;
}
.del {
  cursor: pointer;
  color: red;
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
.el-aside {
  width: 242px;
}
</style>

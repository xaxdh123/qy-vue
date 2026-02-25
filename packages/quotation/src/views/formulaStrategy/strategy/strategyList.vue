<template>
  <div>
    <ListTable
      :get-api="getCategoryList"
      :delete-api="delStrategyCategory"
      :update-api="upStrategyCategory"
      :create-api="saveStrategyCategory"
      :batch-category-api="GlobalAPI.batchSaveCategory"
      :batch-category-list="batchCategoryList"
      :keyCode="'strategyCode'"
      :keyCateCode="'strategyCateCode'"
      :tableApi="strategyList"
      title="策略列表"
      :movingApi="AbstractStrategyAPI.moveCategory"
      :cacheApi="RefreshCacheAPI.strategySynRegister"
      :cacheFlag="true"
      :buttonFlag="true"
      :prefix="'SC'"
      @append="openAdd"
      @delList="deleteList"
      hasPermi="quotation:strategy:"
      ref="tableRef"
    >
      <template #addButton="">
        <el-button
          type="primary"
          @click="dialogFlag = true"
          v-hasPermi="['quotation:strategy:edit']"
          >批量添加材质和工艺</el-button
        ></template
      ><template #cols="{ getData }">
        <el-table-column
          align="center"
          label="编码"
          property="strategyCode"
          show-overflow-tooltip
          ><template #default="{ row }">
            <span
              class="text-blue-600 underline detail"
              v-hasPermi="['quotation:strategy:detail']"
              @click="particulars(row)"
            >
              {{ row.strategyCode }}
            </span></template
          ></el-table-column
        >
        <el-table-column
          align="center"
          label="名称"
          property="strategyName"
          show-overflow-tooltip
        />
        <el-table-column
          align="center"
          label="分类名称"
          property="cateName"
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
          property="strategyDescription"
          show-overflow-tooltip
        />

        <cols /> </template
    ></ListTable>
    <AddmaterialOrcraft
      v-if="dialogFlag"
      :open="dialogFlag"
      @close="dialogFlag = false"
    ></AddmaterialOrcraft>
  </div>
</template>
<script setup name="StrategyList">
import { ref, reactive, provide } from 'vue'
import AbstractCategoryAPI from '@/api/__generated__/AbstractCategory'
import AbstractStrategyAPI from '@/api/__generated__/AbstractStrategy'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import ListTable from '@/components/ListTable'
import AddmaterialOrcraft from './AddmaterialOrcraft.vue'
import { useHeight, useCol } from '@qiyin/hooks'
import { GlobalAPI } from '@/api/__generated__'

const { strategyList, synRegister, delStrategy, getStrategy } =
  AbstractStrategyAPI
const {
  upStrategyCategory,
  saveStrategyCategory,
  getCategoryList,
  delStrategyCategory
} = AbstractCategoryAPI
const router = useRouter()
const dialogFlag = ref(false)
const tableRef = ref(null)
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
const openAdd = (val) => {
  router.push({
    name: 'Addstrategy',
    query: { title: '新增策略', cate: val[0] }
  })
}

const particulars = (row) => {
  router.push({
    name: 'Detailstrategy',
    query: { code: row.strategyCode, title: '策略详情' }
  })
}
const compile = (row) => {
  router.push({
    name: 'Editstrategy',
    query: { code: row.strategyCode, title: '编辑策略' }
  })
}
const copy = (row) => {
  router.push({
    name: 'Addstrategy',
    query: { code: row.strategyCode, title: '新增策略' }
  })
}

const del = (row, getData) => {
  ElMessageBox({
    title: '删除策略',
    message: '确认要删除该策略吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const

        const res = await delStrategy([row.strategyCode])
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
const deleteList = (arr, getData) => {
  ElMessageBox({
    title: '删除策略',
    message: '确认要删除该策略吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const

        let allcode = arr.map((item) => item.strategyCode)

        const res = await delStrategy(allcode)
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
          permission: ['quotation:strategy:edit'],
          label: '复制',
          function({ row }) {
            copy(row)
          }
        },
        {
          permission: ['quotation:strategy:edit'],
          label: '编辑',
          function({ row }) {
            compile(row)
          }
        },

        {
          type: 'danger',
          permission: ['quotation:strategy:delete'],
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
</script>
<style scoped lang="scss">
.input {
  width: 200px;
  margin-right: 10px;
}
.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}
.btn {
  margin-right: 10px;
  cursor: pointer;
  color: blue;
}
.del {
  color: red;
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
.el-aside {
  width: 242px;
}
:deep(.cate) {
  width: 200px;
  margin-bottom: 30px;
  margin-left: 24px;
}
</style>

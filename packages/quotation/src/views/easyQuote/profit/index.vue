<template>
  <div ref="easyQuoteRef">
    <h2>利润表</h2>
    <el-form inline class="mt-5">
      <el-form-item>
        <el-input
          v-model="queryForm.conditions"
          clearable
          placeholder="编码/名称"
          @keydown.enter.prevent="getNewPage({ page: 1 })"
          @clear="getNewPage({ page: 1 })"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="getNewPage({ page: 1 })"> 查询 </el-button>
      </el-form-item>
      <!-- <el-form-item style="float: right">
        <el-button
          v-hasPermi="['quotation:profit:edit']"
          style="margin-left: 8px"
          type="primary"
          :disabled="selection.length === 0"
          @click="batchUser(true)"
        >
          批量绑定用户
        </el-button>
        <el-button
          v-hasPermi="['quotation:profit:edit']"
          style="margin-left: 8px"
          type="primary"
          :disabled="selection.length === 0"
          @click="batchUser(false)"
        >
          批量解绑用户
        </el-button>
      </el-form-item> -->
    </el-form>

    <div>
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="tableData"
        row-key="profitSheetCode"
        border
        style="width: 100%"
        @selection-change="handleSelect"
        @row-click="rowClick"
      >
        <el-table-column type="selection" reserve-selection width="35" />
        <el-table-column
          prop="profitSheetCode"
          align="center"
          label="编码"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span
              class="text-blue-600 underline detail cursor-pointer"
              v-hasPermi="['quotation:profit:detail']"
              @click="details(row)"
            >
              {{ row.profitSheetCode }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          prop="profitSheetName"
          label="名称"
          show-overflow-tooltip
          align="center"
        />
        <cols />
      </el-table>
      <pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getNewPage"
      />
    </div>
    <SKUList
      class="pb-[30px]"
      :profit_pf_code="code"
      :titleCode="titleCode"
      :titleName="titleName"
      key="profit"
    />
    <selectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :code="editData?.profitSheetCode"
      :type="type"
      :selection="selection"
    >
    </selectUser>
    <SelectPolicyGroupAndProfitForm
      v-model:visible="SelectPolicyGroupAndProfitFormFlag"
      :policy-type-multi-select="false"
      :profit-form-multi-select="false"
      :select-types="selectProfitTags"
      :default-policy-type-codes="null"
      :default-profit-form-codes="null"
      :profitFormData="editData"
      @confirm="handleConfirm"
      @cancel="() => (SelectPolicyGroupAndProfitFormFlag = false)"
    />
    <SelectStaff
      v-if="dialogOpen2"
      :open="dialogOpen2"
      @close="dialogOpen2 = false"
      @add="saveUser2"
    ></SelectStaff>
    <SelectStrategyTree
      v-if="dialogOpen3"
      :open="dialogOpen3"
      :defaultCodes="editData.treeList"
      :flag="false"
      @close="dialogOpen3 = false"
      @submit="saveOrg"
    ></SelectStrategyTree>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ProfitAPI } from '@api/index'
import to from 'await-to-js'
import { useCol } from '@qiyin/hooks'
import { ElMessage } from 'element-plus'
import SelectStaff from '@qiyin/components/SelectStaff'
import selectUser from '../../commodity/profitForm/components/selectUser/index.vue'
import SKUList from '../skuList/index.vue'
import SelectPolicyGroupAndProfitForm from '@/components/SelectPolicyGroupAndProfitForm'

const loading = ref(false)
const tableRef = ref()
const tableData = ref([])
const total = ref(0)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: ''
})
const easyQuoteRef = ref()
const dialogOpen = ref(false)
const editData = ref({})
const type = ref(false)
const SelectPolicyGroupAndProfitFormFlag = ref(false)

const dialogOpen2 = ref(false)
const selection = ref([])
const userType = ref(false)

const dialogOpen3 = ref(false)

const router = useRouter()
const titleName = ref('')
const titleCode = ref('')
const code = ref('')
provide('parentNode', easyQuoteRef)
const getData = async () => {
  loading.value = true
  const body = {
    page: 1,
    pageSize: 10,
    conditions: '',
    code: '',
    category: [],
    type: '',
    required: '',
    togetherType: '',
    orgCode: '',
    productCodes: []
  }
  const [err, res] = await to(ProfitAPI.getSheetPage(body))
  if (!err) {
    // console.log(res)
    tableData.value = res.data.records
    total.value = res.data.total
    loading.value = false
  } else {
    ElMessage.error('获取材质表失败', err)
    loading.value = false
  }

  tableRef.value.clearSelection()
}

const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:profit:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },
        // {
        //   permission: ['quotation:profit:boundUser'],
        //   label: '绑定用户',
        //   function({ row }) {
        //     dialogOpen.value = true
        //     editData.value = row
        //   }
        // },
        // {
        //   permission: ["quotation:profit:boundUser"],
        //   label: "绑定未关联用户",
        //   function({ row }) {
        //     dialogOpen2.value = true;
        //     editData.value = row;
        //   },
        // },
        {
          permission: ['quotation:profit:boundUser'],
          label: '关联策略组',
          function({ row }) {
            SelectPolicyGroupAndProfitFormFlag.value = true
            editData.value = row
          }
        }
        // {
        //   permission: ['quotation:profit:boundUser'],
        //   label: '绑定策略树',
        //   function({ row }) {
        //     editData.value = row
        //     let arr = []
        //     Object.keys(row.relTreeMap).map((item) => {
        //       let obj = {
        //         strategyTreeCode: item,
        //         strategyTreeName: row.relTreeMap[item]
        //       }
        //       arr.push(obj)
        //     })
        //     editData.value.treeList = arr
        //     dialogOpen3.value = true
        //   }
        // }
        // {
        //   type: 'danger',
        //   permission: ['quotation:profit:delete'],
        //   label: '删除',
        //   function({ row }) {
        //     deleteCraftHandler(row)
        //   }
        // }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationMaterials'
  }
)
const getNewPage = async (pagination) => {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
  }

  const [err, res] = await to(ProfitAPI.getSheetPage(body))
  tableData.value = res.data.records

  total.value = res.data.total
}

const batchUser = (flag) => {
  userType.value = flag
  dialogOpen2.value = true
}

const saveUser2 = async (arr) => {
  dialogOpen2.value = false
  const arr2 = arr.map((i) => i.userId)
  const array = arr2
  const body = {
    profitFormCode: selection.value.map((i) => i.profitSheetCode),
    userIds: array
  }
  if (userType.value) {
    const res = await ProfitAPI.userRel(body)
    if (res.code === 200) {
      ElMessage.success('绑定用户成功')
      getData()
      tableRef.value.clearSelection()
    }
  } else {
    const res = await ProfitAPI.userUnbind(body)
    if (res.code === 200) {
      ElMessage.success('解绑用户成功')
      getData()
      tableRef.value.clearSelection()
    }
  }
}

const saveOrg = async ({ selection }) => {
  dialogOpen3.value = false
  const body = {
    treeCodeList: selection.map((i) => i.strategyTreeCode),
    profitFormCode: editData.value.profitSheetCode
  }
  const res = await ProfitAPI.treeRel(body)
  if (res.code == 200) {
    ElMessage.success('绑定策略树成功')
    getData()
  }
}

function handleSelect(select) {
  selection.value = select
}

const details = (row) => {
  router.replace({
    path: '/roleManagement/profitForm/detailProfit',
    query: {
      code: row.profitSheetCode
    }
  })
}

function edit(row) {
  router.push({
    name: 'EditProfit',
    query: { code: row.profitSheetCode }
  })
}

function deleteCraftHandler({ profitSheetCode }) {
  ElMessageBox({
    title: '删除利润表',
    message: '确认要删除该利润表吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await ProfitAPI.delSheet([profitSheetCode])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getData()
        done()
      } else {
        done()
      }
    }
  })
}

const rowClick = (row) => {
  console.log(row)
  if (row.profitItemList == null) {
    code.value = row.profitSheetCode
    titleCode.value = row.profitSheetCode
    titleName.value = row.profitSheetName

    return
  }
  code.value = row.profitSheetCode
  titleCode.value = row.profitSheetCode
  titleName.value = row.profitSheetName
}

const emit = defineEmits(['sendProfitSKUAttr'])

onMounted(() => {
  getData()
})
</script>

<style scoped></style>

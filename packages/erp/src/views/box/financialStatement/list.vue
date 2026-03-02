<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div
          class="flex items-center justify-between space-x-1 text-2xl font-bold mb-2 text-black"
        ></div>
        <div v-compute>
          <div v-compute class="flex justify-between">
            <el-form size="small" class="flex gap-x-2">
              <el-form-item label="月份">
                <el-date-picker
                  v-model="query.month"
                  type="month"
                  placeholder="请选择月份"
                  format="YYYY-MM"
                  value-format="YYYY-MM"
                  style="width: 140px"
                  clearable
                />
              </el-form-item>
              <el-form-item label="来源店铺">
                <el-select
                  v-model="query.storeList"
                  placeholder="请选择店铺"
                  style="width: 240px"
                  class="mr-1.5"
                  collapse-tags
                  filterable
                  multiple
                  clearable
                >
                  <el-option
                    v-for="item in storeList"
                    :key="item.id"
                    :label="item.shopName"
                    :value="item.id + ''"
                /></el-select>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  class="w-15 ml-4"
                  :loading="isLoading"
                  @click="search"
                >
                  查询
                </el-button></el-form-item
              >
            </el-form>
            <div>
              <el-button
                type="primary"
                @click="openFillFeeDialog"
                :loading="loading"
                class=""
                v-hasPermi="['erp:financialStatement:append']"
                >新增</el-button
              >

              <el-button
                type="danger"
                @click="delList"
                :loading="loading"
                :disabled="selection.length === 0"
                class=""
                v-hasPermi="['erp:financialStatement:delete']"
                >批量删除</el-button
              >
            </div>
          </div>
        </div>
        <wrapper>
          <qy-table
            ref="tableRef"
            v-compute.target
            v-loading="isLoading"
            :data="list"
            border
            height="100%"
            tooltip-effect="dark"
            row-key="uniqueKey"
            @selection-change="selectionChange"
          >
            <cols />
          </qy-table>
        </wrapper>
        <Pagination
          v-show="total > 0"
          v-model:page="query.page"
          v-model:limit="query.pageSize"
          v-compute
          :total="total"
          @pagination="getList"
        />
      </div>
    </div>
    <fillFeeDialog
      v-if="dialogOpen"
      :open="dialogOpen"
      :data="editData"
      :storeList="storeList"
      @close="dialogOpen = false"
      @save="saveData"
    ></fillFeeDialog>
  </div>
</template>

<script setup name="FinancialStatement" lang="jsx">
import { nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { FinanceAPI } from '@api/index'
import to from 'await-to-js'
import {
  dayjs,
  ElMessage,
  ElMessageBox,
  ElDialog,
  ElButton
} from 'element-plus'
import {
  useCol,
  useFormItem,
  useHeight,
  useAfterSubmit,
  useCreateInstance,
  useSyncQueryParams
} from '@qiyin/hooks'
import downloadPlugin from '@/plugins/download'
import qyDialog from '@qiyin/components/qyDialog'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import PermissionApi from '@qiyin/api/__generated__/PermissionApi'

import fillFeeDialog from './components/fillFeeDialog.vue'
import { useNow } from '@vueuse/core'
import { getErpShopList } from '@/api/login'
const now = useNow()
const currentMonth = dayjs(now.value).format('YYYY-MM')
// import { spanMethod, getSpanArr } from '@qiyin/utils'
useAfterSubmit(getList)
const isLoading = ref(false)
const total = ref(0)
const list = ref([])
const router = useRouter()
const syncLoading = ref(false)
const tableRef = ref(null)
const loading = ref(false)

const dialogOpen = ref(false)
const storeList = ref([])
const editData = ref(null)
const { wrapper, vCompute } = useHeight({
  defaultHeight: '170px'
})
const lists = ref([
  { label: '已完成', value: 1 },
  {
    label: '未完成',
    value: 0
  }
])
const option = ref([
  { label: '未完成', value: 0 },
  {
    label: '已提交',
    value: 1
  },
  {
    label: '生产退回',
    value: 2
  },
  {
    label: '冻结',
    value: 3
  },
  {
    label: '排单完成',
    value: 4
  },
  {
    label: '生产中',
    value: 5
  },
  {
    label: '生产完成',
    value: 6
  }
])
const selection = ref([])

const dialogOpen2 = ref(false)
const radio = ref('AI')
const type = ref()
const orderDetail = ref()
const checkedList = ref([])
const shopList = ref([])
const deptList = ref([])
const userList = ref([])
const createInstance = useCreateInstance()
// const { modelForm, formItems, formItem, reset } = useFormItem(
//   [

//     // {
//     //   type: "select",
//     //   key: "submitStatus",
//     //   label: "提交状态",
//     //   value: "未提交",
//     //   options: option.value,
//     //   props: {
//     //     clearable: true,
//     //   },
//     // },
//   ],
//   { syncQuery: true, compact: true }
// );

const query = reactive({
  page: 1,
  pageSize: 20,
  storeList: [],
  month: ''
})

useSyncQueryParams(query)

const { cols } = useCol(
  [
    {
      type: 'setup',
      width: 50
    },
    {
      type: 'selection'
    },
    {
      label: '店铺',
      prop: 'shopName'
    },
    {
      label: '记录日期',
      prop: 'recordDate',
      render(h, { row }) {
        return <div>{row.recordDate}</div>
      }
    },
    {
      label: '常规费用',
      prop: 'regularExpenses',
      render(h, { row }) {
        return <div>{row.regularExpenses / 100}</div>
      }
    },
    {
      label: '推广费用',
      prop: 'promotionFee',
      render(h, { row }) {
        return <div>{row.promotionFee / 100}</div>
      }
    },
    {
      label: '钉钉报销费用',
      prop: 'dingtalkReimbursement',
      render(h, { row }) {
        return <div>{row.dingtalkReimbursement / 100}</div>
      }
    },
    {
      label: '员工工资',
      prop: 'employeeSalary',
      render(h, { row }) {
        return <div>{row.employeeSalary / 100}</div>
      }
    },
    {
      label: '运营费用',
      prop: 'operationSalary',
      render(h, { row }) {
        return <div>{row.operationSalary / 100}</div>
      }
    },

    {
      label: '快递费',
      prop: 'expressFee',
      render(h, { row }) {
        return <div>{row.expressFee / 100}</div>
      }
    },
    {
      label: '公摊费用',
      prop: 'sharedCosts',
      render(h, { row }) {
        return <div>{row.sharedCosts / 100}</div>
      }
    },

    {
      label: '操作',
      type: 'menu',
      fixed: 'right',
      menus: [
        {
          label: '编辑',
          permission: ['erp:financialStatement:edit'],
          function({ row, col }) {
            editData.value = row
            dialogOpen.value = true
          }
        },
        {
          label: '删除',
          type: 'danger',
          permission: ['erp:financialStatement:delete'],
          function({ row, col }) {
            del(row)
          }
        }
      ]
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true,
    id: 'designersList'
  }
)

function selectionChange(val) {
  selection.value = val
}
const search = () => {
  query.page = 1
  getList()
}
async function getList() {
  isLoading.value = true
  if (query.month) {
    const [year, month] = query.month.split('-').map(Number)
    // 获取当月第一天
    query.createStartTime = `${year}-${month.toString().padStart(2, '0')}-01`
    // 获取当月最后一天
    const lastDay = new Date(year, month, 0).getDate()
    query.createEndTime = `${year}-${month
      .toString()
      .padStart(2, '0')}-${lastDay.toString().padStart(2, '0')}`
  } else {
    query.createStartTime = ''
    query.createEndTime = ''
  }
  const [err, res] = await to(
    FinanceAPI.page({
      ...query
    })
  )
  if (!err) {
    list.value = res.data.records
    // 将日期字符串中的' 00:00:00'去掉，仅保留日期部分
    list.value = res.data.records.map((item) => {
      // 针对所有字符串属性，移除' 00:00:00'
      const newItem = { ...item }
      Object.keys(newItem).forEach((key) => {
        if (
          typeof newItem[key] === 'string' &&
          newItem[key].endsWith(' 00:00:00')
        ) {
          newItem[key] = newItem[key].replace(' 00:00:00', '')
        }
      })
      return newItem
    })
    total.value = res.data.total
    isLoading.value = false
  }
}

function handleCheck(value, row) {
  const order = list.value.filter((i) => i.thirdOrderNo === row.thirdOrderNo)
  for (const o of order) {
    tableRef.value.toggleRowSelection(o, value)
  }
  row.__checked = !row.__checked
  if (row.__checked) {
    checkedList.value.push(row)
  } else {
    checkedList.value.filter((i) => i.thirdOrderNo !== row.thirdOrderNo)
  }
}

const exportFile = async () => {
  syncLoading.value = true
  await downloadPlugin.nameSave(
    '/shop/getShopFinance',
    {
      data: {
        ...query
      }
    },
    `店铺财务记录.xlsx`,
    'POST',
    () => {
      loading.value = false
    },
    () => {
      loading.value = false
    }
  )
  syncLoading.value = false
}

const init = async () => {
  const res = await getErpShopList({
    page: 1,
    pageSize: 999
  })
  storeList.value = res?.data?.records

  if (!query.month) {
    query.month = currentMonth
  }
  getList()
}
const openFillFeeDialog = async () => {
  editData.value = null
  dialogOpen.value = true
}
const saveData = async (data) => {
  const body = {
    ...data,
    regularExpenses: Math.round(Number(data.regularExpenses) * 100),
    promotionFee: Math.round(Number(data.promotionFee) * 100),
    dingtalkReimbursement: Math.round(Number(data.dingtalkReimbursement) * 100),
    employeeSalary: Math.round(Number(data.employeeSalary) * 100),
    operationSalary: Math.round(Number(data.operationSalary) * 100),
    expressFee: Math.round(Number(data.expressFee) * 100),
    sharedCosts: Math.round(Number(data.sharedCosts) * 100),
    recordDate: data.recordDate.includes(' 00:00:00')
      ? data.recordDate
      : data.recordDate + ' 00:00:00'
  }

  if (editData.value) {
    const [err, res] = await to(
      FinanceAPI.update({
        ...body
      })
    )
    if (!err) {
      ElMessage.success('修改成功')
      getList()
      dialogOpen.value = false
    }
  } else {
    const [err, res] = await to(
      FinanceAPI.add({
        ...body
      })
    )
    if (!err) {
      ElMessage.success('新增成功')
      getList()
      dialogOpen.value = false
    }
  }
}
const del = async (row) => {
  ElMessageBox({
    title: '删除记录',
    message: '确认要删除该记录吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await FinanceAPI.delete([row.recordId])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getList()
        done()
      } else {
        done()
      }
    }
  })
}
const delList = async (row) => {
  ElMessageBox({
    title: '删除记录',
    message: '确认要删除选中的记录吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await FinanceAPI.delete(
          selection.value.map((i) => i.recordId)
        )
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getList()
        done()
      } else {
        done()
      }
    }
  })
}
init()
// getList();
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }
}
</style>

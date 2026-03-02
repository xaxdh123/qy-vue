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
                  v-model="query.codes"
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
                    :key="item.shopCode"
                    :label="item.shopName"
                    :value="item.shopCode"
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
                @click="exportFile"
                :loading="loading"
                class=""
                v-hasPermi="['erp:shopFinance:export']"
                >导出</el-button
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
  </div>
</template>

<script setup name="ShopFinance" lang="jsx">
import { nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ShopAPI } from '@api/index'
import to from 'await-to-js'
import { dayjs, ElButton } from 'element-plus'
import {
  useCol,
  useFormItem,
  useHeight,
  useAfterSubmit,
  useCreateInstance,
  useSyncQueryParams
} from '@qiyin/hooks'
import downloadPlugin from '@/plugins/download'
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
const storeList = ref([])
const { wrapper, vCompute } = useHeight({
  defaultHeight: '170px'
})

const selection = ref([])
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
  month: '',
  codes: []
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
      label: '主营业务收入',
      prop: 'incomeTotal',
      render(h, { row }) {
        return <div>{row.incomeTotal / 100}</div>
      }
    },
    {
      label: '主营业务成本',
      prop: 'costTotal',
      render(h, { row }) {
        return <div>{row.costTotal / 100}</div>
      }
    },
    {
      label: '线上退款',
      prop: 'onlineRefund',
      render(h, { row }) {
        return <div>{row.onlineRefund / 100}</div>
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
      prop: 'operationExpenses',
      render(h, { row }) {
        return <div>{row.operationExpenses / 100}</div>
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
      label: '快递费',
      prop: 'expressFee',
      render(h, { row }) {
        return <div>{row.expressFee / 100}</div>
      }
    },
    {
      label: '利润',
      prop: 'profit',
      render(h, { row }) {
        return <div>{row.profit / 100}</div>
      }
    },
    {
      label: '成本收入比',
      prop: 'costIncomeRate',
    
    },
    {
      label: '推广费收入比',
      prop: 'expensesIncomeRate',
     
    },
    {
      label: '利润收入比',
      prop: 'profitIncomeRate',
    
    },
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
    query.createEndTime = `${year}-${month.toString().padStart(2, '0')}-${lastDay.toString().padStart(2, '0')}`
  } else {
    query.createStartTime = ''
    query.createEndTime = ''
  }
  const [err, res] = await to(
    ShopAPI.getShopFinance({
      ...query
    })
  )
  if (!err) {
    list.value = res.data.records

    total.value = res.data.total
    isLoading.value = false
  }
}

const exportFile = async () => {
  syncLoading.value = true
  await downloadPlugin.nameSave(
    '/shop/exportShopFinance',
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

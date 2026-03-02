<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div
          class="flex items-center justify-between space-x-1 text-2xl font-bold mb-2 text-black"
        ></div>
        <div v-compute>
          <div v-compute class="flex justify-between">
            <el-form size="small" class="flex">
              <el-form-item>
                <el-date-picker
                  v-model="dateRange"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  format="YYYY-MM-DD HH:mm:ss"
                  type="datetimerange"
                  range-separator="-"
                  class="mr-1.5"
                  :default-time="[
                    new Date(2000, 1, 1, 0, 0, 0),
                    new Date(2000, 1, 1, 23, 59, 59)
                  ]"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                />
              </el-form-item>
              <el-form-item label="所属部门">
                <el-select
                  v-model="query.designerDeptName"
                  placeholder="请选择部门"
                  class="mr-1.5"
                  style="width: 240px"
                  clearable
                  @change="search"
                >
                  <el-option
                    v-for="item in deptList"
                    :key="item.deptId"
                    :label="item.deptName"
                    :value="item.deptName"
                  />
                </el-select>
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
                    :value="item.id"
                /></el-select>
              </el-form-item>
              <el-form-item label="设计师">
                <!-- <div class="mr-1.5 flex items-center">
                  <SelectStaffByRole
                    v-model="query.userIdList"
                    @done="search"
                    @change="
                      (val) => {
                        query.userIdList = val;
                        search();
                      }
                    "
                  />
                </div> -->
                <el-input
                  v-model="query.designerName"
                  class="mr-1.5"
                  :disabled="designerNameFlag"
                  @keydown.enter.prevent="search"
                ></el-input>
              </el-form-item>
              <!-- <form-items class="mr-2" @keydown.enter="handleQuery()" /> -->
              <el-form-item label="订单编号">
                <el-input
                  v-model="query.systemOrderNo"
                  class="mr-1.5"
                  @keydown.enter.prevent="search"
                ></el-input>
              </el-form-item>
              <el-form-item label="设计工单号">
                <el-input
                  v-model="query.code"
                  class="mr-1.5"
                  @keydown.enter.prevent="search"
                ></el-input>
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
                v-hasPermi="['erp:designCommissionsList:export']"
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
            row-key="produceFlowId"
            @selection-change="selectionChange"
            @row-click="handleRowClick"
            :span-method="
              (row) => {
                return spanMethod(row, ['thirdOrderNo', 'flowProduceNo'], list)
              }
            "
          >
            <cols />
          </qy-table>
        </wrapper>
        <div class="text-right text-lg">
          <span>合计：{{ sum }}</span>
        </div>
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

<script setup name="DesignCommissionsList" lang="jsx">
import { useRouter } from 'vue-router'
import { DesignAPI, FlowAPI } from '@api/index'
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
  useCreateInstance
} from '@qiyin/hooks'
import downloadPlugin from '@/plugins/download'
// import Deal from './component/addDeal.vue'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import { spanMethod } from '@qiyin/utils'
import useUserStore from '@/store/modules/user'
import PermissionApi from '@qiyin/api/__generated__/PermissionApi'
useAfterSubmit(getList)
const isLoading = ref(false)
const total = ref(0)
const list = ref([])
const router = useRouter()
const syncLoading = ref(false)
const tableRef = ref(null)
const loading = ref(false)
const designerNameFlag = ref(false)
const storeFlag = ref(false)
const sum = ref(0)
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
  { label: '待确认', value: -2 },
  { label: '未财审', value: -1 },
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
const dialogOpen = ref(false)
const dialogOpen2 = ref(false)
const radio = ref('AI')
const type = ref()
const orderDetail = ref()
const checkedList = ref([])
const shopList = ref([])
const dateRange = ref([])
const userStore = useUserStore()
const storeList = ref([])
const deptList = ref([])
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
  systemOrderNo: '',
  posName: '',
  auditOpName: '',
  opThirdNick: '',
  code: '',
  flag: '',
  picUrl: '',
  manuscriptType: '',
  sputitles: '',
  orderCode: '',
  filepath: '',
  title: '',
  buyerNick: '',
  supplierName: '',
  status: '',
  workerName: '',
  workerThirdNick: '',
  createTime: '',
  lockReasonName: '',
  remark: '',
  orderRemark: '',
  fileData: '',
  updateTime: '',
  page: 1,
  pageSize: 20,
  createStartTime: '',
  createEndTime: '',
  productCodes: [],
  flowProduceNo: '',
  designerDeptName: '',
  userIdList: [],
  designFileType: '',
  createStartTime: '',
  createEndTime: '',
  storeList: []
})

const { cols } = useCol(
  [
    {
      type: 'setup'
    },

    {
      label: '订单信息',
      prop: 'thirdOrderNo'
    },

    {
      label: '生产大单号',
      prop: 'flowProduceNo',
      width: 160
    },

    {
      label: '设计单号',
      prop: 'designCode',
      width: 160
    },

    {
      label: '货品名称',

      prop: 'flowProductName',
      width: 160
    },
    {
      label: '货品编号',
      prop: 'flowProductCode'
    },

    {
      label: '款数',
      prop: 'productStyleCount'
    },
    {
      label: '部门',
      prop: 'deptName'
    },
    {
      label: '店铺',
      prop: 'flowStoreName'
    },
    {
      label: '设计师',
      prop: 'designerName'
    },

    {
      label: '提成金额',
      prop: 'designerCommission',
      render(h, { row }) {
        return <div>{row.designerCommission / 100}</div>
      }
    }

    // {
    //   label: "操作",
    //   prop: "setting",
    //   fixed: "right",
    //   showOverflowTooltip: false,
    //   render(h, { row }) {
    //     return (
    //       <div>
    //         <elButton
    //           size="small"
    //           type="success"
    //           onClick={() => {
    //             router.push({
    //               name: "EditRoyaltyStrategy",
    //               query: {
    //                 code: row,
    //               },
    //             });
    //           }}
    //         >
    //           编辑
    //         </elButton>
    //       </div>
    //     );
    //   },
    // },
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true,
    id: 'designCommissionsList'
  }
)

function selectionChange(val) {
  selection.value = val
}

function handleRowClick(row) {
  console.log(row)
}

const search = () => {
  query.page = 1
  getList()
}
watch(
  () => dateRange.value,
  () => {
    search()
  }
)

async function getList() {
  // if (
  //   !["admin", "manageAll", "aftersaler"].some((i) => userStore.roles.includes(i)) &&
  //   query.storeList.length == 0
  // ) {

  //   return;
  // }
  if (storeFlag.value && query.storeList.length == 0) {
    return ElMessage.error('店铺不能为空')
  }
  isLoading.value = true

  const body = {
    ...query,

    designerDeptName: query.designerDeptName
      ? query.designerDeptName.trim()
      : '',
    systemOrderNo: query.systemOrderNo.trim(),
    code: query.code.trim()
  }
  if (dateRange.value?.length) {
    body.createStartTime = dateRange.value[0]
    body.createEndTime = dateRange.value[1]
  } else {
    body.createStartTime = ''
    body.createEndTime = ''
  }
  const [err, res] = await to(DesignAPI.getDesignCommissionPage(body))
  if (!err) {
    list.value = res.data.records
    total.value = res.data.total
    sum.value = res.data.totalCommission / 100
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
const getShop = async () => {
  const res = await DesignAPI.getShopMap()
}
const exportFile = async () => {
  syncLoading.value = true
  const body = {
    ...query,

    designerDeptName: query.designerDeptName.trim(),
    systemOrderNo: query.systemOrderNo.trim(),
    code: query.code.trim()
  }
  if (dateRange.value?.length) {
    body.createStartTime = dateRange.value[0]
    body.createEndTime = dateRange.value[1]
  } else {
    body.createStartTime = ''
    body.createEndTime = ''
  }
  await downloadPlugin.nameSave(
    '/design/commissionExport',
    {
      data: body
    },
    `设计提成列表.xlsx`,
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
  await userStore.getUserShops()
  storeList.value = userStore.shops

  // console.log(1, userStore.roles, storeList.value?.length)
  if (
    !['admin', 'manageAll', 'aftersaler', 'designAll'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    if (storeList.value?.length > 0) {
      query.storeList = storeList.value.map((i) => i.id)
    }
    storeFlag.value = true
    if (!userStore.roles.includes('manager')) {
      if (userStore.roles.includes('designer')) {
        query.userIdList = [userStore.userId]
        query.designerName = userStore.name
        designerNameFlag.value = true
      }
    }
  }
  const today = dayjs()
  const firstDayOfMonth = today.startOf('month').format('YYYY-MM-DD HH:mm:ss')
  const currentDay = today.format('YYYY-MM-DD')
 
  dateRange.value = [firstDayOfMonth, currentDay+' 23:59:59']
  // getList();
}
const getDeptList = async () => {
  const res = await PermissionApi.listUsingGET()
  deptList.value = res.data
}
getDeptList()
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

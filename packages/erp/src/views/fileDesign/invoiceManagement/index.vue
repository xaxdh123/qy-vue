<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div>
        <div v-compute>
          <div class="flex justify-between">
            <el-form
              v-bind="getFormProps()"
              label-position="top"
              size="small"
              class="flex flex-wrap gap-1"
            >
              <form-items class="w-[140px]" />
              <!-- <form-items class="mr-2" @keydown.enter="handleQuery()" /> -->

              <el-form-item class="mt-7">
                <el-button
                  type="primary"
                  class="w-15"
                  :loading="isLoading"
                  @click="search"
                >
                  查询
                </el-button>
                <SaveComponent class="ml-2" />
              </el-form-item>
            </el-form>
            <div class="flex items-end">
              <el-button
                type="primary"
                @click="
                  () => {
                    dialogOpen = true
                    editData.value = []
                    tableRef.clearSelection()
                  }
                "
                class=""
                v-hasPermi="['erp:invoiceManagement:append']"
                >导入</el-button
              >
              <el-button
                type="primary"
                @click="
                  () => {
                    dialogOpen = true
                    editData = selection
                  }
                "
                :disabled="selection.length === 0"
                class=""
                v-hasPermi="['erp:invoiceManagement:edit']"
                >批量编辑</el-button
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
            row-key="id"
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
    <Sheet
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      @handleExportData="handleExportData"
      :editData="editData"
    ></Sheet>
  </div>
</template>

<script setup name="InvoiceManagement" lang="jsx">
import { useRouter } from 'vue-router'
import { InvoiceAPI } from '@api/index'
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
import Sheet from './sheet.vue'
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
const editData = ref([])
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
const labelList = {
  shopName: '店铺名称',
  nickName: '昵称',
  orderNo: '订单编号',
  invoiceType: '发票类型',
  buyerName: '客户名称',
  buyerTaxNo: '纳税人编号',
  buyerAddress: '客户地址',
  buyerPhone: '客户电话',
  buyerBankName: '客户开户行',
  buyerBankAccount: '银行账号',
  remark: '备注',
  buyerEmail: '客户邮箱',
  itemName: '品名',
  quantity: '数量',
  amount: '金额',
  taxDiskInfo: '开票税盘',
  invoiceDate: '开票日期',
  invoiceNo: '发票编号'
}

const { modelForm, formItems, getFormProps, SaveComponent } = useFormItem(
  Object.entries(labelList).map((i) => {
    return {
      key: i[0],
      label: i[1]
    }
  }),
  { compact: true, id: 'invoiceManagementList' }
)
const query = reactive(
  Object.keys(labelList).reduce(
    (acc, key) => {
      acc[key] = ''
      return acc
    },
    {
      page: 1,
      pageSize: 20
    }
  )
)

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection',
      width: 55
    },
    {
      label: 'id',
      prop: 'id'
    },

    {
      label: '店铺名称',
      prop: 'shopName',
      width: 160
    },

    {
      label: '昵称',
      prop: 'nickName',
      width: 160
    },

    {
      label: '订单编号',
      prop: 'orderNo',
      width: 180
    },
    {
      label: '发票类型',
      prop: 'invoiceType',
      width: 140
    },
    {
      label: '购买方名称',
      prop: 'buyerName',
      width: 150
    },

    {
      label: '购买方纳税人识别号数',
      prop: 'buyerTaxNo',
      width: 190
    },
    {
      label: '购买方地址',
      prop: 'buyerAddress',
      width: 140
    },
    {
      label: '购买方电话',
      prop: 'buyerPhone',
      width: 140
    },
    {
      label: '购买方开户银行',
      prop: 'buyerBankName',
      width: 140
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      label: '购买方邮箱',
      prop: 'buyerEmail',
      width: 140
    },
    {
      label: '品名',
      prop: 'itemName'
    },
    {
      label: '数量',
      prop: 'quantity'
    },
    {
      label: '金额',
      prop: 'amount',
      render(h, { row }) {
        return <div>{row.amount}</div>
      }
    },
    {
      label: '开票税盘信息',
      prop: 'taxDiskInfo',
      width: 140
    },
    {
      label: '开票日期',
      prop: 'invoiceDate'
    },
    {
      label: '发票编号',
      prop: 'invoiceNo'
    },

    {
      label: '操作',
      prop: 'setting',
      fixed: 'right',
      type: 'menu',
      menus: [
        {
          label: '编辑',

          permission: ['erp:invoiceManagement:edit'],
          function({ row }) {
            editData.value = [row]

            dialogOpen.value = true
          }
        }
      ]
      //   render(h, { row }) {
      //     return (
      //       <div>
      //         <elButton
      //           size="small"
      //           type="success"
      //           v-hasPermi="['erp:invoiceManagement:edit']"
      //           onClick={() => {
      //             editData.value = JSON.parse(JSON.stringify(row))
      //             editData.value.amount = editData.value.amount / 100
      //             dialogOpen.value = true
      //           }}
      //         >
      //           编辑
      //         </elButton>
      //       </div>
      //     )
      //   }
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true,
    id: 'invoiceManagementList'
  }
)

function selectionChange(val) {
  selection.value = val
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
  isLoading.value = true

  const body = {
    ...query,
    ...modelForm
  }

  const [err, res] = await to(InvoiceAPI.getInvoicePage(body))
  if (!err) {
    list.value = res.data.records
    total.value = res.data.total

    isLoading.value = false
  }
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
  getList()
}

const handleExportData = async (arr, obj) => {
  dialogOpen.value = false
  editData.value = null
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

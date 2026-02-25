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
              <el-form-item label="所属部门">
              
                <el-select
                  v-model="query.designerDeptName"
                  placeholder="请选择部门"
                   class="mr-1.5"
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
              <el-form-item label="设计师">
                <!-- <el-select
                  v-model="query.userIdList"
                  placeholder="请选择部门"
                   class="mr-1.5"
                  clearable
                  @change="search"
                  multiple
                  collapse-tags
                  
                >
                  <el-option
                    v-for="item in userList"
                    :key="item.userId"
                    :label="item.userName"
                    :value="item.userId"
                  />
                </el-select> -->
                <div class="mr-1.5 flex items-center">
                  <SelectStaffByRole
                    v-model="query.userIdList"
                    @done="search"
                    @change="
                      (val) => {
                        query.userIdList = val
                        search()
                      }
                    "
                  />
                </div>
              </el-form-item>
              <!-- <form-items class="mr-2" @keydown.enter="handleQuery()" /> -->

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
                v-hasPermi="['erp:designersList:export']"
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
            :span-method="
              (row) => {
                return spanMethod(
                  row,
                  ['shopName', 'designerName', 'sharedIdCount,designerName'],
                  list
                )
              }
            "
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

<script setup name="DesignersList" lang="jsx">
import { nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { DesignAPI, FlowAPI, RequestAPI } from '@api/index'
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
import Tooltip from './components/tooltip.vue'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import PermissionApi from '@qiyin/api/__generated__/PermissionApi'
// import { spanMethod, getSpanArr } from '@qiyin/utils'
useAfterSubmit(getList)
const isLoading = ref(false)
const total = ref(0)
const list = ref([])
const router = useRouter()
const syncLoading = ref(false)
const tableRef = ref(null)
const loading = ref(false)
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
  isManager: 0
})

const { cols } = useCol(
  [
    {
      type: 'setup'
    },

    {
      label: '部门',
      prop: 'shopName'
    },
    {
      label: '设计师',
      prop: 'designerName'
    },
    {
      label: '共享单数',
      prop: 'sharedIdCount',
      render(h, { row }) {
        return <Tooltip data={row}></Tooltip>
      }
    },
    {
      label: '单数',
      prop: 'order_count'
    },
    {
      label: '产品分类',
      prop: 'flowProductCateName'
    },
    {
      label: '提成金额',
      prop: 'commission',
      render(h, { row }) {
        return <div>{row.commission / 100}</div>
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

  const [err, res] = await to(
    DesignAPI.getDesignerCommissionPage({
      ...query,

      designerDeptName: query.designerDeptName? query.designerDeptName.trim():''
    })
  )
  if (!err) {
    let arr = []
    list.value = []
    res.data.records.forEach((item, index) => {
      item.sharedIdCount = `${item.sharedIdCount}`
      item.productCateStats.forEach((item2) => {
        let obj = {
          ...item,
          ...item2
        }
        arr.push(obj)
      })
    })

    list.value = arr
    list.value.sort((a, b) => {
      if (a.shopName === b.shopName) return 0
      return a.shopName > b.shopName ? 1 : -1
    })
    list.value = list.value.map((item, index) => {
      return {
        ...item,
        uniqueKey: `${item.designerId}_${index}`
      }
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
const getShop = async () => {
  const res = await DesignAPI.getShopMap()
}
const exportFile = async () => {
  syncLoading.value = true
  await downloadPlugin.nameSave(
    '/design/designerCommissionExport',
    {
      data: {
        ...query
      }
    },
    `设计师提成列表.xlsx`,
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
function spanMethod({ row, column, rowIndex, columnIndex }, key, data) {
  // 定义需要合并的列字段
  const fields = key
  // 当前行的数据
  const cellValue = row[column.property]

  // 如果是sharedIdCount列，则根据designerName进行合并
  if (column.property === 'sharedIdCount') {
    const designerName = row.designerName
    // 上一行数据
    const prevRow = data[rowIndex - 1]
    // 下一行数据
    let nextRow = data[rowIndex + 1]

    // 当上一行的designerName等于当前行时，当前行单元格隐藏
    if (prevRow && prevRow.designerName === designerName) {
      return { rowspan: 0, colspan: 0 }
    } else {
      // 反之，则循环判断若下一行designerName等于当前行，则当前行开始进行合并单元格
      let countRowspan = 1 // 用于合并计数多少单元格
      while (nextRow && nextRow.designerName === designerName) {
        nextRow = data[++countRowspan + rowIndex]
      }
      if (countRowspan > 1) {
        return { rowspan: countRowspan, colspan: 1 }
      }
    }
  }

  // 其他列按原逻辑处理
  if (cellValue && fields.includes(column.property)) {
    const prevRow = data[rowIndex - 1]
    let nextRow = data[rowIndex + 1]
    if (prevRow && prevRow[column.property] === cellValue) {
      return { rowspan: 0, colspan: 0 }
    } else {
      let countRowspan = 1
      while (nextRow && nextRow[column.property] === cellValue) {
        nextRow = data[++countRowspan + rowIndex]
      }
      if (countRowspan > 1) {
        return { rowspan: countRowspan, colspan: 1 }
      }
    }
  }
}
const getDeptList = async () => {
  const res = await PermissionApi.listUsingGET()
  deptList.value = res.data
}
const getUserList = async () => {

  const [err, res] = await to(RequestAPI.getDesigner());
  if (!err) {
  userList.value = res.rows;

  }
};

getUserList()
getDeptList()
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

<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div class="flex items-center justify-between space-x-1 text-2xl font-bold mb-2 text-black"></div>
        <div v-compute>
          <div v-compute class="">
            <qy-query-form label-position="top" size="small" v-model="queryForm" :model :options="{
              syncQuery: true,
              compact: true,
              id: 'DesignSheetListQueryForm'
            }" :query-loading="isLoading" @query="search" item-draggable>
              <div class="flex m-qf-sm ml-2">
                待设计数量：{{ pendingAssignCount }}
              </div>
            </qy-query-form>
          </div>
        </div>
        <wrapper>
          <qy-table ref="tableRef" v-compute.target v-loading="isLoading" :data="list" border height="100%"
            tooltip-effect="dark" row-key="produceFlowId" @selection-change="selectionChange"
            @row-click="handleRowClick">
            <cols />
          </qy-table>
        </wrapper>

        <Pagination v-show="total > 0" v-model:page="query.page" v-model:limit="query.pageSize" v-compute :total="total"
          @pagination="getList" />
      </div>
    </div>
  </div>
</template>

<script setup name="BulletinBoard" lang="jsx">
import { useRouter } from 'vue-router'
import { DesignAPI, RequestAPI } from '@api/index'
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
import { defineFormModel } from '@qiyin/components/qyQueryForm'
import { reactive, render } from 'vue'
import { addPropertyToTree } from '@qiyin/utils'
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
const designerList = ref([])
const isAdmin = ref(false)
const pendingAssignCount = ref(0)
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
const queryForm = ref({
  userIdList: [],
  deptId: ''
})
const checkedList = ref([])
const shopList = ref([])
const dateRange = ref([])
const typeList = ref([])
const typeList2 = ref([])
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
const model = defineFormModel(
  computed(() => {
    return [
      {
        label: '创建日期',
        key: 'dateRange',
        type: 'date',
        props: {
          onChange(val) {
            search()
          },
          type: 'datetimerange',
          // valueFormat: 'YYYY-MM-DD HH:mm:ss',
          // format: 'YYYY-MM-DD HH:mm:ss',
          rangeSeparator: '-',
          disabledDate: (date) => {
            const now = dayjs()
            // 禁止选择当前日期往前推6个月之前的日期
            return dayjs(date).isBefore(now.subtract(6, 'month').startOf('day'))
          }
        }
        // value: [
        //   dayjs().subtract(3, 'month').format('YYYY-MM-DD hh:mm:ss'),
        //   dayjs().format('YYYY-MM-DD hh:mm:ss')
        // ]
      },

      {
        label: '设计师',
        key: 'userIdList',
        type: 'select',
        props: {
          placeholder: '请选择设计师',
          style: { width: '240px' },
          collapseTags: true,
          filterable: true,
          multiple: true,
          clearable: true
        },
        options: computed(() =>
          designerList.value.map((i) => ({
            label: i.nickName,
            value: i.userId
          }))
        )
      },
      {
        label: '部门',
        key: 'deptId',
        render(h, { }) {
          return (
            <ElTreeSelect
              v-model={queryForm.value.deptId}
              data={deptList.value}
              check-strictly
              render-after-expand={false}
              clearable
              filterable
              onChange={(val) => {
                getList()
              }}
            />
          )
        }
      }
    ]
  })
)

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      label: '设计师ID',
      prop: 'designerId'
    },
    {
      label: '设计师',
      prop: 'designerName'
    },

    {
      label: '平均初稿时间',
      prop: 'avgFirstDraftHours'
    },

    {
      label: '平均定稿时间',
      prop: 'avgFinalDraftHours'
    },

    {
      label: '待设计数量',

      prop: 'pendingDesignCount'
    },
    {
      label: '设计中数量',

      prop: 'designingCount'
    },
    {
      label: '已初稿数量',

      prop: 'firstDraftCount'
    },
    {
      label: '已定稿数量',

      prop: 'finalizedCount'
    },
    {
      label: '总计任务数',

      prop: 'totalCount'
    },
    {
      label: '设计师状态',

      prop: 'designerStatus',
      render(h, { row }) {
        return <div>{row.designerStatus == 0 ? '在线' : '挂起'}</div>
      }
    },
    {
      label: '操作',
      fixed: 'right',
      type: 'menu',
      menus({ row }) {
        return [
          {
            label: row.designerStatus == 0 ? '挂起' : '在线',
            permission: ['erp:bulletinBoard:status'],
            async function() {
              // edit(row, col.$index)
              const res = await DesignAPI.changeDesignerStatus({
                userIdList: [row.designerId],
                status: row.designerStatus == 0 ? 1 : 0
              })
              if (res.code == 200) {
                ElMessage.success('修改状态成功')
                getList()
              }
            }
          }
        ]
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
    id: 'bulletinBoardList'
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
// watch(
//   () => dateRange.value,
//   () => {
//     search()
//   }
// )

async function getList() {
  // if (
  //   !["admin", "manageAll", "aftersaler"].some((i) => userStore.roles.includes(i)) &&
  //   query.storeList.length == 0
  // ) {

  //   return;
  // }
  //   if (storeFlag.value && query.storeList.length == 0) {
  //     return ElMessage.error('店铺不能为空')
  //   }
  isLoading.value = true

  const body = {
    ...query,
    ...queryForm.value
  }
  if (queryForm.value.dateRange?.length) {
    body.createStartTime = queryForm.value.dateRange[0]
    body.createEndTime = queryForm.value.dateRange[1]
  } else {
    body.createStartTime = ''
    body.createEndTime = ''
  }
  const [err, res] = await to(DesignAPI.getDesignDashboard(body))
  if (!err) {
    list.value = res.data.records
    total.value = res.data.total

    getPendingAssignCount()
    isLoading.value = false
  }
}
const getPendingAssignCount = async () => {
  const [err, res] = await to(DesignAPI.getPendingAssignCount())
  if (!err) {
    pendingAssignCount.value = res.data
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
  await getDesignerList()
  await getDeptList()
  await userStore.getUserShops()

  console.log(queryForm, 'userStore')
  storeList.value = userStore.shops

  getList()
}
const getDesignerList = async () => {
  loading.value = true
  const [err, res] = await to(RequestAPI.getDesigner())
  if (!err) {
    designerList.value = res.rows
  }


}

watch(
  () => queryForm.value.deptId,
  () => {
    if (queryForm.value.deptId) {
      queryForm.value.deptId = Number(queryForm.value.deptId)
    }
  }
)
const getDeptList = async () => {
  const res = await PermissionApi.deptTreeUsingGET()
  deptList.value = res.data
  addPropertyToTree(deptList.value, 'label', 'id')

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

  font-family: 'open sans',
  'Helvetica Neue',
  Helvetica,
  Arial,
  sans-serif;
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

<template>
  <div>
    <div v-compute>
      <el-form size="small" label-position="top" v-bind="getFormProps()" ref="formRef">
        <div class="flex flex-wrap gap-x-1">
          <form-items prop="flowNo" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 mt-7" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2 mt-2">
      <div class="flex items-center space-x-2">
        <el-button type="primary" plain @click="handleAdd()">新增</el-button>
        <el-button type="primary" plain @click="batchSettle()" :disabled="!selection.length">批量结算</el-button>
        <el-button type="primary" plain @click="batchAudit()" :disabled="!selection.length">批量审核</el-button>
        <!-- <el-button type="primary" plain @click="exportFile()">导出</el-button> -->
      </div>
    </div>
    <wrapper>
      <qy-table ref="tableRef" v-compute.target v-loading="loading" :data="list" border height="100%"
        :summary-method="getSummaries" show-summary tooltip-effect="dark" row-key="produceFlowId"
        @selection-change="handleSelect">
        <cols />
      </qy-table>
    </wrapper>
    <Pagination v-show="total > 0" v-model:page="query.page" v-model:limit="query.pageSize" v-compute :total="total"
      @pagination="handleQuery" />
  </div>
</template>

<script setup lang="jsx" name="TOrderList">
import to from 'await-to-js'
import { ref, reactive, computed, watch } from 'vue'
import {
  ElMessageBox,
  ElMessage,
  dayjs,
  ElDatePicker,
  ElButton
} from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import {
  ErpAfterSalesStatisticsAPI,
  RequestAPI,
  ShopAPI,
  TOrderAuditAPI,

} from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import {
  amountFormat,
  amountFormatter,
  timeFormat,
  YYYYMMDD
} from '@qiyin/utils'
import SelectStaffByRole from '@/components/SelectStaffByRole/index.vue'
import qyDialog from '@qiyin/components/qyDialog'
import SelectSellingware from '@qiyin/components/SelectSellingware'
import PermissionAPI from '@qiyin/api/__generated__/PermissionApi'
import downloadPlugin from '@/plugins/download'
import selectShops from '@/components/selectShops/index.vue'
const createInstance = useCreateInstance()
const { wrapper, vCompute } = useHeight()
const orders = ref([])
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const editRef = ref(null)
const selection = ref([])
const userList = ref([])
const shopList = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})
const auditStatusList = ref({
  0: '待审核',
  1: '通过',
  2: '驳回',
  3: '已结算'
})
const router = useRouter()
const handleSelectShopName = (item) => {
  modelForm.shopName = item.value
}
function handleSelect(select) {
  selection.value = select
}

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem(
  [
    {
      label: 'T单编号',
      key: 'torderNo'
    },
    {
      label: 'T单服务商编号',
      key: 'serviceProviderNo',
      type: 'string'
    },
    {
      label: 'T单服务商名称',
      key: 'serviceProvider',
      type: 'string'
    },
    {
      label: '关键词',
      key: 'keyword',
      type: 'string'
    },
    {
      label: '微信账号',
      key: 'wechatAccount',
      type: 'string'
    },
    {
      label: '审核人',
      key: 'auditor',
      value: '',
      type: 'select',
      options: computed(() =>
        userList.value.map((i) => ({
          label: i.nickName,
          value: i.userId
        }))
      ),
      props: {
        filterable: true,
        clearable: true,
      }
    },
    {
      label: '店铺',
      key: 'posCode',
      value: '',
      type: 'select',
      options: computed(() =>
        shopList.value.map((i) => ({
          label: i.shopName,
          value: i.shopCode
        }))
      ),
      props: {
        filterable: true,
        clearable: true,
      }
    },
    {
      label: '关联订单编号',
      key: 'relatedOrderNo',
      type: 'string'
    },
    {
      label: '状态',
      key: 'auditStatus',
      type: 'select',
      options: computed(() => {
        return Object.keys(auditStatusList.value).map((key) => ({
          label: auditStatusList.value[key],
          value: key
        }))
      })
    },
    {
      label: '创建时间',
      key: 'createTime',
      type: 'date',
      props: {
        type: 'datetimerange'
      }
    },
    {
      label: '审核时间',
      key: 'auditTime1',
      type: 'date',
      props: {
        type: 'datetimerange'
      }
    },
    {
      label: '结算时间',
      key: 'settlementTime1',
      type: 'date',
      props: {
        type: 'datetimerange'
      }
    }
  ],
  { compact: true }
)

async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    TOrderAuditAPI.getTOrderAuditPage({
      ...query,
      ...modelForm,
      createStartTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[0])
        : '',
      createEndTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[1])
        : '',
      auditStartTime: modelForm.auditTime1?.length
        ? YYYYMMDD(modelForm.auditTime1[0])
        : '',
      auditEndTime: modelForm.auditTime1?.length
        ? YYYYMMDD(modelForm.auditTime1[1])
        : '',
      settlementStartTime: modelForm.settlementTime1?.length
        ? YYYYMMDD(modelForm.settlementTime1[0])
        : '',
      settlementEndTime: modelForm.settlementTime1?.length
        ? YYYYMMDD(modelForm.settlementTime1[1])
        : '',

      createTime: null,
    })
  )
  if (!err) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}

const { cols } = useCol(
  [
    {
      type: 'selection',
      width: 60
    },
    {
      label: 'T单编号',
      prop: 'torderNo'
    },
    {
      label: '店铺',
      prop: 'posName'
    },
    {
      label: '关联订单编号',
      prop: 'relatedOrderNo'
    },
    {
      label: 'T单服务商编号',
      prop: 'serviceProviderNo'
    },
    {
      label: 'T单服务商名称',
      prop: 'serviceProvider'
    },
    {
      label: '关键词',
      prop: 'keyword'
    },
    {
      label: '微信账号',
      prop: 'wechatAccount'
    },
    {
      label: '佣金',
      prop: 'commission',
      render(h, { row }) {
        return <div>{amountFormatter(row.commission / 100)}</div>
      }
    },
    {
      label: '返款金额',
      prop: 'refundAmount',
      render(h, { row }) {
        return <div>{amountFormatter(row.refundAmount / 100)}</div>
      }
    },
    {
      label: '礼品名称',
      prop: 'gift'
    },
    {
      label: '礼品数量',
      prop: 'giftNum'
    },
    {
      label: '审核状态',
      prop: 'auditStatus',
      render(h, { row }) {
        return <div>{auditStatusList.value[row.auditStatus]}</div>
      }
    },
    {
      label: '审核备注',
      prop: 'auditRemark'
    },
    {

      label: '审核人',
      prop: 'auditorName'
    },
    {
      label: '审核时间',
      prop: 'auditTime',
      formatter: timeFormat
    },
    {
      label: '创建人',
      prop: 'createUserName'
    },
    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createTime'
    },
    {
      label: '结算人',
      prop: 'settlementName'
    },
    {
      label: '结算时间',
      formatter: timeFormat,
      prop: 'settlementTime'
    },
    {
      label: '平台SPU编码',
      prop: 'platformSpuCode'
    },
    {
      label: '操作',
      width: 90,
      type: 'menu',
      fixed: 'right',
      menus: [
        {
          label: '审核订单',
          async function({ row }, { setLoading }) {
            setLoading(true)
            const [err, res] = await to(
              TOrderAuditAPI.auditTOrder({
                auditStatus: 1,
                relatedOrderNo: row.relatedOrderNo,
                torderNo: row.torderNo
              })
            )
            if (!err) {
              ElMessage.success('审核成功')
              handleQuery()
            }
            setLoading(false)
          }
        },
        {
          label: '驳回审核',
          async function({ row }, { setLoading }) {
            setLoading(true)
            const [err, res] = await to(
              TOrderAuditAPI.auditTOrder({
                auditStatus: 2,
                relatedOrderNo: row.relatedOrderNo,
                torderNo: row.torderNo
              })
            )
            if (!err) {
              ElMessage.success('取消审核成功')
              handleQuery()
            }
            setLoading(false)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'TOrderListCol',
    width: 200,
    showOverflowTooltip: true
  }
)

const newTOrderForm = useFormItem([
  {
    label: '关键字',
    key: 'keyword',
    type: 'string',


  },
  {
    label: '微信账号',
    key: 'wechatAccount',
    type: 'string',

  },
  {
    label: '关联订单',
    key: 'relatedOrderNo',
    type: 'string',

  },
  {
    label: '佣金',
    key: 'commission',
    type: 'string',

  },
  {
    label: '礼品',
    key: 'giftName',
    type: 'string',

    render(h, { modelForm, Component }) {
      return (
        <div class="flex justify-between w-full">
          <Component readonly />
          <ElButton
            type="primary"
            onClick={() => {
              selectGift()
            }}
          >
            选择礼品
          </ElButton>
        </div>
      )
    }
  },
  {
    label: '礼品数量',
    key: 'giftNum',
    type: 'string',

  },
  {
    label: 'T单服务商编号',
    key: 'serviceProviderNo',

  },
  {
    label: 'T单服务商名称',
    key: 'serviceProvider',

  },
  {
    label: '店铺',
    key: 'posName',
    render(h, { modelForm, Component }) {
      return (
        <div class="flex justify-between w-full">
          <Component readonly />
          <ElButton
            type="primary"
            onClick={() => {
              selectShop()
            }}
          >
            选择店铺
          </ElButton>
        </div>
      )
    }
  }
])

function handleAdd() {
  const btnLoading = ref(false)
  // const formData = JSON.parse(localStorage.getItem('newTOrderForm') || '{}')
  // console.log(formData,'formData')
  // Object.keys( newTOrderForm.modelForm).forEach((key) => {
  //   if(formData[key]){
  //     newTOrderForm.modelForm[key] = formData[key]
  //   }
  // })

  createInstance((destroy) => {
    return (
      <qyDialog
        confirm-props={computed(() => ({
          loading: btnLoading.value
        }))}
        title="新增T单"
        onConfirm={async () => {
          btnLoading.value = true
          const [err, res] = await to(
            TOrderAuditAPI.addTOrderAudit({
              ...newTOrderForm.modelForm,
              commission: newTOrderForm.modelForm.commission * 100
            })
          )
          if (!err) {
            // Object.keys(newTOrderForm.modelForm).forEach((key) => {
            //   newTOrderForm.modelForm[key] = ''
            // })

            destroy()
            handleQuery()
          }
          btnLoading.value = false
        }}
        onCancel={() => {
          // Object.keys(newTOrderForm.modelForm).forEach((key) => {
          //   newTOrderForm.modelForm[key] = ''
          // })
          destroy()
        }}
      >
        <ElForm class="grid grid-cols-3 gap-x-4" label-position="top">
          <newTOrderForm.formItems />
        </ElForm>
      </qyDialog>
    )
  })
}

function selectGift() {
  let arr = []
  if (newTOrderForm.modelForm.gift) {
    arr.push({
      sellingWareCode: newTOrderForm.modelForm.gift,
      sellingWareName: newTOrderForm.modelForm.giftName
    })
  }
  createInstance((destroy) => {
    return (
      <SelectSellingware
        open
        single
        selection={arr}
        get-category-request={RequestAPI.getOriginalCategory}
        get-page-request={RequestAPI.getAllSellingWarePage}
        search-api={RequestAPI.getSellingChildCategory}
        onSelect={([gift]) => {
          newTOrderForm.modelForm.giftName = gift.sellingWareName
          newTOrderForm.modelForm.gift = gift.sellingWareCode
          setLocalStorage('giftName', gift.sellingWareName)
          setLocalStorage('gift', gift.sellingWareCode)
          destroy()
        }}
        onClose={() => destroy()}
      />
    )
  })
}
function selectShop() {
  let arr = []
  if (newTOrderForm.modelForm.posCode) {
    arr.push({
      shopCode: newTOrderForm.modelForm.posCode,
      shopName: newTOrderForm.modelForm.posName
    })
  }
  createInstance((destroy) => {
    return (
      <selectShops
        open
        defaultCodes={arr}
        onSave={([gift]) => {
          newTOrderForm.modelForm.posName = gift.shopName
          newTOrderForm.modelForm.posCode = gift.shopCode

          destroy()
        }}
        onClose={() => destroy()}
      />
    )
  })
}
async function init() {
  handleQuery()
  const res = await PermissionAPI.listUsingGET4()
  if (res.code == 200) {
    userList.value = res.rows
  }
  const res1 = await ShopAPI.getErpShopList({
    page: 1,
    pageSize: 999
  })
  if(res.code == 200){
    shopList.value = res1?.data?.records
  }
}
async function batchSettle() {
  ElMessageBox.confirm('确定批量结算选中的T单吗?', '批量结算T单', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      TOrderAuditAPI.tOrderSettle(selection.value.map((item) => item.id))
    )
    if (!err) {
      ElMessage.success('结算成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else loading.value = false
    loading.value = false
  })
}
async function batchAudit() {
  ElMessageBox.confirm('确定批量审核选中的T单吗?', '批量审核T单', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    try {
      // 批量调用接口审核每个选中的T单
      const auditResults = await Promise.all(
        selection.value.map(item =>
          to(
            TOrderAuditAPI.auditTOrder({
              auditStatus: 1,
              relatedOrderNo: item.relatedOrderNo,
              torderNo: item.torderNo
            })
          )
        )
      )
      // 检查是否有错误
      const hasError = auditResults.some(([err]) => err)
      if (!hasError) {
        ElMessage.success('审核成功')
        query.page = 1
        handleQuery()
        tableRef.value.clearSelection()
      }
    } finally {
      handleQuery()
      loading.value = false // 无论成功或失败都关闭 loading
    }
  })
}
const getSummaries = (param) => {
  const { columns, data } = param
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = h('div', [
        '合计'
      ])
      return
    }
    const values = data.map((item) => Number(item[column.property]))
    if (['commission', 'refundAmount', 'giftNum'].includes(column.property)) {
      sums[index] = `${values.reduce((prev, curr) => {
        const value = Number(curr)
        if (!Number.isNaN(value)) {
          return prev + curr
        } else {
          return prev
        }
      }, 0)}`
      sums[index] =
        column.property == 'giftNum'
          ? sums[index]
          : amountFormatter(sums[index] / 100)
    } else {
      sums[index] = ''
    }
  })

  return sums
}
const exportFile = async () => {
  syncLoading.value = true
  let str = ''
  if (modelForm.createTime?.length) {
    str = modelForm.createTime[0] + '-' + modelForm.createTime[1]
  }
  await downloadPlugin.nameSave(
    '/design/designerCommissionExport',
    {
      data: {
        ...query
      }
    },
    `${str}T单列表.xlsx`,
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
const setLocalStorage = (key, value) => {
  let obj = JSON.parse(localStorage.getItem('newTOrderForm') || '{}')
  obj[key] = value
  localStorage.setItem('newTOrderForm', JSON.stringify(obj))
}
init()
</script>

<style scoped></style>

<template>
  <div>
    <div v-compute>
      <el-form
        size="small"
        v-bind="getFormProps()"
        ref="formRef"
        label-position="top"
      >
        <div class="flex flex-wrap space-x-4">
          <form-items @keydown.enter="handleQuery" />

          <el-form class="mt-7">
            <el-button
              type="primary"
              size="small"
              class="w-15 ml-2"
              @click="handleQuery"
            >
              查询
            </el-button>
          </el-form>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="flex items-center space-x-2">
        <el-button
          @click="batchAudit"
          type="primary"
          :disabled="selection.length == 0"
          v-hasPermi="['erp:relation:auditCashback']"
        >
          批量审核
        </el-button>
        <el-button
          @click="batchSettle"
          type="primary"
          :disabled="selection.length == 0"
          v-hasPermi="['erp:relation:settleCashback']"
        >
          批量结算
        </el-button>
        <el-button
          @click="batchClose"
          type="primary"
          :disabled="selection.length == 0"
          v-hasPermi="['erp:relation:closeCashback']"
        >
          批量关闭
        </el-button>
      </div>
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="id"
        @selection-change="handleSelect"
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
      @pagination="handleQuery"
    />

    <RelationDialog
      v-if="dialogOpen"
      :open="dialogOpen"
      :code="flowNo"
      @close="dialogOpen = false"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="jsx" name="RefundCashback">
import to from 'await-to-js'
import { employeeType } from './component/config.js'
import { ref, reactive, computed, nextTick } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { RelationAPI, FlowAPI, ShopAPI } from '@api/index'
import {
  useCol,
  useFormItem,
  useHeight,
  useCreateInstance,
  useAfterSubmit
} from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { timeFormat, YYYYMMDD, amountFormatter, getSystem } from '@qiyin/utils'
import SelectStaffInput from '@/components/SelectStaff/input'
import qyDialog from '@qiyin/components/qyDialog'
import { useRouter, useRoute } from 'vue-router'
import useUserStore from '@/store/modules/user'

const { mapping, configs, getConfig } = useConfig(41)

const router = useRouter()
const route = useRoute()
const createInstance = useCreateInstance()
const userStore = useUserStore()
const { wrapper, vCompute } = useHeight()
const batchRef = ref(null)
const batchOpen = ref(false)
const orders = ref([])
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const dialogOpen = ref(false)
const editRef = ref(null)
const selection = ref([])
const select = ref({})
const flowNo = ref('')
const typeCode = ref('')
const shopList = ref([])
const loadingHuoqu = ref(false)
const query = reactive({
  page: 1,
  pageSize: 20
})
const statusList = ref([
  {
    label: '待审核',
    value: 0
  },
  {
    label: '已审核',
    value: 1
  },
  {
    label: '已关闭',
    value: 2
  },
  {
    label: '已结算',
    value: 3
  }
])
const accountTypeList = ref([
  {
    label: '支付宝',
    value: 'ALIPAY'
  },
  {
    label: '微信',
    value: 'WECHAT'
  },
  {
    label: '线下支付',
    value: 'BANK CARD'
  },
  {
    label: '对公',
    value: 'OTHER'
  }
])
useAfterSubmit(handleQuery)
const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem(
  [
    {
      label: '返现单号',
      key: 'cashbackNo',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '售后单号',
      key: 'relationCode',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '状态',
      key: 'statusList',
      type: 'select',
      props: {
        clearable: true,
        placeholder: '请选择状态',
        multiple: true
      },
      options: computed(() => {
        return statusList.value.map((item) => ({
          label: item.label,
          value: item.value
        }))
      })
    },
    {
      label: '原订单号',
      key: 'orderNo',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '生产单号',
      key: 'flowNo',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '创建时间',
      key: 'createTime2',
      type: 'date',
      props: {
        type: 'datetimerange'
      }
    }
  ],
  { syncQuery: true }
)
function handleClose() {
  batchOpen.value = false
}
function synchronization() {}
//  批量 导入
async function handleBatch() {
  batchOpen.value = true
}
async function handleReset() {
  reset()
  modelForm.createIdList = []
  handleQuery()
}
function handleSelect(val) {
  selection.value = val
}
async function handleAdd(detailId = null) {
  console.log(11, detailId)
  const title = detailId ? '编辑' : '新增'
  const { destroy } = createInstance(
    <qyDialog
      width={'1000px'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title={title}
      onCancel={() => destroy()}
      onConfirm={async () => {
        const validNodes = await editRef?.value.validate()
        console.log(validNodes)
        if (validNodes) {
          const { modelForm } = editRef.value
          btnLoading.value = true
          saveItem(modelForm, destroy, detailId)
        }
      }}
    >
      <editComponent ref={editRef} detailId={detailId} />
    </qyDialog>
  )
}
async function saveItem(modelForm, destroy, detailId) {
  if (detailId) {
    const [err, res] = await to(
      ErpAfterSalesStatisticsAPI.update(modelForm, detailId)
    )
    if (!err) {
      ElMessage.success('修改成功')
      handleQuery()
    } else {
      ElMessage.error(res.msg)
    }
  } else {
    const [err, res] = await to(ErpAfterSalesStatisticsAPI.add(modelForm))
    if (!err) {
      ElMessage.success('新增成功')
      handleQuery()
    } else {
      ElMessage.error(res.msg)
    }
  }
  btnLoading.value = false
  destroy()
}
const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '返现单号',
      prop: 'cashbackNo'
    },
    {
      label: '售后单号',
      prop: 'relationCode'
    },
    {
      label: '原订单号',
      prop: 'orderNo'
    },
    {
      label: '收款账户名称',
      prop: 'accountName'
    },
    // {
    //   label: '退换单状态',
    //   prop: 'afterStatus',
    //   width: 160,
    //   render(h, { row }) {
    //     return (
    //       <div>
    //         {
    //           afterStatus.reduce(function (obj, item) {
    //             obj[item.value] = item.label
    //             return obj
    //           }, {})[row.afterStatus]
    //         }
    //       </div>
    //     )
    //   }
    // },
    {
      label: '收款账户账号',
      prop: 'accountNo'
    },
    {
      label: '收款账户类别',
      prop: 'accountType',
      render(h, { row }) {
        return (
          <div>
            {
              accountTypeList.value.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.accountType]
            }
          </div>
        )
      }
    },
    {
      label: '状态',
      prop: 'cashbackStatus',
      render(h, { row }) {
        return (
          <div>
            {
              statusList.value.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.cashbackStatus]
            }
          </div>
        )
      }
    },
    {
      label: '返现金额',
      prop: 'cashbackAmount',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '创建人',
      prop: 'createName'
    },
    {
      label: '返现凭证',
      type: 'image',

      prop: 'voucherUrl',
      image: {
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      }
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat
    },
    {
      label: '更新时间',
      prop: 'updateTime',
      formatter: timeFormat
    },
    {
      label: '备注',
      prop: 'remark'
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'refundCashbackList'
  }
)
async function responsible(params) {
  let userInfo = ref([])
  let formData = ref({
    id: params.id,
    employeeType: params.employeeType,
    employeeName: '',
    employeeId: ''
  })
  if (params.employeeName) {
    userInfo.value = [
      {
        userName: params.employeeName,
        userId: params.employeeId
      }
    ]
    formData.value.employeeName = params.employeeName
    formData.value.employeeId = params.employeeId
  }
  const { destroy } = createInstance(
    <qyDialog
      width={'600px'}
      modelValue={true}
      allowCreate={true}
      show-fullscreen={false}
      title="设置责任人"
      onCancel={() => destroy()}
      onConfirm={async () => {
        await setAuditHandle(formData.value, destroy)
      }}
    >
      <ElForm>
        <ElFormItem label="责任类型" label-width="80">
          <el-select
            v-model={formData.value.employeeType}
            placeholder="请选择责任类型"
            clearable
            class="w-full"
          >
            {employeeType.map((item) => (
              <el-option
                key={item.value}
                label={item.label}
                value={item.value}
              />
            ))}
          </el-select>
        </ElFormItem>
        <ElFormItem label="责任人" label-width="80">
          <SelectStaffInput
            allowCreate={true}
            defaultValue={userInfo.value}
            single={true}
            onAdd={(data) => {
              console.log(data)
              formData.value.employeeName = data.userName
              formData.value.employeeId = data.userId
            }}
          ></SelectStaffInput>
        </ElFormItem>
      </ElForm>
    </qyDialog>
  )
}
async function setAuditHandle(params, fn) {
  loading.value = true
  const [err, res] = await to(RelationAPI.setRelationResponsible(params))
  console.log('1111', res)
  if (!err) {
    ElMessage.success('审核成功')
    query.page = 1
    handleQuery()
  }
  fn?.()
  loading.value = false
}
async function auditRelation(id) {
  ElMessageBox.confirm('确定审核选中的信息吗?', '审核', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      RelationAPI.auditRelation({
        id: id
      })
    )
    if (res.code === 200) {
      ElMessage.success('审核成功')
      query.page = 1
      handleQuery()
      // tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

async function batchAudit() {
  ElMessageBox.confirm('确定批量审核选中的信息吗?', '批量审核', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      RelationAPI.batchAuditCashback(selection.value.map((item) => item.id))
    )
    if (!err) {
      ElMessage.success('审核成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else loading.value = false
    loading.value = false
  })
}
async function batchSettle() {
  ElMessageBox.confirm('确定批量结算选中的返现单吗?', '批量结算返现单', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      RelationAPI.batchSettleCashback(selection.value.map((item) => item.id))
    )
    if (!err) {
      ElMessage.success('结算返现单成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else loading.value = false
    loading.value = false
  })
}
const batchClose = () => {
  ElMessageBox.confirm('确定批量关闭选中的返现单吗?', '批量关闭返现单', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      RelationAPI.batchCloseCashback(selection.value.map((item) => item.id))
    )
    if (!err) {
      ElMessage.success('关闭返现单成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else {
      loading.value = false
    }
    loading.value = false
  })
}

async function init() {
  await getConfig()
  console.log('mapping', mapping)
  handleQuery()
  await userStore.getUserShops()
  shopList.value = userStore.shops
  console.log('shopList', shopList.value)
}
async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize
  const body = {
    ...query,
    ...modelForm
  }
  if (body.createTime2?.length) {
    body.createStartTime = modelForm.createTime2[0]
    body.createEndTime = modelForm.createTime2[1]
  } else {
    body.createStartTime = ''
    body.createEndTime = ''
  }
  const [err, res] = await to(RelationAPI.getErpRefundCashback(body))
  if (res) {
    list.value = res.data?.records || []
    list.value.forEach((item) => {
      item.voucherUrl = item.voucherUrl.split(',')
    })
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}

init()
</script>

<style scoped></style>

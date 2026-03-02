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
          <formItem prop="posCode" @keydown.enter="handleQuery" />
          <formItem prop="refPlatform" @keydown.enter="handleQuery" />
          <formItem prop="refType" @keydown.enter="handleQuery" />
          <formItem prop="type" @keydown.enter="handleQuery" />
          <formItem prop="openSellerNick" @keydown.enter="handleQuery" />
          <formItem prop="openBuyerNick" @keydown.enter="handleQuery" />
          <formItem prop="refAid" @keydown.enter="handleQuery" />
          <formItem prop="refOid" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 mt-[29px]" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="flex items-center space-x-2">按钮位置----</div>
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
        row-key="produceFlowId"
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
  </div>
</template>

<script setup lang="jsx" name="dsOrdersAfterSales">
import to from 'await-to-js'
import {
  type,
  refType,
  orderStatus,
  refPlatform,
  refundStatus,
  afterStatus,
  refundPhase,
  mafterStatus,
  interceptStatus,
  interceptInvestor
} from './jsonConfig.js'
import { ref, reactive, computed } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { ErpAfterSalesStatisticsAPI, ShopAPI, S3API } from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import SelectStaffByRole from '@/components/SelectStaffByRole/index.vue'
import useUserStore from '@/store/modules/user'
import qyDialog from '@qiyin/components/qyDialog'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

const createInstance = useCreateInstance()

const { wrapper, vCompute } = useHeight()
const batchRef = ref(null)
const batchOpen = ref(false)
const orders = ref([])
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const editRef = ref(null)
const selection = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem(
  [
    {
      label: '店铺编码',
      key: 'posCode',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '平台类型',
      key: 'refPlatform',
      type: 'select',
      options: computed(() => {
        return refPlatform
      }),
      props: {
        'collapse-tags': true,
        filterable: true,
        // multiple: true,
        clearable: true,
        placeholder: '请选择平台类型'
      }
    },
    {
      label: '子平台类型',
      key: 'refType',
      type: 'select',
      options: computed(() => {
        return refType
      }),
      props: {
        'collapse-tags': true,
        filterable: true,
        // multiple: true,
        clearable: true,
        placeholder: '请选择子平台类型'
      }
    },
    {
      label: '售后类型',
      key: 'type',
      type: 'select',
      options: computed(() => {
        return type
      }),
      props: {
        'collapse-tags': true,
        filterable: true,
        // multiple: true,
        clearable: true,
        placeholder: '请选择售后类型'
      }
    },
    {
      label: '平台商家昵称',
      key: 'openSellerNick',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '平台买家昵称',
      key: 'openBuyerNick',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '平台售后单号',
      key: 'refAid',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '平台订单号',
      key: 'refOid',
      type: 'string',
      props: {
        clearable: true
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
      type: 'selection'
    },
    {
      label: 'S3单号Id',
      prop: 'refOid',
      width: 180
    },
    {
      label: '售后单Id',
      prop: 'refAid',
      width: 180
    },
    {
      label: '订单总金额',
      prop: 'totalFee',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 120
    },
    {
      label: '物流包裹拦截状态',
      prop: 'interceptStatus',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              interceptStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.interceptStatus]
            }
          </div>
        )
      }
    },
    {
      label: '物流包裹拦截出资者',
      prop: 'interceptInvestor',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              interceptInvestor.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.interceptInvestor]
            }
          </div>
        )
      }
    },
    {
      label: '店铺编码',
      prop: 'posCode',
      width: 160
    },
    {
      label: '平台类型',
      prop: 'refPlatform',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            {
              refPlatform.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refPlatform]
            }
          </div>
        )
      }
    },

    {
      label: '子平台类型',
      prop: 'refType',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            {
              refType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refType]
            }
          </div>
        )
      }
    },
    {
      label: '平台商家昵称',
      prop: 'openSellerNick',
      width: 160
    },
    {
      label: '平台买家昵称',
      prop: 'openBuyerNick',
      width: 160
    },
    {
      label: '平台售后单号',
      prop: 'refAid',
      width: 160
    },

    {
      label: '平台订单号',
      prop: 'refOid',
      width: 160
    },
    {
      label: '售后类型',
      prop: 'type',
      width: 140,
      render(h, { row }) {
        return (
          <div>
            {
              type.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.type]
            }
          </div>
        )
      }
    },
    {
      label: '订单状态',
      prop: 'orderStatus',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              orderStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.orderStatus]
            }
          </div>
        )
      }
    },
    {
      label: '售后阶段',
      prop: 'refundPhase',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              refundPhase.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refundPhase]
            }
          </div>
        )
      }
    },
    {
      label: '退款金额',
      prop: 'refundFee',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 160
    },
    {
      label: '物流公司',
      prop: 'logisticsCompany',
      width: 160
    },
    {
      label: '物流单号',
      prop: 'logisticsOrderNo',
      width: 160
    },
    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createTime',
      width: 160
    },
    {
      label: '修改时间',
      prop: 'updateTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '平台退款申请时间',
      formatter: timeFormat,
      prop: 'refundCreateTime',
      width: 160
    },
    {
      label: '平台退款更新时间',
      formatter: timeFormat,
      prop: 'refundUpdateTime',
      width: 160
    },
    {
      label: '售后原因',
      prop: 'reason',
      width: 160
    },
    {
      label: '退款说明',
      prop: 'description',
      width: 160
    },
    {
      label: '售后状态',
      prop: 'afterStatus',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              afterStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.afterStatus]
            }
          </div>
        )
      }
    },
    {
      label: '平台售后状态编码',
      prop: 'statusName',
      width: 160
    },
    {
      label: '平台售后状态描述',
      prop: 'statusName',
      width: 160
    },
    {
      label: '退款成功时间',
      formatter: timeFormat,
      prop: 'refundTime',
      width: 160
    },
    {
      label: '操作',
      type: 'menu',
      width: 80,
      fixed: 'right',
      menus: [
        {
          label: '详情',
          // permission: ['erp:afterSalesStatistics:change'],
          async function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.S3_AFTERSALES_DETAIL,
              query: {
                id: row.id
              }
            })
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
async function handlePhone(row) {
  console.log({ row })
  const [err, res] = await to(
    ErpAfterSalesStatisticsAPI.getPhoneById({ id: row.id })
  )
  if (!err) {
    ElMessageBox({
      title: '手机号',
      message: res.data,
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      beforeClose: async (action, instance, done) => {
        done()
      }
    })
  }
}
async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的信息吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ErpAfterSalesStatisticsAPI.delete(
      selection.value.map((i) => i.id)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}
async function init() {
  handleQuery()
}
async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    S3API.getS3RefundList({
      ...query,
      ...modelForm
    })
  )
  console.log('s3售后-状态', res)
  if (res) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}
init()
</script>

<style scoped></style>

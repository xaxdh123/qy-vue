<template>
  <div>
    <div class="orders-title mb-4">
      {{ orderSourceType == 'S3' ? '售后信息' : '订单信息' }}
    </div>
    <el-form ref="formRef" label-width="120px" v-bind="getFormProps()">
      <div class="gap-x-10 gap-y-2 items-start">
        <div gap-x-10 class="grid grid-cols-4 xl:grid-cols-2 sm:grid-cols-1">
          <div
            v-for="(item, key) in orderSourceType == 'D3'
              ? orderInfo
              : afterSale"
            :key="key"
            :class="specialArr.includes(item) ? 'col-span-2 sm:col-span-1' : ''"
          >
            <form-item :prop="item" />
          </div>
        </div>
      </div>
    </el-form>
    <el-divider> </el-divider>
    <!-- 录入 -->
    <div class="orders-title mb-4">
      {{ orderSourceType == 'S3' ? '订单信息' : '售后信息' }}
      <!-- <el-button
        :loading="dsAfterSaleButtonLoading"
        class="rounded-none"
        @click="handleGenerateAfterSale()"
        >生成点三售后单</el-button
      > -->
    </div>
    <el-form
      v-loading="afterSaleFormFillLoading"
      ref="formRef"
      label-width="120px"
      v-bind="getFormProps()"
    >
      <div class="items-start">
        <div class="grid grid-cols-4 xl:grid-cols-2 sm:grid-cols-1">
          <div
            v-for="(item, key) in orderInfo"
            :key="key"
            :class="specialArr.includes(item) ? 'col-span-2 sm:col-span-1' : ''"
          >
            <form-item :prop="item" />
          </div>
        </div>
      </div>
    </el-form>
    <el-divider></el-divider>
    <div class="orders-title">货品信息</div>
    <div class="mt-4">
      <qy-table
        ref="tableRef"
        v-loading="loading"
        :data="productList"
        border
        height="100%"
        tooltip-effect="dark"
      >
        <cols />
      </qy-table>
    </div>
    <CashbackDialog
      v-if="cashbackOpen"
      :open="cashbackOpen"
      :data="cashbackData"
      @close="cashbackOpen = false"
      @save="handleSaveCashback"
    ></CashbackDialog>
  </div>
</template>

<script setup lang="jsx">
import { deliveryStatus, handleMethod } from './jsonConfig.js'
import qyDialog from '@qiyin/components/qyDialog'
import { orderSourceArray, employeeType } from './config.js'
import SelectStaffInput from '@qiyin/components/SelectStaff/input'
import to from 'await-to-js'

import { useFormItem, useCreateInstance, useCol } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import {
  RelationAPI,
  OrderAPI,
  S3API,
  RequestAPI,
  GlobalAPI,
  FlowAPI
} from '@api/index'
import { useRequest } from 'vue-request'
import { watch } from 'vue'
import useUserStore from '@/store/modules/user'
import {
  ElButton,
  ElMessage,
  ElTable,
  ElMessageBox,
  ElSelect,
  ElOption
} from 'element-plus'
import AfterSaleDialog from './afterSaleDialog.vue'
import CashbackDialog from './cashback.vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const createInstance = useCreateInstance()
const prop = defineProps({
  detail: {
    type: Object,
    default: () => ({})
  },
  isDetail: {
    type: Boolean,
    default: false
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  orderSourceType: {
    type: Object,
    default: String
  },
  type: {
    type: Object,
    default: null
  }
})
const loadingOrderNo = ref(false)
const cashbackOpen = ref(false)
const afterSalesList = ref([])
const loadingRefund = ref(false)
const formRef = ref(null)
const tableRef = ref(null)
const userStore = useUserStore()
const dsAfterSaleButtonLoading = ref(false)
const specialArr = ref(['remarkReason'])
const searchBtnLoading = ref(false)
const afterSaleFormFillLoading = ref(false)
const configs = ref([])
const flowData = ref()
const cashbackData = ref()
//  售后
const afterSale = ref([
  'relationCode',
  'handleMethod',
  'operateAmount',
  'exchangeOrResendQty',
  'deliveryStatus',
  'deliveryQty',
  'employeeType',
  'employeeName',
  'auditorName',
  'auditTime',
  'reason',
  'remarkReason'
])
//  订单 详情
const orderInfo = ref([
  'originalOrderNo',
  'shopName',
  'orderAmount',
  'wwId',
  'supplementOrderNo',
  'relatedAfterOrderNo',
  'relatedFlowNo',
  'cashback'
])

const { cols } = useCol([
  {
    label: '货品名称',
    prop: 'thirdLineProdName'
  },
  {
    label: '货品编码',
    prop: 'thirdLineProdCode'
  },
  {
    label: '数量',
    prop: 'thirdLineProdNum'
  },
  {
    label: '品类',
    prop: '品类'
  },
  {
    label: '尺寸',
    prop: '尺寸'
  },
  {
    label: '工艺',
    prop: '工艺'
  },
  {
    label: '报价单号',
    prop: '报价单号'
  },
  {
    label: '材质',
    prop: '材质'
  },
  {
    label: '款数',
    prop: '款数'
  },
  {
    label: '金额',
    prop: '金额'
  }
  // {
  //   label: '操作',
  //   type: 'menu-horizontal',
  //   visible: !prop.isEdit && !prop.isDetail,
  //   menus: [
  //     {
  //       label: '删除',
  //       type: 'danger',
  //       function: ({ row }) => {
  //         productList.value = productList.value.filter(
  //           (item) => item.id !== row.id
  //         )
  //       }
  //     }
  //   ]
  // }
])
const auditorSelect = prop.detail?.auditorName
  ? ref([
      {
        userName: prop.detail?.auditorName,
        userId: prop.detail?.auditorId
      }
    ])
  : ref([])
const defaultSelection = prop.detail?.employeeName
  ? ref([
      {
        userName: prop.detail?.employeeName,
        userId: prop.detail?.employeeId
      }
    ])
  : ref([])
const productList = ref([])
const autoRef = ref(null)
const orders = ref([])
const { run, loading } = useRequest(OrderAPI.getDetailsByNo)
const formList = ref([
  {
    label: '原订单号',
    key: 'originalOrderNo',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请输入原订单号',
        trigger: 'change'
      }
    ],
    value: prop.detail?.originalOrderNo
    // render(h, { row }) {
    //   // 增加判断：当orderSourceType为S3或D3时，才渲染搜索按钮
    //   return (
    //     <div class="flex items-center w-full">
    //       <el-input
    //         disabled={prop.isDetail}
    //         v-model={modelForm.originalOrderNo}
    //         class="flex-1"
    //       ></el-input>
    //       {prop.type ? null : (
    //         <el-button
    //           disabled={
    //             prop.isDetail ||
    //             !modelForm.originalOrderNo ||
    //             loadingOrderNo.value
    //           }
    //           type="primary"
    //           loading={loadingOrderNo.value}
    //           onClick={async () => {
    //             if (!modelForm.originalOrderNo) return // 空值再判断一次防止恶意点击
    //             loadingOrderNo.value = true
    //             await getProductsFun(modelForm.originalOrderNo)
    //             loadingOrderNo.value = false
    //           }}
    //         >
    //           搜索
    //         </el-button>
    //       )}
    //     </div>
    //   )
    // }
  },
  {
    label: '关联生产单号',
    key: 'relatedFlowNo',
    value: prop.detail?.relatedFlowNo,
    type: 'string',
    rules: [
      {
        required: false,
        message: '请输入关联生产单号',
        trigger: 'change'
      }
    ],
    props: {
      disabled: prop.isDetail
    },
    render(h, { row }) {
      // 增加判断：当orderSourceType为S3或D3时，才渲染搜索按钮
      return (
        <div class="flex items-center w-full">
          <el-input
            disabled={prop.isDetail}
            v-model={modelForm.relatedFlowNo}
            class="flex-1"
          ></el-input>
          {
            <el-button
              disabled={
                prop.isDetail ||
                !modelForm.relatedFlowNo ||
                loadingOrderNo.value
              }
              type="primary"
              loading={loadingOrderNo.value}
              onClick={async () => {
                if (!modelForm.relatedFlowNo) return // 空值再判断一次防止恶意点击
                loadingOrderNo.value = true
                await getFlowNo(modelForm.relatedFlowNo)
                loadingOrderNo.value = false
              }}
            >
              搜索
            </el-button>
          }
        </div>
      )
    }
  },
  {
    label: '网销返现',
    key: 'cashback',
    type: 'string',
    rules: [
      {
        required: false,
        message: '请输入返现单号',
        trigger: 'change'
      }
    ],
    props: {
      disabled: prop.isDetail
    },
    render(h, { row }) {
      return route.query.id ? (
        <div class="flex items-center w-full">
          <div class="mr-2">
            {cashbackData.value && cashbackData.value.cashbackNo
              ? cashbackData.value.cashbackNo
              : ''}
          </div>
        </div>
      ) : (
        <div class="flex items-center w-full">
          {
            <ElButton
              disabled={prop.isDetail || searchBtnLoading.value}
              type="primary"
              loading={searchBtnLoading.value}
              onClick={async () => {
                cashbackOpen.value = true
              }}
            >
              {cashbackData.value ? '编辑' : '新建'}
            </ElButton>
          }
        </div>
      )
    }
  },
  {
    label: '售后单号',
    key: 'relationCode',
    type: 'string',

    props: {
      disabled: true
    },
    rules: [
      {
        required: true,
        message: '请输入售后单号',
        trigger: 'change'
      }
    ],
    value: prop.detail?.relationCode,
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.relationCode}
            classs="flex-1"
            disabled={true}
          ></el-input>
          {prop.orderSourceType == 'S3' ? (
            <ElButton
              disabled={prop.isDetail || searchBtnLoading.value}
              type="primary"
              loading={searchBtnLoading.value}
              onClick={async () => {
                searchBtnLoading.value = true
                await createAfterSaleOrderCode()

                searchBtnLoading.value = false
              }}
            >
              生成
            </ElButton>
          ) : (
            <ElButton
              disabled={
                prop.isDetail ||
                !modelForm.relationCode ||
                searchBtnLoading.value
              }
              type="primary"
              loading={searchBtnLoading.value}
              onClick={async () => {
                searchBtnLoading.value = true
                await getAfterSale(modelForm.relationCode)
                searchBtnLoading.value = false
              }}
            >
              搜索
            </ElButton>
          )}
        </div>
      )
    }
  },
  {
    label: '补差单号',
    key: 'supplementOrderNo',
    type: 'string',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.supplementOrderNo
  },
  {
    label: '退款单号',
    key: 'relatedAfterOrderNo',
    type: 'string',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.relatedAfterOrderNo
    // render(h, { row }) {
    //   return (
    //     <div class="flex items-center w-full">
    //       <el-input
    //         disabled={prop.isDetail}
    //         v-model={modelForm.relatedAfterOrderNo}
    //         classs="flex-1"
    //       ></el-input>
    //       <el-button
    //         disabled={
    //           prop.isDetail || !modelForm.originalOrderNo || loadingRefund.value
    //         }
    //         type="primary"
    //         loading={loadingRefund.value}
    //         onClick={async () => {
    //           loadingRefund.value = true
    //           await getOrderList()
    //           loadingRefund.value = false
    //         }}
    //       >
    //         获取
    //       </el-button>
    //     </div>
    //   )
    // }
  },
  {
    label: '店铺名称',
    key: 'shopName',
    type: 'string',
    value: prop.detail?.shopName,
    props: {
      disabled: prop.isDetail
    }
  },
  {
    label: '旺旺ID',
    key: 'wwId',
    type: 'string',
    value: prop.detail?.wwId,
    props: {
      disabled: prop.isDetail
    }
  },
  {
    label: '订单金额',
    key: 'orderAmount',
    type: 'string',
    value: prop.detail ? amountFormatter(prop.detail.orderAmount / 100) : 0,
    props: {
      disabled: prop.isDetail
    }
  },
  {
    label: '责任人类型', //  美工 客服  生产
    key: 'employeeType',
    type: 'select',
    value: prop.detail?.employeeType,

    options: computed(() => {
      return employeeType
    }),
    props: {
      disabled: prop.isDetail,
      onChange: () => {
        console.log('modelForm.employeeType2', modelForm.employeeType)
        handleChangeEmployeeType()
      }
    }
  },
  {
    label: '责任人ID',
    key: 'employeeId',
    type: 'string',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.employeeId
  },
  {
    label: '责任人姓名', // 人员 选择 回填 id, 手输 没id
    key: 'employeeName',
    type: 'string',
    value: prop.detail?.employeeName,
    render(h, { row }) {
      return (
        <div class="w-full">
          <SelectStaffInput
            disabled={prop.isDetail}
            allowCreate={true}
            defaultValue={defaultSelection.value}
            single={true}
            onAdd={(data) => {
              setUser(data)
            }}
          ></SelectStaffInput>
        </div>
      )
    }
  },
  {
    label: '处理方式',
    key: 'handleMethod',
    type: 'select',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.handleMethod,
    options: computed(() => {
      return handleMethod
    })
  },
  {
    label: '操作金额',
    key: 'operateAmount',
    type: 'string',
    value: prop.detail ? amountFormatter(prop.detail.operateAmount / 100) : 0,
    props: {
      disabled: prop.isDetail
    }
  },

  {
    label: '换货/补发数量',
    key: 'exchangeOrResendQty',
    value: prop.detail?.exchangeOrResendQty,
    type: 'string',
    props: {
      disabled: prop.isDetail
    }
  },
  {
    label: '出库状态',
    key: 'deliveryStatus',
    value: prop.detail?.deliveryStatus,
    type: 'select',
    props: {
      disabled: prop.isDetail
    },
    options: computed(() => {
      return deliveryStatus
    })
  },
  {
    label: '已出库数量',
    key: 'deliveryQty',
    type: 'string',
    value: prop.detail?.deliveryQty,
    props: {
      disabled: prop.isDetail
    }
  },
  {
    label: '审核时间',
    key: 'auditTime',
    type: 'date',
    value:
      prop.detail?.auditTime ||
      (() => {
        const d = new Date()
        // 构建ISO 8601字符串，类似: 2025-11-14T16:00:00.000+00:00
        const pad = (n) => n.toString().padStart(2, '0')
        const year = d.getFullYear()
        const month = pad(d.getMonth() + 1)
        const date = pad(d.getDate())
        const hours = pad(d.getHours())
        const minutes = pad(d.getMinutes())
        const seconds = pad(d.getSeconds())
        const ms = d.getMilliseconds().toString().padStart(3, '0')
        // 获取时区偏移（分钟，东区为负，西区为正）
        const tzOffset = -d.getTimezoneOffset()
        const sign = tzOffset >= 0 ? '+' : '-'
        const tzHours = pad(Math.floor(Math.abs(tzOffset) / 60))
        const tzMinutes = pad(Math.abs(tzOffset) % 60)
        return `${year}-${month}-${date}T${hours}:${minutes}:${seconds}.${ms}${sign}${tzHours}:${tzMinutes}`
      })(),
    props: {
      type: 'datetime',
      disabled: prop.isDetail
    }
  },
  {
    label: '审核人姓名', //  组件  手输没id       auditorId
    key: 'auditorName',
    type: 'string',
    value: prop.detail?.auditorName,
    render(h, { row }) {
      return (
        <div class="w-full">
          <SelectStaffInput
            disabled={prop.isDetail}
            allowCreate={true}
            defaultValue={auditorSelect.value}
            single={true}
            onAdd={(data) => {
              getAuditorData(data)
            }}
          ></SelectStaffInput>
        </div>
      )
    }
  },
  {
    label: '审核人Id', //
    key: 'auditorId',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.auditorId
  },
  {
    label: '售后原因类型', //
    key: 'reason',
    type: 'select',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.reason,
    options: computed(() => {
      return configs.value.map((item) => ({
        label: item.globalValue,
        value: item.globalKey
      }))
    })
  },
  {
    label: '售后原因内容',
    key: 'remarkReason',
    type: 'string',
    value: prop.detail?.remarkReason,
    props: {
      type: 'textarea',
      disabled: prop.isDetail,
      autosize: {
        minRows: 3
      }
    }
  }
])
function getAuditorData(data) {
  if (typeof data === 'object') {
    modelForm.auditorName = data.userName
    modelForm.auditorId = data.userId
  } else {
    modelForm.auditorName = data
    modelForm.auditorId = ''
  }
}
function setUser(data) {
  if (typeof data === 'object') {
    modelForm.employeeName = data.userName
    modelForm.employeeId = data.userId
  } else {
    modelForm.employeeName = data
    modelForm.employeeId = ''
  }
}

async function handleGenerateAfterSale() {
  if (!modelForm.originalOrderNo) return ElMessage.error('请填写原单号')

  const loading = ref(true)
  const dialogButtonLoading = ref(false)
  const iTableRef = ref()

  let row
  dsAfterSaleButtonLoading.value = true
  const [err, res] = await to(
    RequestAPI.getSjByOrderCode({
      orderCode: modelForm.originalOrderNo
    })
  )

  dsAfterSaleButtonLoading.value = false
  if (err) return
  if (res.data.data.length === 1) {
    row = res.data.data[0]
    const [err1, res1] = await to(
      RelationAPI.getDsAfterSale({
        id: row.id
      })
    )
    handleConfirm(res1.data)
  } else {
    createInstance(
      (destroy) => {
        return (
          <qyDialog
            width="90vw"
            modelValue={true}
            confirmProps={computed(() => ({
              loading: dialogButtonLoading.value
            }))}
            title="设计单列表"
            onCancel={() => destroy()}
            onConfirm={async () => {
              const selection = iTableRef.value.getSelectionRows()
              if (!selection.length || selection.length > 1)
                return ElMessage.error('请选择一个设计单')
              row = selection[0]
              dialogButtonLoading.value = true
              const [err, res] = await to(
                RelationAPI.getDsAfterSale({
                  id: selection[0].id
                })
              )
              dialogButtonLoading.value = false
              destroy()
              handleConfirm(res.data)
            }}
          >
            <ElTable
              highlightCurrentRow
              v-loading={loading.value}
              data={res.data.data}
              border
              ref={(el) => (iTableRef.value = el)}
            >
              <DesignCols />
            </ElTable>
          </qyDialog>
        )
      },
      {
        asComponent: true
      }
    )
  }
  loading.value = false

  const afterSaleRef = ref()
  const dialogConfirmLoading = ref(false)
  async function handleConfirm(data) {
    createInstance((destroy) => {
      return (
        <qyDialog
          confirmProps={computed(() => ({
            loading: dialogConfirmLoading.value,
            title: '提交'
          }))}
          append-to-body={false}
          onConfirm={async () => {
            const [verr, vres] = await to(afterSaleRef.value.validate())
            if (verr) return
            dialogConfirmLoading.value = true
            const form = afterSaleRef.value.getForm()
            const [err, res] = await to(RelationAPI.createDsAfterSale(form))
            if (!err) {
              destroy()
              ElMessage.success('新建售后单成功')
              afterSaleFormFillLoading.value = true
              const [verr, vres] = await to(
                RelationAPI.getRelationById({
                  id: res.data.id
                })
              )
              if (!err) {
                setForm(vres)
                productList.value = form.afterSale.outLines.map((sku) => {
                  return {
                    ...sku.props.cusProp.spuCustomProp,
                    thirdLineProdName: sku.skuName,
                    thirdLineProdCode: sku.skuCode,
                    thirdLineProdSpuName: sku.spuName,
                    thirdLineProdNum: sku.num
                  }
                })
              }
              afterSaleFormFillLoading.value = false
            }
            dialogConfirmLoading.value = false
          }}
          onCancel={() => destroy()}
          title="新建售后单"
          width="98vw"
        >
          <AfterSaleDialog
            ref={(el) => (afterSaleRef.value = el)}
            data={data}
            row={row}
          />
        </qyDialog>
      )
    })
  }
}

async function getOrderList(params) {
  if (!modelForm.originalOrderNo) return
  let [err, res] = await to(
    OrderAPI.getThirdAfterOrder({
      orderNo: modelForm.originalOrderNo
    })
  )
  if (!res.data.data.length) {
    ElMessage.warning('未找到相关售后订单')
    return
  }
  const { destroy } = createInstance(
    <qyDialog
      width={'1200px'}
      modelValue={true}
      confirmProps={computed(() => ({}))}
      show-fullscreen={false}
      title="售后列表（双击选择）"
      onCancel={() => destroy()}
      onConfirm={() => {
        destroy()
      }}
    >
      <dsAfterSale
        onGetOrder={(params) => {
          {
            /* setOrderNo(params, destroy) */
          }
          modelForm.relatedAfterOrderNo = params.refAid
          destroy()
        }}
        list={res.data.data}
      />
    </qyDialog>
  )
}

const { cols: DesignCols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '业务员',
      prop: 'auditOpName',
      width: 100
    },
    {
      label: '稿件类型',
      prop: 'manuscriptType.name',
      width: 120
    },
    {
      label: '提交状态',
      render(h, { row }) {
        return row.mark.some((i) => i.enumName === 'SUBMIT')
          ? '已提交'
          : '未提交'
      },
      width: 90
    },
    {
      label: '工单状态',
      prop: 'status.name',
      width: 90
    },
    {
      label: '文件名称',
      prop: 'title'
    },
    {
      label: '暂停状态',
      prop: 'status1.name',
      width: 90
    },
    {
      label: '订单本地备注',
      prop: 'orderRemark'
    },
    {
      label: '锁单状态',
      render(h, { row }) {
        return row.mark.some((i) => i.enumName === 'LOCK') ? '已提交' : '未提交'
      },
      width: 90
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat
    },
    {
      label: '设计工单编号',
      prop: 'code'
    },
    {
      label: '工单标记',
      prop: 'mark',
      render(h, { row }) {
        return (
          <div class="flex">
            {row.mark.map((i) => (
              <div class="flex  items-center mr-0.5 border border-solid w-4 h-4 border-blue-500 text-blue-500">
                {i.name}
              </div>
            ))}
          </div>
        )
      }
    },
    {
      label: '商品名称',
      prop: 'spuTitles'
    },
    ,
    {
      label: '订单编号',
      prop: 'orderCode'
    },
    ,
    {
      label: '文件地址',
      prop: 'filePath'
    },
    ,
    {
      label: '客户网名',
      prop: 'buyerNick'
    },
    ,
    {
      label: '设计师',
      prop: 'workerName'
    },
    {
      label: '备注',
      prop: 'remark'
    }
  ],
  {
    width: 200,
    showOverflowTooltip: true
  }
)

async function setOrderInfo(params, fn) {
  modelForm.relationCode = params.refAid
  orderSourceArray['S3']['afterSale'].map((itemK) => {
    if (itemK.origin) {
      modelForm[itemK.key] =
        itemK.origin == 'operateAmount'
          ? params[itemK.origin] / 100
          : params[itemK.origin]
    }
  })
  fn?.()
}

async function getProductsFun(params) {
  if (prop.orderSourceType == 'S3') {
    await getSOrder(params)
  } else {
    await getProducts(params)
  }
}

async function getSOrder(params) {
  let [err, res] = await to(
    S3API.getS3OrderDetailsByNo({
      refOid: params
    })
  )
  if (!res.data) {
    ElMessage.warning('未找到相应结果')
    return
  }
  if (!err) {
    if (prop.type) {
      flowData.value = prop.type
      console.log('prop.type', prop.type)
      modelForm.shopName = prop.type.flowStoreName
      modelForm.wwId = prop.type.flowTbName
      modelForm.relatedFlowNo = prop.type.flowProduceNo
      modelForm.originalOrderNo = prop.type.systemOrderNoInfo
      if (res.data?.orderVoList?.length) {
        modelForm.relatedAfterOrderNo = res.data.orderVoList[0].refAid
      }

      // 从 'prop.type.productSimpleInfo' 提取“款数”后的数字

      const kuanShuMatch =
        prop.type?.productSimpleInfo?.match(/款数:(\d+)/) ?? null
      const kuanShu = kuanShuMatch ? kuanShuMatch[1] : ''
      auditorSelect.value = [
        { userName: userStore.name, userId: userStore.userId }
      ]
      modelForm.auditorName = userStore.name
      modelForm.auditorId = userStore.userId
      if (prop.type.supplementOrderList?.length > 0) {
        modelForm.supplementOrderNo =
          prop.type.supplementOrderList[0].systemOrderNoInfo
      }
      productList.value = [
        {
          thirdLineProdName: prop.type.flowProductName,
          thirdLineProdCode: prop.type.flowProductCode,
          thirdLineProdNum: prop.type.productRealNum,
          cateCode: prop.type.flowProductCate,
          品类: prop.type.flowProductCate,
          尺寸: prop.type.productSimpleInfo,
          工艺: prop.type.productSimpleCraft,
          材质: prop.type.productSimpleMaterial,
          款数: kuanShu,
          报价单号: prop.type.quoteOrderCode,
          金额: prop.type.totalPay / 100,
          payment: prop.type.totalPay,
          orderId: res.data.id
        }
      ]

      modelForm.orderAmount = prop.type.totalPay / 100

      // orderSourceArray['S3']['orderInfo'].map((itemK) => {
      //   if (itemK.origin) {
      //     modelForm[itemK.key] =
      //       itemK.origin == 'totalPrice'
      //         ? res.data[itemK.origin] / 100
      //         : res.data[itemK.origin]
      //   }
      // })
      afterSalesList.value = res.data?.orderVoList
      if (prop.type.supplementOrderList?.length > 1) {
        openSupplementOrder()
      }
    } else {
      productList.value = res.data?.itemList.map((item) => {
        item.thirdLineProdName = item.title
        item.thirdLineProdCode = item.standards
        item.systemOrderLineId = item.itemId
        return item
      })
    }
    //  S3货品 显示 回填
  }
}
async function getProducts(params) {
  let [err, res] = await to(
    OrderAPI.getDetailsByNo({
      thirdOrderNo: params
    })
  )
  if (!err) {
    let newArr
    if (res.data.orderProds.length) {
      newArr = res.data.orderProds.map((item) => {
        item.thirdLineProdProp = JSON.parse(item.thirdLineProdProp)
        return {
          ...item,
          ...item.thirdLineProdProp.cusProps,
          工艺: item.thirdLineProdProp?.cusProps?.['工艺']?.join(',')
        }
      })
    }
    productList.value = newArr
    orderSourceArray['D3']['orderInfo'].map((itemK) => {
      if (itemK.origin) {
        modelForm[itemK.key] =
          itemK.origin == 'totalPay'
            ? res.data[itemK.origin] / 100
            : res.data[itemK.origin]
      }
    })
  }
}
const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  formList.value
)
async function getAfterSale(params) {
  let [err, res] = await to(
    RelationAPI.getRelationByCode({
      code: params
    })
  )
  if (!err && res.data) {
    setForm(res)
  }
  if (!res.data) {
    ElMessage.warning('未搜索到相关信息')
  }
}
async function createAfterSaleOrderCode() {
  let [err, res] = await to(RelationAPI.createAfterSaleOrderCode({}))
  if (!err && res.data) {
    modelForm.relationCode = res.data
  }
}
function setForm(res) {
  orderSourceArray['D3']['afterSale'].map((itemK) => {
    if (itemK.origin) {
      modelForm[itemK.key] =
        itemK.origin == 'operateAmount'
          ? res.data[itemK.origin] / 100
          : res.data[itemK.origin]
    }
  })
  if (res.data['orderVo']) {
    let newArr
    if (res.data['orderVo'].orderProds.length) {
      newArr = res.data['orderVo'].orderProds.map((item) => {
        item.thirdLineProdProp = JSON.parse(item.thirdLineProdProp)
        return {
          ...item,
          ...item.thirdLineProdProp.cusProps,
          工艺: item.thirdLineProdProp.cusProps['工艺'].join(',')
        }
      })
    }
    orderSourceArray['D3']['orderInfo'].map((itemK) => {
      if (itemK.origin) {
        modelForm[itemK.key] =
          itemK.origin == 'totalPay'
            ? res.data['orderVo'][itemK.origin] / 100
            : res.data['orderVo'][itemK.origin]
      }
    })
    tableRef.value?.clearSelection()
    productList.value.push(...newArr)
  }
  auditorSelect.value = {
    userName: res.data['auditorName'],
    userId: res.data['auditorId']
  }
}
async function init(params) {
  getConfig()
  if (!prop.detail) {
    createAfterSaleOrderCode()
  }
  console.log('prop.detail', prop.detail)
  auditorSelect.value = [{ userName: userStore.name, userId: userStore.userId }]
  modelForm.auditorName = userStore.name
  modelForm.auditorId = userStore.userId
  productList.value = prop.detail?.id
    ? prop.detail?.orderSource == 'D3'
      ? prop.detail.d3.prod
        ? prop.detail.d3.prod.map((i) => {
            return {
              ...i,
              ...Object.entries(JSON.parse(i.thirdLineProdProp)).reduce(
                (acc, [key, value]) => {
                  return {
                    ...acc,
                    [key]: Array.isArray(value) ? value.join(',') : value
                  }
                },
                {}
              )
            }
          })
        : []
      : prop.detail.s3.prod
        ? [prop.detail.s3.prod]
        : []
    : []
  if (productList.value.length && prop.detail?.orderSource == 'S3') {
    productList.value.forEach((item) => {
      item.thirdLineProdName = item.title
      item.systemOrderLineId = item.itemId
      item.thirdLineProdNum = item.num
      item.thirdLineProdCode = item.outerId
      item.品类 = item.standards
      item.金额 = item.payment / 100
    })
  }
  console.log('prop.detail', prop.detail)
  if (prop.detail.cashback) {
    cashbackData.value = prop.detail.cashback
  }
}
const getConfig = async () => {
  const res = await GlobalAPI.getConfig({ num: 41 })
  if (res.code === 200) {
    configs.value = res.data
  }
}
init()
defineExpose({
  modelForm: async () => {
    await formRef.value?.validate()
    // console.log('1111', modelForm.auditorName ?? auditorSelect.value.userName,)
    return {
      ...modelForm,
      itemList: productList.value.map((item) => {
        return {
          title: item.thirdLineProdName,
          num: item.thirdLineProdNum,
          standards: item.cateCode,
          itemId: item.systemOrderLineId,
          payment: item.payment,

          outerId: item.thirdLineProdCode,
          orderId: item.orderId
        }
      }),
      cashback: cashbackData.value
        ? {
            ...cashbackData.value,
            id: route.query.id,
            orderNo: modelForm.originalOrderNo
          }
        : null,
      // itemList: productList.value.map((prod) => {

      //   return {
      //     thirdLineProdName: prod.thirdLineProdName,
      //     thirdLineProdSpuCode: prod.thirdLineProdSpuCode,
      //     thirdLineProdSpuName: prod.thirdLineProdSpuName,
      //     thirdLineProdCode: prod.thirdLineProdCode,
      //     thirdLineProdNum: prod.thirdLineProdNum,
      //     systemOrderId: prop.type.systemOrderId,
      //     thirdLineProdAmount: Math.round(prod.金额 * 100),
      //     thirdLineProdProp: JSON.stringify({
      //       品类: prod.品类,
      //       尺寸: prod.尺寸,
      //       工艺: prod.工艺,
      //       报价单号: prod.报价单号,
      //       材质: prod.材质,
      //       款数: prod.款数
      //     })
      //   }
      // }),
      auditorName: modelForm.auditorName || auditorSelect.value.userName,
      auditorId: modelForm.auditorName
        ? modelForm.auditorId
        : auditorSelect.value?.userId,
      employeeName: modelForm.employeeName || defaultSelection.value.userName,
      employeeId: modelForm.employeeName
        ? modelForm.employeeId
        : defaultSelection.value?.userId,
      relatedProdId: productList.value[0].systemOrderLineId
    }
  },

  getProductsFun: (val) => {
    getProductsFun(val)
  },
  createAfterSaleOrderCode: () => {
    createAfterSaleOrderCode()
  }
})

watch(
  () => prop.detail,
  () => {
    modelForm.originalOrderNo = prop.detail.systemOrderNoInfo
    modelForm.relatedFlowNo = prop.detail.flowProduceNo
  }
)
const getFlowNo = async (val) => {
  const [err, res] = await to(
    FlowAPI.getDetailsByNo({
      no: val
    })
  )
  if (!err) {
    flowData.value = res.data
    modelForm.originalOrderNo = res.data.systemOrderNoInfo
    modelForm.shopName = res.data.flowStoreName
    modelForm.wwId = res.data.flowTbName
    console.log('modelForm', modelForm)
    console.log('res', res.data.flowStoreName)
    modelForm.orderAmount = res.data.totalPay / 100 ?? ''
    if (res.data.supplementOrderList?.length > 0) {
      modelForm.supplementOrderNo =
        res.data.supplementOrderList[0].systemOrderNoInfo
    }

    // 从 'prop.type.productSimpleInfo' 提取“款数”后的数字
    const kuanShuMatch =
      prop.type?.productSimpleInfo?.match(/款数:(\d+)/) ?? null
    const kuanShu = kuanShuMatch ? kuanShuMatch[1] : ''

    productList.value = [
      {
        thirdLineProdName: res.data.flowProductName,
        thirdLineProdCode: res.data.flowProductCode,
        thirdLineProdNum: res.data.productRealNum,
        cateCode: res.data.flowProductCate,
        品类: res.data.flowProductCate,
        尺寸: res.data.productSimpleInfo,
        工艺: res.data.productSimpleCraft,
        材质: res.data.productSimpleMaterial,
        款数: kuanShu,
        报价单号: res.data.quoteOrderCode,
        金额: res.data.totalPay / 100,
        itemId: res.data.systemOrderNoInfo,

        standards: res.data.flowProductCate,
        num: res.data.productRealNum,
        title: res.data.flowProductName
      }
    ]

    // orderSourceArray['S3']['orderInfo'].map((itemK) => {
    //   if (itemK.origin) {
    //     modelForm[itemK.key] =
    //       itemK.origin == 'totalPrice'
    //         ? res.data[itemK.origin] / 100
    //         : res.data[itemK.origin]
    //   }
    // })

    console.log('res.data.systemOrderNoInfo', res.data.systemOrderNoInfo)
    let [err2, res2] = await to(
      S3API.getS3OrderDetailsByNo({
        refOid: res.data.systemOrderNoInfo
      })
    )
    if (!res2.data) {
      ElMessage.warning('未找到相应结果')
      return
    }
    if (!err2) {
      productList.value[0].orderId = res2.data.id

      afterSalesList.value = res2.data?.orderVoList
      if (res2.data?.orderVoList?.length) {
        modelForm.relatedAfterOrderNo = res2.data.orderVoList[0].refAid
      }
    }
  }
  if (flowData.value?.supplementOrderList?.length > 1) {
    openSupplementOrder()
  }
}
const openSupplementOrder = () => {
  const code = ref(flowData.value?.supplementOrderList[0].systemOrderNoInfo)

  const { destroy } = createInstance(
    <qyDialog
      width="500px"
      modelValue={true}
      title="选择补差单号"
      onConfirm={() => {
        modelForm.supplementOrderNo = code.value
        destroy()
      }}
      onCancel={() => destroy()}
    >
      {
        <div div>
          <ElSelect
            modelValue={code.value}
            onChange={(val) => {
              code.value = val
            }}
            placeholder="请选择"
            style={{ width: '200px' }}
          >
            {flowData.value?.supplementOrderList?.map((opt) =>
              h(ElOption, {
                label: opt.systemOrderNoInfo,
                value: opt.systemOrderNoInfo,
                key: opt.systemOrderNoInfo
              })
            )}
          </ElSelect>
        </div>
      }
    </qyDialog>
  )
}
const handleSaveCashback = (data) => {
  cashbackData.value = data
  cashbackOpen.value = false
}
const handleChangeEmployeeType = () => {
  if (!flowData.value) return
  console.log('modelForm.employeeType', modelForm.employeeType)
  if (
    modelForm.employeeType == '美工' &&
    flowData.value.designList?.length &&
    flowData.value.designList[0]?.designerName
  ) {
    modelForm.employeeName = flowData.value.designList[0]?.designerName ?? ''
    modelForm.employeeId = flowData.value.designList[0]?.designerId ?? ''
    defaultSelection.value = [
      { userName: modelForm.employeeName, userId: modelForm.employeeId }
    ]
  }
  console.log('modelForm.employeeType3', modelForm)
}
</script>
<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
          border-t-0 border-b-0 border-r-0
          text-2xl;
}
</style>
<style scoped>
:deep(.el-table__header) {
  thead {
    .el-table-column--selection {
      .cell {
        display: none;
      }
    }
  }
}
</style>

<template>
  <div>
    <div v-compute>
      <el-form
        size="small"
        v-bind="getFormProps()"
        ref="formRef"
        label-position="top"
      >
        <div class="flex flex-wrap space-x-1">
          <formItem prop="refOid" @keydown.enter="handleQuery" />
          <formItem prop="posCodeList" @keydown.enter="handleQuery" />
          <formItem prop="refType" @keydown.enter="handleQuery" />
          <formItem prop="type" @keydown.enter="handleQuery" />
          <formItem prop="orderStatus" @keydown.enter="handleQuery" />
          <formItem prop="openBuyerNick" @keydown.enter="handleQuery" />
          <formItem prop="openSellerNick" @keydown.enter="handleQuery" />
          <formItem prop="isRecord" @keydown.enter="handleQuery" />
          <formItem prop="createTime" @keydown.enter="handleQuery" />
          <el-form class="mt-7">
            <el-button
              type="primary"
              size="small"
              class="w-15"
              @click="handleQuery"
            >
              查询
            </el-button>
          </el-form>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2"></div>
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

<script setup lang="jsx" name="dsOrdersList">
import to from 'await-to-js'
import {
  refType,
  type,
  orderStatus,
  refundStatus,
  businessType,
  orderSource,
  deliveryType,
  flag,
  mark2,
  status
} from './jsonConfig.js'
import { ref, reactive, computed } from 'vue'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import {
  ErpAfterSalesStatisticsAPI,
  ShopAPI,
  S3API,
  DeliveryAPI
} from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import qyDialog from '@qiyin/components/qyDialog'
import { useRouter, useRoute } from 'vue-router'
import { RequestAPI } from '@api/index'
import EditOrder from './editOrder.vue'
import { useBottomBar } from '@/hooks'
import qyTable from '@qiyin/components/qyTable'
import useUserStore from '@/store/modules/user.js'
import { storeToRefs } from 'pinia'

const router = useRouter()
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
const userStore = useUserStore()
const { shops } = storeToRefs(userStore)

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem(
  computed(() => {
    return [
      {
        label: '店铺编码',
        key: 'posCodeList',
        type: 'select',
        value: shops.value.length ? shops.value.map((i) => i.shopCode) : [],
        options: shops.value.map((shop) => ({
          value: shop.shopCode,
          label: shop.shopName
        })),
        props: {
          clearable: true,
          multiple: true,
          filterable: true,
          'collapse-tags': true
        }
      },
      {
        label: 'S3单号',
        key: 'refOid',
        type: 'string',
        props: {
          clearable: true
        }
      },
      {
        label: '平台类型',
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
          placeholder: '请选择平台'
        }
      },
      {
        label: '订单状态',
        key: 'orderStatus',
        type: 'select',
        options: computed(() => {
          return orderStatus
        }),
        props: {
          'collapse-tags': true,
          filterable: true,
          // multiple: true,
          clearable: true,
          placeholder: '请选择订单状态'
        }
      },
      {
        label: '订单类型',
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
          placeholder: '请选择类型'
        }
      },
      {
        label: '卖家昵称',
        key: 'openSellerNick',
        type: 'string',
        props: {
          clearable: true
        }
      },
      {
        label: '买家昵称',
        key: 'openBuyerNick',
        type: 'string',
        props: {
          clearable: true
        }
      },
      {
        label: '创建时间',
        key: 'createTime',
        type: 'date',
        props: {
          clearable: true,
          type: 'datetimerange'
        }
      },
      {
        key: 'isRecord',
        value: 0,
        render: (h, { modelForm }) => {
          return (
            <div class="flex items-center justify-center">
              <ElCheckbox
                border
                label="未录单"
                size="small"
                onChange={(val) => {
                  modelForm.isRecord = val ? 1 : 0
                }}
              ></ElCheckbox>
            </div>
          )
        }
      }
    ]
  }),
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
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '店铺编码',
      prop: 'posCode',
      width: 120,
      fixed: 'left'
    },
    {
      label: 'S3单号',
      prop: 'refOid',
      width: 180
    },
    {
      label: '货品',
      width: 60,
      prop: 'showSubOrder',
      type: 'menu-horizontal',
      menus: [
        {
          label: '查看',
          async function({ row }, { setLoading }) {
            setLoading(true)
            const [err, res] = await to(S3API.getS3OrderDetails({ id: row.id }))
            if (!err) {
              showSubOrder(res.data)
            }
            setLoading(false)
          }
        }
      ]
    },
    {
      label: '平台类型',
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
      label: '订单类型',
      prop: 'type',
      width: 100,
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
      prop: 'status',
      width: 120,
      render(h, { row }) {
        return (
          <div>
            {orderStatus.find((i) => i.value === row.orderStatus)?.label ?? ''}
          </div>
        )
      }
    },
    {
      label: '应收金额',
      prop: 'totalFee',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 100
    },
    {
      label: '实付金额',
      prop: 'payment',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 100
    },
    {
      label: '实收金额',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'receivedPayment',
      width: 100
    },
    {
      label: '原价合计',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalPrice',
      width: 100
    },
    {
      label: '售价合计',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalSellPrice',
      width: 100
    },
    {
      label: '快递费用',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'postFee',
      width: 100
    },
    {
      label: '服务费',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'serviceFee',
      width: 100
    },
    {
      label: '优惠金额',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'discountFee',
      width: 100
    },
    {
      label: '下单时间',
      prop: 'orderTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '修改时间',
      prop: 'modifyTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '支付时间',
      prop: 'payTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '发货时间',
      formatter: timeFormat,
      prop: 'shippingTime',
      width: 160
    },
    {
      label: '完成时间',
      formatter: timeFormat,
      prop: 'finishTime',
      width: 160
    },
    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createTime',
      width: 160
    },
    {
      label: '预计发货时间',
      formatter: timeFormat,
      prop: 'deliveryTime',
      width: 160
    },
    {
      label: '最晚发货时间',
      formatter: timeFormat,
      prop: 'latestDeliveryTime',
      width: 160
    },
    {
      label: '收件人地址',
      prop: 'receiverCountry',
      width: 140,
      render(h, { row }) {
        return (
          <div>
            {row.receiverCountry +
              row.receiverState +
              row.receiverCity +
              row.receiverDistrict +
              row.receiverTown}
          </div>
        )
      }
    },
    {
      label: '售后状态',
      prop: 'refundStatus',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            {
              refundStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refundStatus]
            }
          </div>
        )
      }
    },
    {
      label: '订单旗帜',
      prop: 'flag',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              flag.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.flag]
            }
          </div>
        )
      }
    },
    {
      label: '卖家备注',
      prop: 'sellerMemo',
      width: 160
    },
    {
      label: '买家备注',
      prop: 'buyerMemo',
      width: 160
    },
    {
      label: '卖家昵称',
      prop: 'openSellerNick',
      width: 160
    },
    {
      label: '买家昵称',
      prop: 'openBuyerNick',
      width: 160
    },
    // {
    //   label: '平台买家ID',
    //   prop: 'openBuyerId',
    //   width: 160
    // },
    {
      label: '物流公司编码',
      prop: 'logisticsPartnerCode',
      width: 160
    },
    {
      label: '物流单号',
      prop: 'logisticsOrderNo',
      width: 160
    },
    {
      label: '平台仓库编码',
      prop: 'refWhsCode',
      width: 160
    },
    {
      label: '交易类型',
      prop: 'businessType',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              businessType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.businessType]
            }
          </div>
        )
      }
    },
    {
      label: '订单来源',
      prop: 'orderSource',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              orderSource.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.orderSource]
            }
          </div>
        )
      }
    },
    {
      label: '发货方式',
      prop: 'deliveryType',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              deliveryType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.deliveryType]
            }
          </div>
        )
      }
    },
    {
      label: '集运类型',
      prop: 'consolidateType',
      width: 160
    },
    {
      label: '平台服务费',
      prop: 'platServiceFee',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 160
    },
    {
      label: '订单标记',
      prop: 'mark2',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              mark2.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.mark2]
            }
          </div>
        )
      }
    },
    {
      label: '操作',
      type: 'menu',
      width: 80,
      fixed: 'right',
      menus: [
        {
          label: '订单详情',
          async function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.S3_ORDER_DETAIL,
              query: {
                id: row.id
              }
            })
          }
        },
        {
          label: '编辑订单',
          async function({ row }) {
            const { destroy } = createInstance(
              <qyDialog
                width={'700px'}
                modelValue={true}
                title={'编辑订单'}
                confirmProps={computed(() => ({ loading: btnLoading.value }))}
                onCancel={() => destroy()}
                onConfirm={async () => {
                  const valid = await editRef?.value?.validate()
                  if (!valid) return
                  const { modelForm } = editRef.value
                  btnLoading.value = true
                  const payload = {
                    posCode: modelForm.posCode,
                    refOid: modelForm.refOid,
                    receiverName: modelForm.receiverName,
                    receiverState: modelForm.receiverState,
                    receiverCity: modelForm.receiverCity,
                    receiverDistrict: modelForm.receiverDistrict,
                    receiverTown: modelForm.receiverTown,
                    receiverAddress: modelForm.receiverAddress,
                    receiverMobile: modelForm.receiverMobile,
                    receiverPhone: modelForm.receiverPhone,
                    receiverZip: modelForm.receiverZip
                  }
                  const [err, res] = await to(
                    DeliveryAPI.updateReceiver(payload)
                  )
                  btnLoading.value = false
                  if (!err) {
                    ElMessage.success('保存成功')
                    destroy()
                    handleQuery()
                  } else {
                    ElMessage.error(res?.msg || '保存失败')
                  }
                }}
              >
                <EditOrder ref={editRef} row={row} />
              </qyDialog>
            )
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'dsOriginOrderList'
  }
)
async function handlePhone(row) {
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

const { cols: SubOrderCols } = useCol(
  [
    {
      label: '货品标题',
      prop: 'title'
    },
    {
      label: '平台SPU_ID',
      prop: 'refSpuId',
      width: 130
    },
    {
      label: '平台SKU_ID',
      prop: 'refSkuId',
      width: 130
    },
    {
      label: '货品规格',
      prop: 'standards'
    },
    {
      label: '售价合计',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalSellPrice'
    },
    {
      label: '原价合计',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalPrice'
    },
    {
      label: '原价',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'price'
    },
    {
      label: '售价',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'sellPrice'
    },
    {
      label: '应收',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'totalFee'
    },
    {
      label: '单个商品应收',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'singleFee',
      width: 120
    },
    {
      label: '数量',
      prop: 'num'
    },
    {
      label: '售后状态',
      prop: 'refundStatus',
      render(h, { row }) {
        return (
          <div>
            {
              refundStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refundStatus]
            }
          </div>
        )
      }
    },
    {
      label: '订单状态',
      prop: 'status',
      render(h, { row }) {
        return (
          <div>
            {
              orderStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.status]
            }
          </div>
        )
      }
    },
    {
      label: '商品图片URL',
      type: 'image',
      prop: 'picUrl',
      width: 130
    },
    {
      label: '是否赠品',
      prop: 'isFreeGift',
      render(h, { row }) {
        return <div>{row.isFreeGift != 'false' ? '有' : '无'}</div>
      }
    },
    {
      label: '订单标记',
      prop: 'mark2',
      render(h, { row }) {
        return (
          <div>
            {
              mark2.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.mark2]
            }
          </div>
        )
      }
    },
    {
      label: '子订单实付金额-目前仅支持淘宝平台',
      prop: 'payment',
      width: 250,
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '平台服务费',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'platServiceFee',
      width: 160
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function showSubOrder(data) {
  createInstance((destroy) => {
    return (
      <qyDialog
        width="85vw"
        title="子订单列表"
        layouts={false}
        onCancel={() => destroy()}
      >
        <qyTable
          ref="tableRef"
          data={data.itemList}
          border
          tooltip-effect="dark"
          row-key="produceFlowId"
        >
          <SubOrderCols />
        </qyTable>
      </qyDialog>
    )
  })
}
async function handleQuery(pagination) {
  if (!modelForm.posCodeList.length) return ElMessage.warning('请选择店铺')
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    S3API.getS3OrderList({
      ...query,
      ...modelForm,
      createStartTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[0])
        : '',
      createEndTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[1])
        : '',
      createTime: null
    })
  )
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

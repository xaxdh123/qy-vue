<template>
  <div class="h-full">
    <express-selector v-compute @select="(express) => (currentSelectExpress = express)" />
    <qy-query-form v-compute label-position="top" size="small" v-model="queryForm" :model :options="{
      syncQuery: true,
      compact: true,
      id: 'CreateExpressOrderForm',
      showFilter: true
    }" :query-loading="loading" @query="handleQuery" item-draggable>
    <div class=" m-qf-sm" v-compute>
      <el-button @click="toggleExpand(true)"> 展开 </el-button>
      <el-button @click="toggleExpand(false)"> 收起 </el-button>
    </div>
    </qy-query-form>
   
    <div>
      <wrapper>
        <qy-table v-compute.gap ref="tableRef" v-loading="loading" :data="list" border height="100%"
          @select="toggleExpandAndDadanSelection" @select-all="toggleAllSelection" tooltip-effect="dark">
          <cols />
        </qy-table>
      </wrapper>
      <Pagination v-compute v-show="total > 0" v-model:page="query.page" v-model:limit="query.pageSize" :total="total"
        @pagination="handleQuery" />
    </div>
    <qy-dialog :z-index="4000" v-model="createProgressDialog" v-if="createProgressDialog" title="打单进度" width="500px"
      :layout="false" @close="resetProgress">
      <el-progress :text-inside="true" :stroke-width="26" :percentage="createProgress"></el-progress>
      <div class="text-center text-base mt-4">
        {{ createProgressInfo }}
      </div>
      <div class="mt-4">
        <el-alert class="mb-1" v-for="error in createError" type="error" :closable="false">
          {{ error }}
        </el-alert>
      </div>
    </qy-dialog>

    <!-- <div class="flex justify-end mt-2">
      <el-button @click="active--" v-if="active > 0">上一步</el-button>
      <el-button :loading="createBtnLoading" type="primary" @click="next">{{
        active === 2 ? '创建' : '下一步'
      }}</el-button>
    </div> -->
    <Submit v-if="dialogOpen" :open="dialogOpen" :data="submitSelection" :autoDelivery="autoDelivery" @close="
      () => {
        dialogOpen = false
        tableRef.clearSelection()
      }
    " :regExp="regExp" :currentSelectExpress="currentSelectExpress" @add="
      () => {
        dialogOpen = false
        handleQuery()
      }
    "></Submit>
  </div>
</template>
<script setup lang="jsx" name="CreateExpressOrder">
import { DeliveryAPI, RequestAPI, S3API, GlobalAPI, FlowAPI } from '@/api/__generated__'
import { useCol, useCreateInstance, useFormItem, useHeight } from '@qiyin/hooks'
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
  mark2
} from '../../list/jsonConfig.js'
import { addressParse, amountFormatter, timeFormat } from '@qiyin/utils'
import Pagination from '@qiyin/components/Pagination'
import { ElButton, ElCheckbox, ElMessage, ElTransfer } from 'element-plus'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import expressSelector from './expressSelector'
import QyDialog from '@qiyin/components/qyDialog'
import EditOrder from './editOrder'
import { useBottomBar } from '@qiyin/hooks'
import { CainiaoPrint, PinduoduoPrint } from './print/module'
import { throttle, uniq } from 'lodash-es'
import qyDialog from '@qiyin/components/qyDialog'
import { computed, nextTick } from 'vue'
import SelectSellingWare from '@/components/SelectSellingWare'
import usePrintPluginStore from '@/store/modules/printPlugin.js'
import { storeToRefs } from 'pinia'
import PrintPluigin from '@/components/PrintPluigin'
import { defineFormModel } from '@qiyin/components/qyQueryForm'
import useOrderCommentsBar from '@/hooks/useOrderCommentsBar'
import { config } from 'localforage'
import Submit from './submit.vue'
import Selection from 'quill/core/selection.js'
import { useRoute } from 'vue-router'
const route = useRoute()
const query = reactive({
  page: 1,
  pageSize: 20
})
const queryForm = ref({})
const total = ref(0)
const list = ref([])
const loading = ref(false)
const getS3OrderDetailLoading = ref(false)
const order = ref()
const s3OrderDetail = ref()
const tableRef = ref()
const currentSelectExpress = ref()
const createProgressDialog = ref(false)
const createProgressInfo = ref('大单中')
const createProgress = ref(0)
const createError = ref([])
const createBtnLoading = ref(false)
const dadanRefs = new Map()
const autoDelivery = ref(true)
const dialogOpen = ref(false)
const submitSelection = ref([])
const orderCommentsFlowId = ref()
const regExp = ref('')
const sellingWareList = ref([])
useBottomBar(
  () => {
    return (
      <div class="flex items-center gap-x-1">
        <ElButton
          type="primary"
          onClick={handleBtnClick}
          loading={createBtnLoading.value}
        >
          创建物流单
        </ElButton>
        <ElCheckbox
          border
          label="自动发货"
          v-model={autoDelivery.value}
        ></ElCheckbox>

        <PrintPluigin />
      </div>
    )
  },
  { id: 'CreateExpressOrder' }
)

const createInstance = useCreateInstance()
const printPluginStore = usePrintPluginStore()
printPluginStore.connect()

const { wrapper, vCompute } = useHeight({ minus: '0px',defaultHeight:'100px' })
const handleTypesettingNoChange = throttle(async () => {
  await handleQuery()
  if (!queryForm.value.typesettingNo) return
  if (!currentSelectExpress.value)
    return ElMessage.warning('选择快递后会自动选中订单')

  setTimeout(() => {
    const orders = list.value.filter((order) => {
      if (currentSelectExpress.value.ewPlatformType === 'PDD') {
        return order.refType === 'PDD'
      } else {
        return order.refType !== 'PDD'
      }
    })
    for (const order of orders) {
      tableRef.value.toggleRowSelection(order, true)
      toggleExpandAndDadanSelection(null, order)
    }
  })
}, 100)

const model = defineFormModel([
  {
    label: '店铺编码',
    key: 'posCode',
    type: 'string',
    props: {
      clearable: true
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
    label: '商品编码',
    key: 'sellingWareCode',
    type: 'string',
    props: {
      clearable: true,
      placeholder: '点击选择商品',
      onClear: () => {
        queryForm.value.sellingWareName = ''
        queryForm.value.sellingWareCode = ''
      },
      onClick: () => {
        createInstance((destroy) => {
          return (
            <SelectSellingWare
              open={true}
              onClose={destroy}
              selection={sellingWareList.value}
              onSelect={(sellingWare) => {
                queryForm.value.sellingWareName = sellingWare
                  .map((i) => i.sellingWareName)
                  .join(',')
                queryForm.value.sellingWareCode = sellingWare
                  .map((i) => i.sellingWareCode)
                  .join(',')
                destroy()
              }}
            ></SelectSellingWare>
          )
        })
      }
    }
  },
  {
    label: '商品名称',
    key: 'sellingWareName',
    type: 'string',
    props: {
      clearable: true,
      placeholder: '点击选择商品',
      onClear: () => {

        queryForm.value.sellingWareName = ''
        queryForm.value.sellingWareCode = ''
      },
      onClick: () => {
        createInstance((destroy) => {
          return (
            <SelectSellingWare
              open={true}
              onClose={destroy}
              selection={sellingWareList.value}
              onSelect={(sellingWare) => {
                queryForm.value.sellingWareName = sellingWare
                  .map((i) => i.sellingWareName)
                  .join(',')
                queryForm.value.sellingWareCode = sellingWare
                  .map((i) => i.sellingWareCode)
                  .join(',')
                destroy()
              }}
            ></SelectSellingWare>
          )
        })
      }
    }
  },
  {
    label: '大版号',
    key: 'typesettingNo',
    type: 'string',
    props: {
      clearable: true
    }
  },
  {
    label: '物流单号',
    key: 'logisticsOrderNo',
    type: 'string',
    props: {
      clearable: true
    }
  },
  {
    label: '旺旺号',
    key: 'nickName',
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
    key: 'statusList',
    type: 'select',
    value: ['NOT_SHIPPED', 'PART_SHIPPED'],
    options: computed(() => {
      return orderStatus
    }),
    props: {
      'collapse-tags': true,
      filterable: true,
      multiple: true,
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

    key: 'typesetNotShipped',
    render: (h, { modelForm }) => {
      return (
        <div class="flex items-center justify-center">
          <ElCheckbox
            border
            label="有大版未发货"
            size="small"
            onChange={(val) => {
              queryForm.value.typesetNotShipped = val
            }}
          ></ElCheckbox>
        </div>
      )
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
])

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      type: 'setup'
    },
    {
      type: 'expand',
      render(h, { row }) {
        return (
          <div class="pl-2">
            <div class="flex items-center text-xs ml-2 mb-1">
              <div class="w-2 h-2 mr-2 rounded-full bg-blue-400"></div>
              <span>大单列表</span>
            </div>
            <ElTable
              border
              data={row.produceFlowList}
              onSelect={handleExpandTableSelection}
              ref={(el) => dadanRefs.set(row.refOid, el)}
            >
              <DadanCols />
            </ElTable>
          </div>
        )
      }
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
      width: 160,
      copy: true
    },
    {
      label: '买家备注',
      prop: 'buyerMemo',
      width: 160,
      copy: true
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
      fixed: 'right',
      width: 60,
      menus: [
        {
          label: '修改地址',
          async function({ row }) {
            const editRef = ref()
            const btnLoading = ref(false)

            const { destroy } = createInstance(
              <QyDialog
                width={'700px'}
                modelValue={true}
                title={'修改地址'}
                confirmProps={computed(() => ({ loading: btnLoading.value }))}
                onCancel={() => destroy()}
                onConfirm={async () => {
                  const valid = await editRef?.value?.validate()
                  if (!valid) return
                  const form = editRef.value.getForm()
                  console.log(form)
                  btnLoading.value = true
                  const payload = {
                    posCode: form.posCode,
                    refOid: form.refOid,
                    receiverName: form.receiverName,
                    receiverState: form.receiverState,
                    receiverCity: form.receiverCity,
                    receiverDistrict: form.receiverDistrict,
                    receiverTown: form.receiverTown,
                    receiverAddress: form.receiverAddress,
                    receiverMobile: form.receiverMobile,
                    receiverPhone: form.receiverPhone,
                    receiverZip: form.receiverZip
                  }
                  const [err, res] = await to(
                    DeliveryAPI.updateReceiver(payload)
                  )
                  btnLoading.value = false
                  if (!err) {
                    ElMessage.success('保存成功')
                    handleQuery()
                    destroy()
                  }
                }}
              >
                <EditOrder ref={editRef} row={row} />
              </QyDialog>
            )
          }
        },
        {
          label: '直接发货',
          function({ row }) {
            if (!currentSelectExpress.value)
              return ElMessage.warning('请先选择物流')
            const trackNo = ref('')
            const btnLoading = ref(false)
            createInstance((destroy) => {
              return (
                <QyDialog
                  width="600px"
                  confirm-props={computed(() => ({
                    loading: btnLoading.value
                  }))}
                  title="直接发货"
                  onCancel={destroy}
                  onConfirm={async () => {
                    btnLoading.value = true
                    const [err, res] = await to(
                      DeliveryAPI.sendDirectOrder({
                        packages: [
                          {
                            companyCode: currentSelectExpress.value.code,
                            outSid: trackNo.value
                          }
                        ],
                        posCode: row.posCode,
                        refOid: row.refOid
                      })
                    )
                    if (!err) {
                      ElMessage.success('发货成功')
                      destroy()
                    }
                    btnLoading.value = false
                  }}
                >
                  <ElInput
                    v-model={trackNo.value}
                    placeholder="请输入物流单号"
                  ></ElInput>
                </QyDialog>
              )
            })
          }
        },

      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'CreateExpressOrderTable'
  }
)

const { cols: DadanCols } = useCol(
  [
    {
      type: 'selection',
      fixed: 'left',
      reserveSelection: true
    },
    {
      type: 'setup',
      fixed: 'left'
    },
    {
      label: '三方订单号',
      prop: 'systemOrderNoInfo',
      fixed: 'left',
      width: 220,
      copy: true
    },

    {
      label: '生产大单号',
      prop: 'flowProduceNo',
      width: 140
    },
    {
      label: '设计图',
      width: 120,
      type: 'image',

      showOverflowTooltip: false,
      image: {
        trigger: 'hover',
        size: 64,
        compressor: {
          w: 64,
          h: 64
        },

        watermark: ({ row }) => {
          return {
            content: row.systemOrderNo,
            font: {
              textBaseline: 'top',
              fontFamily: 'emoji'
            }
          }
        }
      },
      prop: 'designImage'
    },
    {
      label: '大版号',
      prop: 'typesetNo',
      width: 150,
      copy: true
    },
    {
      label: '物流单号',
      prop: 'flowLogisticsNo',
      width: 180
    },
    {
      label: '货品名称[详情]',
      width: 160,
      prop: 'flowProductName'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '计划完成时间',
      prop: 'orderPlanCompleteTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '订单数量',
      width: 80,
      align: 'center',
      prop: 'productRealNum'
    },
    {
      label: '货品分类',
      width: 80,
      prop: 'flowProductCate'
    },
    {
      label: '货品属性',
      width: 200,
      prop: 'productSimpleInfo'
    },
    {
      label: '货品材质',
      width: 200,
      prop: 'productSimpleMaterial'
    },
    {
      label: '货品工艺',
      width: 200,
      prop: 'productSimpleCraft'
    },
    {
      label: '货品编码',
      width: 120,
      prop: 'flowProductCode'
    },
    {
      label: '订单备注',
      width: 200,
      prop: 'flowProductRemark',
      copy: true

    },
    {
      label: '发货备注',
      width: 200,
      prop: 'shippingRemark'
    },
    {
      label: '美工',
      prop: 'designList.designerName',
      render(h, { row }) {
        return (row.designList ?? []).map((i) => i.designerName).join(',')
      }
    },

    {
      label: '客服',
      prop: 'flowCreateUserName',
      type: 'profile',
      profiles: ({ row }) => [
        {
          label: row.flowCreateUserName,
          value: row.flowCreateUser
        }
      ]
    },
    {
      label: '最新进度',
      width: 200,
      prop: 'flowLastestProgressInfo'
    },
    {
      label: '最新更新时间',
      prop: 'flowLastestProgressTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '生产最新备注',
      prop: 'orderExtra.flowRemark',
      width: 180
    },
    {
      label: '店铺',
      prop: 'flowStoreName'
    },
    {
      label: '客户旺旺',
      prop: 'flowTbName'
    },
    {
      label: '跟单人员',
      prop: 'thirdUserName'
    },
    {
      label: '收件人',
      prop: 'flowRecvName'
    },
    {
      label: '收件人电话',
      prop: 'flowRecvPhone'
    },
    {
      label: '地址',
      prop: 'flowRecvAddress'
    },
    {
      label: '详细地址',
      prop: 'flowRecvArea',
      width: 380
    },
    {
      label: '定稿时间',
      prop: 'orderDesignedTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '操作',
      type: 'menu',
      fixed: 'right',
      width: 60,
      menus: [
        {
          label: '发货备注',
          async function({ row, $index }) {
            const remark = ref(row.shippingRemark || '')
            const btnLoading = ref(false)
            createInstance((destroy) => {
              return (
                <qyDialog title="设置发货备注" modelValue={true} width="600px" confirm-props={computed(() => ({
                  loading: btnLoading.value
                }))} onConfirm={async () => {
                  btnLoading.value = true
                  const [err, res] = await to(
                    FlowAPI.setFlowDeliverRemark({
                      shippingRemark: remark.value,
                      flowNos: [row.flowProduceNo]
                    })
                  )
                  if (!err) {
                    ElMessage.success('设置成功')
                    handleQuery()
                    destroy()
                  }
                  btnLoading.value = false
                }}
                  onCancel={destroy()}
                >
                  <el-input v-model={remark.value} type="textarea" rows={5}></el-input>
                </qyDialog>
              )
            })
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    width: 140,
    id: 'CreatExpressOrderDadanTable'
  }
)

// useBottomBar(
//   () => {
//     return (

//     )
//   },
//   { id: 'CreateFormOrderBottomBar' }
// )

function toggleExpand(isExpand) {
  list.value.forEach((item) => {
    tableRef.value.toggleRowExpansion(item, isExpand)
  })
}

async function toggleAllSelection() {
  list.value.forEach((row) => toggleExpandAndDadanSelection([], row))
}

async function toggleExpandAndDadanSelection(rows, row) {
  await nextTick()
  const isCheck = tableRef.value.getSelectionRows().some((i) => i === row)
  tableRef.value.toggleRowExpansion(row, isCheck)
  await nextTick()
  const dadanTableRef = dadanRefs.get(row.refOid)
  row?.produceFlowList.forEach((produceOrder) => {
    dadanTableRef.toggleRowSelection(produceOrder, isCheck)
  })
}

async function handleExpandTableSelection(rows, row) {
  await nextTick()
  const checkedRowParent = list.value.find((parent) =>
    parent.produceFlowList?.some((child) => child === row)
  )
  if (!checkedRowParent) return
  tableRef.value.toggleRowSelection(checkedRowParent, true)
}

async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize
  console.log(queryForm.value, 'queryForm.value')
  let sellingWare = []
  if (route.query.sellingWare) {
    sellingWare = JSON.parse(route.query.sellingWare)
  }
  console.log(sellingWare, 'sellingWare')
  const body = {
    ...query,
    ...queryForm.value,
    sellingWare: sellingWare?.map((item) => item.sellingWareCode).join(',')
  }
  if (body.createTime2?.length) {
    body.createStartTime = queryForm.value.createTime2[0]
    body.createEndTime = queryForm.value.createTime2[1]
  } else {
    body.createStartTime = ''
    body.createEndTime = ''
  }
  const [err, res] = await to(S3API.getS3OrderFlowList(body))
  if (!err) {
    list.value = res.data?.records || []

    total.value = res.data?.total || 0
  }
  loading.value = false
}

async function init() {
  // const sellingWareList = JSON.parse(localStorage.getItem('sellingWareList') || '[]')
  // if (sellingWareList.length > 0) {
  //   sellingWareList.value = sellingWareList
  // }
  getConfig()
  handleQuery()
}
const getConfig = async () => {
  const res = await GlobalAPI.getConfig({ num: 5 })
  if (res.code == 200) {
    res.data.forEach((item) => {
      if (item.globalKey == 'GC-R-REPO') {
        regExp.value = new RegExp(item.globalValue)
      }
    })
  }
}
onMounted(() => {
  init()
})

async function getS3OrderDetail() {
  getS3OrderDetailLoading.value = true
  let err, res
    ;[err, res] = await to(
      S3API.getS3OrderDetails({
        id: order.value.id
      })
    )
  if (!err) {
    s3OrderDetail.value = res.data
  }
  getS3OrderDetailLoading.value = false
}

function handleSelectPrinter() {
  if (!currentSelectExpress.value) return ElMessage.warning('请先选择快递')

  const currentPrinter = getPrinter()

  currentPrinter.getPrinters()
}

function resetProgress() {
  createProgressDialog.value = false
  createError.value = []
  createProgressInfo.value = ''
  createProgress.value = 0
}

async function createExpressOrderManually(orders) {
  const currentPrinter = getPrinter()
  const data = ref(
    orders.map((order) => ({
      label: `${order.openBuyerNick}-${order.refOid}-${order.posName}`,
      key: order.refOid,
      order
    }))
  )
  const value = ref([])
  const getLeftList = () =>
    data.value.filter((i) => !value.value.includes(i.key))
  const getRightList = () =>
    data.value.filter((i) => value.value.includes(i.key))
  const leftBtnLoading = ref(false)
  const rightBtnLoading = ref(false)

  function isOrdersFromSameShop(orders) {
    return orders.every(
      (order) => order.order.posCode === orders[0].order.posCode
    )
  }

  createInstance((destroy) => {
    return (
      <qyDialog
        width="1000px"
        title="创建物流单"
        onCancel={() => destroy()}
        layout={false}
      >
        <ElTransfer
          v-model={value.value}
          data={data.value}
          style={{
            '--el-transfer-panel-width': '370px'
          }}
          titles={['单独发货', '合并发货']}
        >
          {{
            'left-footer': () => {
              return (
                <ElButton
                  class="w-full"
                  loading={leftBtnLoading.value}
                  type="primary"
                  onClick={() => {
                    const left = getLeftList()
                    if (!left.length) return
                    // handleCreate(left.map((i) => i.order))
                    let orders = left.map((i) => i.order)
                    orders.forEach((order) => {
                      const dadanTableRef = dadanRefs.get(order.refOid)

                      order.selection = dadanTableRef?.getSelectionRows() ?? []
                    })
                    submitSelection.value = orders
                    dialogOpen.value = true
                    destroy()
                  }}
                >
                  确定
                </ElButton>
              )
            },
            'right-footer': () => {
              const right = getRightList()
              const check = isOrdersFromSameShop(getRightList())
              return (
                <ElButton
                  class="w-full"
                  loading={rightBtnLoading.value}
                  type={check && right.length ? 'primary' : 'warning'}
                  disabled={!check || !right.length}
                  onClick={async () => {
                    const right = getRightList()
                    if (!right.length) return
                    const check = isOrdersFromSameShop(right)
                    if (!check) return ElMessage.warning('请选择同店铺的订单')
                    const currentPrinter = getPrinter()
                    if (!currentPrinter.printer) {
                      handleSelectPrinter()
                      return ElMessage.error('打印组件链接异常')
                    }
                    rightBtnLoading.value = true
                    const [err, res] = await to(
                      getElectronicBill(right.map((i) => i.order))
                    )
                    if (err) {
                      rightBtnLoading.value = false
                      return
                    }
                    const [err1, res1] = await to(
                      DeliveryAPI.getWaybillPrintData([res.data.trackingNo])
                    )
                    if (err1) {
                      rightBtnLoading.value = false
                      return
                    }
                    const [err2, res2] = await to(
                      currentPrinter.print(
                        res1.data,
                        currentSelectExpress.value.templateUrl
                      )
                    )
                    if (err2) {
                      rightBtnLoading.value = false
                      return
                    }
                    rightBtnLoading.value = false
                    const rightKeys = right.map((i) => i.key)
                    value.value = []
                    data.value = data.value.filter(
                      (i) => !rightKeys.includes(i.key)
                    )
                    delivery([res.data.trackingNo])
                  }}
                >
                  {!right.length
                    ? '请选择订单'
                    : check
                      ? '确定'
                      : '请选择同店铺的订单'}
                </ElButton>
              )
            }
          }}
        </ElTransfer>
      </qyDialog>
    )
  })
}

async function getElectronicBill(orders) {
  const body = {
    cpCode: currentSelectExpress.value.code,
    cpName: currentSelectExpress.value.name,
    platForm: currentSelectExpress.value.ewPlatformType,
    packages: orders.map((order) => {
      const dadanTableRef = dadanRefs.get(order.refOid)
      return {
        posCode: order.posCode,
        refOid: order.refOid,
        items: dadanTableRef
          ? dadanTableRef.getSelectionRows().map((flow) => ({
            itemId: flow.itemId,
            num: flow.productRealNum,
            name: flow.flowProductName,
            flowNo: flow.flowProduceNo
          }))
          : []
      }
    })
  }

  const [err, res] = await to(DeliveryAPI.getElectronicBill(body))
  if (!err) {
    return res
  }
  throw err
}

async function createExpressOrder(orders) {
  const currentPrinter = getPrinter()
  let p = 0
  const next = () =>
    (createProgress.value = ((++p / orders.length) * 100).toFixed(2))
  for (const order of orders) {
    createProgressInfo.value = `获取${order.refOid}电子面单中...`
    const [err, res] = await to(getElectronicBill([order]))
    if (err) {
      createBtnLoading.value = false
      createError.value.push(`${order.refOid}: ${err.message}`)
      next()
      continue
    }
    const [err1, res1] = await to(
      DeliveryAPI.getWaybillPrintData([res.data.trackingNo])
    )
    if (err1) {
      createBtnLoading.value = false
      createError.value.push(`${order.refOid}获取打印数据失败`)
      next()
      continue
    }

    const [err2, res2] = await to(
      currentPrinter.print(res1.data, currentSelectExpress.value.templateUrl)
    )
    if (err2) {
      createBtnLoading.value = false
      createError.value.push(`${order.refOid}打印失败: ${err2.message}`)
      next()
      continue
    }
    if (autoDelivery.value) {
      const [err3, res3] = await to(delivery([res.data.trackingNo]))
      if (err3) {
        createError.value.push(`${order.refOid}发货失败: ${err3.message}`)
      }
    }
    next()
  }
}

function getPrinter() {
  const cainiaoPrinter = new CainiaoPrint()
  const pddPrinter = new PinduoduoPrint()
    ;[cainiaoPrinter, pddPrinter].forEach((plugin) => {
      plugin.addEventListener('connect_error', () => {
        ElMessage.error('打印机连接失败')
      })
    })
  const currentPrinter =
    currentSelectExpress.value.ewPlatformType === 'PDD'
      ? pddPrinter
      : cainiaoPrinter

  return currentPrinter
}

async function handleBtnClick() {
  const orders = tableRef.value.getSelectionRows()
  // if (!orders.length) return ElMessage.warning('请选择订单')
  if (!currentSelectExpress.value) return ElMessage.warning('请选择快递')
  submit(orders)

  return
  let str = []
  let array = []
  orders.forEach((item) => {
    if (item?.receiverAddress && regExp.value.test(item?.receiverAddress)) {
      array.push(item)
    }
    item.produceFlowList.forEach((item2) => {
      if (item2.flowProductRemark) {
        let arr = item2.flowProductRemark.split('\n')
        arr.forEach((item3) => {
          if (item3.includes('本地备注：') && item3.slice(5).trim()) {
            let obj = {
              systemOrderNoInfo: item2.systemOrderNoInfo,
              value: item3.slice(5),
              flowProductName: item2.flowProductName
            }
            str.push(obj)
          }
        })
      }
    })
  })
  const groupedStr = Object.values(
    str.reduce((acc, item) => {
      const key = item.systemOrderNoInfo ?? ''
      if (!acc[key]) acc[key] = []
      acc[key].push(item)
      return acc
    }, {})
  ).map((group) => {
    const seen = new Set()
    return group.filter((item) => {
      if (seen.has(item.value)) return false
      seen.add(item.value)
      return true
    })
  })
  if (groupedStr.length) {
    let html = ''
    console.log(groupedStr)
    groupedStr.forEach((group) => {
      let value = ''

      group.forEach((item) => {
        value += item.value + '\n'
      })
      html += `<div class="flex items-center mb-2 "><div>${group[0].systemOrderNoInfo}：</div><div class=" whitespace-pre">${value}</div></div>`
    })
    const { destroy } = createInstance(
      <QyDialog
        width={'700px'}
        modelValue={true}
        title={'确认备注'}
        onCancel={() => destroy()}
        onConfirm={async () => {
          destroy()
          if (array.length) {
            ElMessageBox.confirm(
              `${array.map((i) => `<div>${i.refOid}:[ ${i.receiverAddress} ]`).join(' ')}</div>`,
              '集运仓订单',

              {
                confirmButtonText: '确认',
                cancelButtonText: '取消',
                type: 'warning',
                dangerouslyUseHTMLString: true
              }
            ).then(() => {
              submit(orders)
            })
          } else {
            submit(orders)
          }
        }}
      >
        <div v-html={html}></div>
      </QyDialog>
    )
  } else {
    if (array.length) {
      ElMessageBox.confirm(
        `${array.map((i) => `<div>${i.refOid}:[ ${i.receiverAddress} ]`).join(' ')}</div>`,
        '集运仓订单',
        {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        submit(orders)
      })
    } else {
      submit(orders)
    }
  }
}
const submit = async (orders) => {
  const allOrderUniq =
    uniq(orders.map((i) => i.openBuyerId).filter((i) => i)).length ===
    orders.filter((i) => i.openBuyerId).length
  if (!allOrderUniq) {
    createExpressOrderManually(orders)
    return
  }

  orders.forEach((order) => {
    const dadanTableRef = dadanRefs.get(order.refOid)

    order.selection = dadanTableRef?.getSelectionRows() ?? []
    console.log(order.selection)
  })
  submitSelection.value = orders
  dialogOpen.value = true
}
async function delivery(trackNos) {
  if (!trackNos.length || !autoDelivery.value) return
  const [err, res] = await to(DeliveryAPI.sendBatchOrder(trackNos))
  if (err) {
    throw err
  } else {
    return res
  }
}

async function handleCreate(orders) {
  createBtnLoading.value = true
  createProgressDialog.value = true
  await createExpressOrder(orders)
  createProgressInfo.value = '创建成功'
  createBtnLoading.value = false
}
const handleBatchDelivery = async () => {
  const orders = tableRef.value.getSelectionRows()
  if (!orders.length) return ElMessage.warning('请选择订单')
  if (!currentSelectExpress.value) return ElMessage.warning('请选择快递')
  createBtnLoading.value = true
  // 批量调用发货接口
  const results = []
  for (const order of orders) {
    const [err, res] = await to(
      DeliveryAPI.sendDirectOrder({
        packages: [
          {
            companyCode: currentSelectExpress.value.code,
            outSid: order.logisticsOrderNo
          }
        ],
        posCode: order.posCode,
        refOid: order.refOid
      })
    )
    results.push({ err, res })
    if (err) {
      // 如果有错误，直接退出或可按需继续
      break
    }
  }
  const err = results.find(r => r.err)?.err ?? null
  const res = results.map(r => r.res)
  if (!err) {
    ElMessage.success('发货成功')
  }
  handleQuery()
  createBtnLoading.value = false
}
watch(() => queryForm.value.sellingWareCode, () => {
  if (queryForm.value.sellingWareCode) {
    sellingWareList.value = queryForm.value.sellingWareCode.split(',').map((item, index) => ({
      sellingWareCode: item,
      sellingWareName: queryForm.value.sellingWareName.split(',')[index]
    }))
    console.log(sellingWareList.value, 'sellingWareList.value')
  } else {
    sellingWareList.value = []
  }
}, { immediate: true })


</script>
<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-400 border-l-[6px] pl-2 border-solid border-t-0 border-b-0 border-r-0 text-base;
}
</style>

<template>
  <div>
    <div v-compute>
      <qy-query-form
        label-position="top"
        size="small"
        v-model="queryForm"
        :model
        :options="{ syncQuery: true, compact: true, id: 'dadanOrderListQuery' }"
        :query-loading="false"
        @query="handleFilter"
        item-draggable
      >
      </qy-query-form>
    </div>
    <div v-compute class="flex justify-end my-2">
      <div class="">
        <GongdanPreviewPrintButton2
          :get-data="getSelections"
          :callback="
            () => {
              tableRef.clearSelection()
              orders.forEach((i) => (i.__checked = false))
            }
          "
        />
        <PreviewPrintButton2
          v-hasPermi="['production:produce:PreviewPrintButton']"
          :get-data="getSelections"
          :callback="
            () => {
              tableRef.clearSelection()
              orders.forEach((i) => (i.__checked = false))
            }
          "
        />
        <TurnDown
          v-hasPermi="['production:produce:TurnDown']"
          :get-data="getSelections"
          :callback="
            () => {
              tableRef.clearSelection()
              buttonCallback()
            }
          "
        />
        <PreviewRemark
          :get-data="getSelections"
          :callback="
            () => {
              tableRef.clearSelection()
              orders.forEach((i) => (i.__checked = false))
            }
          "
        />
        <GongdanPreviewPrintButton
          :get-data="getSelections"
          :callback="
            () => {
              tableRef.clearSelection()
              orders.forEach((i) => (i.__checked = false))
            }
          "
        />
        <PreviewPrintButton
          v-hasPermi="['production:produce:PreviewPrintButton']"
          :get-data="getSelections"
          :callback="
            () => {
              tableRef.clearSelection()
              orders.forEach((i) => (i.__checked = false))
            }
          "
        />
        <DownloadButton
          v-hasPermi="['production:produce:DownloadButton']"
          :get-data="getSelections"
          :callback="buttonCallback"
        />
        <ZhibanButton
          v-hasPermi="['production:produce:ZhibanButton']"
          :get-data="getSelections"
          :callback="buttonCallback"
        />
        <CaigouButton
          v-hasPermi="['production:produce:CaigouButton']"
          :get-data="getSelections"
          :callback="buttonCallback"
        />
        <RecoveryButton
          v-hasPermi="['production:produce:RecoveryButton']"
          :get-data="getSelections"
          :callback="buttonCallback"
        />
        <CreateOrderButton
          v-hasPermi="['production:produce:ProduceButton']"
          :get-data="getSelections"
          :callback="buttonCallback"
          >一键开单
        </CreateOrderButton>
        <UpdateProgressButton
          v-hasPermi="['production:produce:UpdateProgressButton']"
          :get-data="getSelections"
          :callback="buttonCallback"
          >更新进度
        </UpdateProgressButton>
        <ProduceButton
          v-hasPermi="['production:produce:ProduceButton']"
          :get-data="getSelections"
          :callback="buttonCallback"
          >一键生产
        </ProduceButton>
      </div>
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="flowProduceNo"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        height="100%"
        border
        :span-method="objectSpanMethod"
        :row-style="rowStyle"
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
    <schedule
      @close="scheduleOpen = false"
      v-if="scheduleOpen"
      :open="scheduleOpen"
      :flowProduceNo="flowProduceNo"
    />
  </div>
</template>
<script setup lang="jsx" name="OrderList">
import {
  useCol,
  useCreateInstance,
  useFormItem,
  useHeight,
  useRefresh,
  useSyncQueryParams,
  useAfterSubmit
} from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { isEmpty, timeFormat } from '@qiyin/utils'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  ElAutocomplete,
  ElSelect,
  ElOption,
  ElInput,
  ElCheckTag,
  ElRadioGroup,
  ElRadio,
  ElCheckbox,
  ElIcon
} from 'element-plus'
import { ArrangeAPI, ProduceAPI, TypesettingNewAPI } from '@api/index'
import { useRequest } from 'vue-request'
import detailIndex from '../detail/index.vue'
import { MainAPI } from '@/api/__generated__'
import Pagination from '@qiyin/components/Pagination'
import { ref, reactive, getCurrentInstance, computed, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import to from 'await-to-js'
import QrcodeVue from 'qrcode.vue'
import tablePrint from './tablePrintLand.vue'
import schedule from './schedule.vue'
import { YYYYMMDD, spanMethod, getSpanArr } from '@qiyin/utils'
import QyDialog from '@qiyin/components/qyDialog/index.vue'
import ProductDetail from './productDetail.vue'
import { uniqBy } from 'lodash-es'
import DoneOrder from '@/components/DoneOrder'
import { useClipboard } from '@vueuse/core'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview'
import ZhibanButton from '@/components/Produce/zhiban'
import CaigouButton from '@/components/Produce/caigou'
import ProduceButton from '@/components/Produce/produce'
import UpdateProgressButton from '@/components/Produce/updateProgress'
import RecoveryButton from '@/components/Produce/recover'
import PreviewPrintButton from '@/components/Produce/previewPrint'
import PreviewPrintButton2 from '@/components/Produce/previewPrint2'
import CreateOrderButton from '@/components/Produce/createOrder'
import GongdanPreviewPrintButton from '@/components/Produce/gongdanPreviewPrint'
import GongdanPreviewPrintButton2 from '@/components/Produce/gongdanPreviewPrint2'
import TurnDown from '@/components/Produce/TurnDown/index.vue'
import PreviewRemark from '@/components/Produce/PreviewRemark'
import remarkContent from '@/components/Produce/PreviewRemark/remarkContent'
import DownloadButton from '@/components/Produce/download'
import { getMenuItems } from '@/components/Produce/menu'
import { getSystem } from '../../../../../qiyin/utils'
import { Clock } from '@element-plus/icons-vue'
import { defineFormModel } from '@qiyin/components/qyQueryForm'
import TablePrint from './tablePrintLand2.vue'
useAfterSubmit(handleQuery)
const router = useRouter()
const route = useRoute()
const tableref2 = ref()
const tagColor = ref(true)
const Color = ref('')
const black = '#fafafa'
const fff = '#ffffff'

const loadingOption = ref(false)
const ThirdUserNickForm = ref([])
const storeNameList = ref([])
const prodNameOptions = ref([])
const prodOptions = ref([])
const FlowStatusOptions = ref([])
const isPrint = ref()
const scheduleOpen = ref(false)
const flowProduceNo = ref('')
const isProduceNo = ref()
const orders = ref([])
const total = ref(0)
const tableRef = ref(null)
const queryForm = ref({})
const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(ProduceAPI.produceList)
const { mapping, configs, getConfig } = useConfig(2)
const { configs: c2, getConfig: g2 } = useConfig(4)
const isPrintLoading = ref(false)
const printData = reactive({
  data: {
    productMain: {
      productRealNum: '',
      markName: '',
      flowProductRemark: '',
      flowProductCate: ''
    }
  },
  url: '',
  mainData: {
    data: [
      {
        flowProductName: ''
      }
    ]
  }
})

const mainData = ref()
const createInstance = useCreateInstance()
const newType = ref()
const refresh = useRefresh()

const catesList = ref([])
const model = defineFormModel(
  [
    {
      type: 'string',
      label: '生产大单号:',
      key: 'flowProduceNo'
    },
    {
      type: 'string',
      label: '三方订单号:',
      key: 'systemOrderNo'
    },
    {
      type: 'string',
      label: '淘宝旺旺号:',
      key: 'flowTbName'
    },
    {
      label: '跟单人:',
      key: 'thirdUserNick',
      type: 'select',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.thirdUserNick}
            onUpdate:modelValue={(value) => {
              modelForm.thirdUserNick = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
            onClick={() => remoteUserMethod()}
          >
            {ThirdUserNickForm.value.map((i) => {
              return (
                <ElOption
                  label={i.label}
                  value={+i.value}
                  key={i.value}
                ></ElOption>
              )
            })}
          </ElSelect>
        )
      }
    },
    {
      label: '店铺名:',
      key: 'flowStoreName',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.flowStoreName}
            onUpdate:modelValue={(value) => {
              modelForm.flowStoreName = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
            onClick={remoteStoreMethod}
          >
            {storeNameList.value.map((i) => {
              return (
                <ElOption
                  label={i.label}
                  value={i.value}
                  key={i.value}
                ></ElOption>
              )
            })}
          </ElSelect>
        )
      }
    },
    {
      label: '订单货品名:',
      key: 'flowProductName',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.flowProductName}
            onUpdate:modelValue={(value) => {
              modelForm.flowProductName = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
            onClick={remoteTProdMethod}
          >
            {prodNameOptions.value.map((i) => {
              return (
                <ElOption
                  label={i.label}
                  value={i.value}
                  key={i.value}
                ></ElOption>
              )
            })}
          </ElSelect>
        )
      }
    },
    {
      label: '大版号:',
      key: 'typesettingNo'
    },
    {
      label: '生产进度:',
      key: 'flowLastestProgressInfo'
    },
    {
      type: 'select',
      label: '时间排序',
      value: 1,
      key: 'timeSort',
      options: [
        {
          label: '正序',
          value: 1
        },
        {
          label: '倒序',
          value: 0
        }
      ]
    },
    {
      label: '生产状态:',
      key: 'statusCode',
      type: 'select',
      props: {
        multiple: true,
        collapseTags: true,
        clearable: true,
        filterable: true
      },
      options: computed(() => {
        return FlowStatusOptions.value
      })
    },
    {
      label: '打样/大货:',
      key: 'mark',
      type: 'select',
      props: {
        clearable: true
      },
      options: computed(() => {
        return c2.value.map((i) => ({
          label: i.globalValue,
          value: i.globalKey
        }))
      })
    },
    {
      label: '包含礼盒:',
      key: 'isLH',
      type: 'select',
      props: {
        clearable: true
      },
      options: [
        {
          label: '是',
          value: 1
        },
        {
          label: '否',
          value: 0
        }
      ]
    },
     {
      label: '包含平张:',
      key: 'isPZ',
      type: 'select',
      props: {
        clearable: true
      },
      options: [
        {
          label: '是',
          value: 1
        },
        {
          label: '否',
          value: 0
        }
      ]
    },
    {
      type: 'date',
      label: '创建时间:',
      key: 'normalArrangeType',
      props: {
        clearable: true,
        type: 'datetimerange'
      }
    },
    {
      type: 'date',
      label: '计划时间:',
      key: 'orderPlanCompleteTime',
      props: {
        clearable: true,
        type: 'datetimerange'
      }
    },
    {
      label: '货品分类',
      key: 'flowProductCate'
    }
  ],
  { syncQuery: true, compact: true, id: 'dadanOrderListQuery' }
)

const { text, copy, copied, isSupported } = useClipboard()
const setNullValue = (val) => (isEmpty(val) ? '-' : val)
const spanMap = reactive({})

const { cols: designCols } = useCol(
  [
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      label: '生产大单No',
      prop: 'flowProduceNo'
    },
    {
      label: '设计名',
      prop: 'designerName'
    },
    {
      label: '设计师',
      prop: 'designerName'
    },
    {
      label: '缩略图',
      prop: 'designImage',
      type: 'image'
    },
    {
      label: '路径',
      prop: 'designFsPath'
    },
    {
      label: '设计时间',
      prop: 'designedTime',
      formatter: timeFormat
    }
  ],
  {
    showOverflowTooltip: true,
    defaultValue: '-'
  }
)

const { cols } = useCol(
  [
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      fixed: 'left',
      width: 220,
      copy: true,
      render(h, { row }) {
        const overdue =
          row?.orderExtra?.flowLastestProgressTime && row?.orderPlanCompleteTime
            ? new Date(row.orderExtra.flowLastestProgressTime) >
              new Date(row.orderPlanCompleteTime)
            : false
        return (
          <>
            {overdue ? (
              <span class="text-red-400 flex items-center relative w-[70px] left-[20px] top-1 text-xs bg-red-100 rounded-full px-2 py-0.5">
                <ElIcon>
                  <Clock />
                </ElIcon>
                <span class="ml-1">已超时</span>
              </span>
            ) : null}
            <ElCheckbox
              modelValue={row.__checked}
              onChange={(val) => handleCheck(val, row)}
            >
              <span>
                <div
                  class="text-blue-600 underline cursor-pointer"
                  onClick={() => {
                    open(
                      `${getSystem('erp')}box/dSDetail?systemOrderNo=${
                        row.systemOrderNo
                      }`
                    )
                  }}
                >
                  {row.systemOrderNo}
                </div>
              </span>
            </ElCheckbox>
          </>
        )
      }
    },
    {
      type: 'setup',
      fixed: 'left'
    },
    {
      type: 'selection',
      fixed: 'left',
      reserveSelection: true
    },

    {
      label: '生产大单号',
      prop: 'flowProduceNo',
      width: 140,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'OrderDetail',
                query: { flowProduceNo: row.flowProduceNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.flowProduceNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '设计图',
      width: 120,
      type: 'image',
      showOverflowTooltip: false,
      image: {
        formatter(data) {
          return data.map((i) => i.designImage)
        },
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
      prop: 'designList'
    },
    {
      label: '大版号',
      prop: 'orderExtra.typesettingNo'
    },
    {
      label: '货品名称[详情]',
      width: 160,
      prop: 'productMain.flowProductName',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => {
              createProductDetailDialog(row)
            }}
          >
            {row?.productMain.flowProductName}
          </ElButton>
        )
      }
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
      prop: 'productMain.productRealNum'
    },
    {
      label: '货品分类',
      width: 80,
      prop: 'productMain.flowProductCate'
    },
    {
      label: '货品属性',
      width: 200,
      prop: 'productMain.productSimpleInfo'
    },
    {
      label: '货品材质',
      width: 200,
      prop: 'productMain.productSimpleMaterial',
      render(h, { row }) {
        return (
          <ElButton link type="primary">
            <span style="word-wrap:break-word;word-break:break-all;white-space:pre-wrap !important;">
              {row?.productMain.productSimpleMaterial}
            </span>
          </ElButton>
        )
      }
    },
    {
      label: '货品工艺',
      width: 200,
      prop: 'productMain.productSimpleCraft'
    },
    {
      label: '货品编码',
      width: 120,
      prop: 'productMain.flowProductCode'
    },

    {
      label: '货品设计图',
      width: 120,
      prop: 'productMain.flowProductName',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => {
              const { destroy } = createInstance(
                <QyDialog
                  model-value={true}
                  title="货品设计图"
                  width="1200px"
                  layout={false}
                  onCancel={() => {
                    destroy()
                  }}
                >
                  <ElTable border data={row.designList}>
                    <designCols />
                  </ElTable>
                </QyDialog>
              )
            }}
          >
            {row?.productMain.flowProductName}
          </ElButton>
        )
      }
    },
    {
      width: 200,
      renderHeader(h) {
        return (
          <span>
            订单备注<span class="text-red-500">[仔细核对]</span>
          </span>
        )
      },
      render(h, { row }) {
        return <span v-html={row?.productMain.flowProductRemark}></span>
      },
      prop: 'productMain.flowProductRemark'
    },
    {
      label: '美工',
      prop: 'designList.designerName',
      render(h, { row }) {
        return row.designList.map((i) => i.designerName).join(',')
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
      label: '当前状态',
      width: 100,
      prop: 'orderExtra.statusName'
    },
    {
      label: '最新进度',
      width: 200,
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => queryProcess(row.flowProduceNo)}
          >
            {row.orderExtra.flowLastestProgressInfo
              ? row.orderExtra.flowLastestProgressInfo
              : '未开始'}
          </ElButton>
        )
      }
    },
    {
      label: '最新更新时间',
      prop: 'orderExtra.flowLastestProgressTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '排件进度',
      align: 'center',
      width: 80,
      render(h, { row }) {
        return (
          <span>
            {setNullValue(row.orderExtra?.arrangedWidgetCount)}/
            {setNullValue(row.orderExtra?.totalWidgetNum)}
          </span>
        )
      }
    },
    {
      label: '部件进度',
      align: 'center',
      width: 80,
      render(h, { row }) {
        return (
          <span>
            {setNullValue(row.orderExtra?.completeWidgetCount)}/
            {setNullValue(row.orderExtra?.totalWidgetNum)}
          </span>
        )
      }
    },
    {
      label: '任务进度',
      width: 80,
      align: 'center',
      render(h, { row }) {
        return (
          <span>
            {setNullValue(row.orderExtra?.completeProcessCount)}/
            {setNullValue(row.orderExtra?.totalProcessNum)}
          </span>
        )
      }
    },
    {
      label: '生产最新备注',
      prop: 'orderExtra.flowRemark',
      width: 180
    },
    {
      label: '标志',
      width: 200,
      prop: 'orderExtra.markName'
    },
    {
      label: '来源',
      width: 80,
      prop: 'flowProduceFrom'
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
      fixed: 'right',
      label: '操作',
      type: 'menu',
      menus: getMenuItems(handleQuery)
    }
  ],
  {
    showOverflowTooltip: true,
    width: 140,
    defaultValue: '-',
    id: 'erpDadanList'
  }
)

const query = reactive({
  page: 1,
  pageSize: 20
})

useSyncQueryParams(query)

function handleCheck(value, row) {
  const order = orders.value.filter(
    (i) => i.systemOrderNo === row.systemOrderNo
  )
  for (const o of order) {
    tableRef.value.toggleRowSelection(o, value)
  }
  row.__checked = !row.__checked
}

async function preview(id, setLoading) {
  setLoading(true)
  const printRef = ref()
  const printData2 = reactive({
    data: {
      productMain: {
        productRealNum: '',
        markName: '',
        flowProductRemark: ''
      }
    },
    url: '',
    mainData: {
      data: [
        {
          flowProductName: ''
        }
      ]
    }
  })
  let err, res
  ;[err, res] = await to(
    ProduceAPI.qrCodeProduceFlow({
      baseCode: id
    })
  )
  if (!err) {
    printData2.url = res.data.url
  }

  orders.value.filter((val) => val['flowProduceNo'] === id)[0][
    'isPrintLoading'
  ] = true
  ;[err, res] = await to(
    ProduceAPI.getProduceFlowDetails({
      flowOrderNo: id
    })
  )
  const data = res.data[0]

  const mainData = await MainAPI.getProductAttr([
    data.productMain.flowProductId
  ])

  // 打印数据
  printData2.data = { ...data, types: data.orderExtra.typesettingNo ?? '' }
  // printData2.url = ''
  printData2.mainData = mainData
  mainData.value = mainData

  orders.value.filter((val) => val['flowProduceNo'] === id)[0][
    'isPrintLoading'
  ] = false

  const { destroy } = createInstance(
    <QyDialog
      title="打印（图片可单独打印或删除）"
      width="80vw"
      modelValue={true}
      confirmProps={{
        title: '打 印'
      }}
      onConfirm={() => {
        printRef.value.print()
      }}
    >
      {{
        default: () => {
          return (
            <div class="border border-solid border-gray-50">
              <tablePrint
                ref={(el) => (printRef.value = el)}
                printData={printData2}
              />
            </div>
          )
        },
        footer({ layoutsNode }) {
          return h('div', [
            h(
              ElButton,
              {
                onClick: () => {
                  copyInfoll(printData2)
                }
              },
              '复制信息'
            ),
            ...layoutsNode
          ])
        }
      }}
    </QyDialog>
  )
  await nextTick()
  printRef.value.preview()
  setLoading(false)
}

function copyInfoll(data) {
  const reformatText = (t, b) => {
    if (t == '-') return '-\t\t\t\t\t'
    const length = 16
    const tLen = t.length
    if (tLen > length) return t
    if (b) return t
    let result = t
    for (let index = 0; index < (length - tLen) / 4; index++) {
      result += ' \t'
    }
    return result
  }

  let widget =
    ['部件', '材质', '工艺'].map((v) => reformatText(v)).join('') + '\n'
  const getMate = (v) => {
    const mate = v.erpAttrsList.find(
      (v1) => v1.flowProductAttrTypeFrom == KEY_TYPE_ENUM.FROM_MK
    )
    if (!mate) return '-'
    const ma = JSON.parse(mate.flowProductSelectedAttrValue)[0]
    return ma.material_sku_name + (ma.remark ? '<' + ma.remark + '>' : '')
  }

  const getCraft = (v) => {
    const crafts = v.erpAttrsList.filter(
      (v1) => v1.flowProductAttrTypeFrom == KEY_TYPE_ENUM.FROM_CRAFT
    )
    if (!crafts) return '-'
    const crs = crafts
      .map((v1) => v1.erpCraftList)
      .flat(1)
      .filter((val) => val)
    return crs
      .map(
        (v2) =>
          v2.craftAttrName +
          (v2.craftAttrRemark ? '<' + v2.craftAttrRemark + '>' : '')
      )
      .join('\t')
  }

  data.mainData.data.forEach((v) => {
    const name = reformatText(v.flowProductName)
    const mater = reformatText(getMate(v))
    const craft = reformatText(getCraft(v), true)
    widget += `${name}${mater}${craft}\n`
  })

  copy(widget)
}

function createProductDetailDialog(row) {
  const { destroy } = createInstance(
    <ProductDetail
      open={true}
      flow-product-id={row.productMain.flowProductId}
      onClose={() => destroy()}
    />
  )
}

function edit(row) {
  router.push({
    name: 'EditProduceOrder',
    query: { flowProduceNo: row.flowProduceNo }
  })
}

function setType(row) {
  const { destroy } = createInstance(
    <QyDialog
      width="500px"
      title="设置大版号"
      align-center
      confirmProps={computed(() => ({
        loading: loading.value
      }))}
      modelValue={true}
      onConfirm={async () => {
        loading.value = true
        const [err, res] = await to(
          ProduceAPI.addTypesettingNo({
            produceFlowNo: row.flowProduceNo,
            typesettingNo: newType.value
          })
        )
        if (!err) {
          destroy()
          ElMessage.success('设置成功')
        }
        loading.value = false
      }}
      onCancel={() => destroy()}
    >
      <h2>新大版</h2>
      <ElInput type="textarea" rows={5} v-model={newType.value}></ElInput>
    </QyDialog>
  )
}

function addRemark(row) {
  const remark = ref(row.productMain.flowProductRemark)
  const newRemark = ref('生产备注：')
  const loading = ref(false)
  const { destroy } = createInstance(
    <QyDialog
      width="500px"
      title="添加备注"
      align-center
      confirmProps={computed(() => ({
        loading: loading.value
      }))}
      modelValue={true}
      onConfirm={async () => {
        loading.value = true
        const [err, res] = await to(
          ProduceAPI.updateFlowOrder({
            flowProduceNo: row.flowProduceNo,
            orderExtra: {
              flowRemark: newRemark.value
            },
            productMain: {
              flowProductRemark: `${remark.value}${
                remark.value.includes('生产备注')
                  ? newRemark.value.replaceAll('生产备注：', '')
                  : `\n${newRemark.value}`
              }`
            }
          })
        )
        if (!err) {
          destroy()
          ElMessage.success('添加成功')
        }
        loading.value = false
      }}
      onCancel={() => destroy()}
    >
      <h2>原订单备注</h2>
      <ElInput
        readonly
        type="textarea"
        rows={5}
        v-model={remark.value}
      ></ElInput>
      <h2>新增订单备注</h2>
      <ElInput type="textarea" rows={5} v-model={newRemark.value}></ElInput>
    </QyDialog>
  )
}

function cancelProduct({ flowProduceNo }) {
  ElMessageBox.prompt('确定提交?', '驳回大单' + flowProduceNo, {
    confirmButtonText: '确认',
    inputPlaceholder: '请输入备注',
    type: 'warning',
    cancelButtonText: '取消'
  })
    .then(async ({ value }) => {
      const [err, res] = await to(
        ProduceAPI.revertProduce({
          produceFlowNo: flowProduceNo,
          flowRemark: value
        })
      )
      if (err) return
      if (!err) {
        ElMessage.success('提交成功')
        handleQuery()
      }
    })
    .catch(async (val) => {})
}

function buttonCallback() {
  handleQuery()
}

function objectSpanMethod({ column, rowIndex }) {
  if (spanMap[column.property]) {
    const rowspan = spanMap[column.property].spanArr[rowIndex]
    const colspan = rowspan > 0 ? 1 : 0
    return {
      rowspan,
      colspan
    }
  }
}

function rowStyle({ row, rowIndex }) {
  const bgArr = spanMap['systemOrderNo'] && spanMap['systemOrderNo'].background
  if (bgArr && bgArr.length > rowIndex && bgArr[rowIndex]) {
    return { background: bgArr[rowIndex] }
  }

  // 3) 回退到斑马纹（保证在未计算 spanMap 的情况下仍有交替色）
  return rowIndex % 2 === 0
    ? { background: '#ffffff' }
    : { background: '#fafafa' }
}

async function handleQuery(pagination) {
  tagColor.value = true
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...{
      ...queryForm.value,
      flowProductCate: queryForm.value.flowProductCate,
      flowLastestProgressInfo: queryForm.value.flowLastestProgressInfo,
      createStartTime: queryForm.value?.normalArrangeType
        ? queryForm.value?.normalArrangeType[0]
        : null,
      createEndTime: queryForm.value?.normalArrangeType
        ? queryForm.value?.normalArrangeType[1]
        : null,
      completeTimeStart: queryForm.value?.orderPlanCompleteTime
        ? queryForm.value?.orderPlanCompleteTime[0]
        : null,
      completeTimeEnd: queryForm.value?.orderPlanCompleteTime
        ? queryForm.value?.orderPlanCompleteTime[1]
        : null
    }
  })

  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records
    getSpanArr(
      orders.value,
      [
        'systemOrderNo',
        'designImage_designList,systemOrderNo',
        'designList.designerName,systemOrderNo',
        'createTime,systemOrderNo',
        'orderPlanCompleteTime,systemOrderNo',
        'productMain.productSimpleInfo,systemOrderNo',
        'productMain.productSimpleMaterial,systemOrderNo',
        'productMain.productSimpleCraft,systemOrderNo',
        'productMain.flowProductCode,systemOrderNo',
        'productMain.flowProductName,systemOrderNo',
        'productMain.flowProductRemark,systemOrderNo',
        'productMain.flowProductCate,systemOrderNo',
        'orderExtra.markName,systemOrderNo',
        'flowCreateUserName,systemOrderNo',
        'flowProduceFrom,systemOrderNo',
        'flowStoreName,systemOrderNo',
        'flowTbName,systemOrderNo',
        'thirdUserName,systemOrderNo',
        'flowRecvName,systemOrderNo',
        'flowRecvPhone,systemOrderNo',
        'flowRecvAddress,systemOrderNo',
        'flowRecvArea,systemOrderNo'
      ],
      spanMap
    )

    getBg()

    total.value = res.data.total
  }

  setExpand(true)
}

function getBg() {
  spanMap['systemOrderNo'].background = []
  let allback = spanMap['systemOrderNo'].spanArr

  for (const item in allback) {
    if (allback[item] > 0) {
      if (tagColor.value) {
        spanMap['systemOrderNo'].background.push(fff)
        Color.value = fff
      } else {
        spanMap['systemOrderNo'].background.push(black)
        Color.value = black
      }
      tagColor.value = !tagColor.value
    } else {
      spanMap['systemOrderNo'].background.push(Color.value)
    }
  }
}

async function print(id, designCode) {
  orders.value.filter((val) => val['flowProduceNo'] === id)[0][
    'isPrintLoading'
  ] = true
  const [err, res] = await to(
    ProduceAPI.getProduceFlowDetails({
      flowOrderNo: isPrint.value
    })
  )

  const data = res.data[0]
  const ress = await ProduceAPI.qrCodeProduceFlow({
    baseCode: data.flowProduceNo
  })

  const mainData = await MainAPI.getProductAttr([isProduceNo.value])

  // 打印数据
  printData.data = { ...data, types: data.orderExtra.typesettingNo }
  printData.url = ress.data.url
  printData.mainData = mainData

  tableref2.value.print()

  orders.value.filter((val) => val['flowProduceNo'] === id)[0][
    'isPrintLoading'
  ] = false
}

function queryProcess(no) {
  scheduleOpen.value = true
  flowProduceNo.value = no
}

async function updateProgress() {
  const selections = tableRef.value?.getSelectionRows()
  if (!selections.length) return ElMessage.warning('请选择数据')
  const { cols: completeCols } = useCol([
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      width: 240,
      copy: true
    },
    {
      label: '设计图',
      width: 80,
      type: 'image',
      image: {
        formatter(data) {
          return data.map((i) => i.designImage)
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      },
      prop: 'designList'
    },
    {
      label: '货品名称[详情]',
      prop: 'productMain.flowProductName',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => handleProductDetail(row)}
          >
            {row.productMain.flowProductName}
          </ElButton>
        )
      }
    },
    {
      label: '工艺',
      prop: 'productMain.productSimpleCraft',
      width: 600,
      render(h, { row }) {
        return (
          <ElRadioGroup v-model={row.__selectCraft}>
            {row.productMain?.productSimpleCraft?.split(',').map((craft) => {
              return (
                <ElRadio border class="mr-1 mb-1" label={craft}>
                  {craft}
                </ElRadio>
              )
            })}
          </ElRadioGroup>
        )
      }
    }
  ])
  const { destroy: d } = createInstance(
    <QyDialog
      modelValue={true}
      onConfirm={() => handleConfirm(selections, d)}
      onCancel={() => d()}
      title="更新进度"
      width="1250px"
    >
      <ElTable data={selections} border>
        <completeCols />
      </ElTable>
    </QyDialog>
  )

  async function handleConfirm(data, destroy) {
    const [err, res] = await to(
      ProduceAPI.updateFlowToErp(
        data.map((i) => {
          return {
            produceFlowNo: i.flowProduceNo
          }
        })
      )
    )
    if (!err) {
      ElMessage.success('更新进度成功')
      destroy()
      refresh()
    }
  }
}

async function batchCreateProduceOrder() {
  const data = tableRef.value?.getSelectionRows()
  if (!data.length) return ElMessage.warning('请选择数据')
  const { cols: completeCols } = useCol([
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      copy: true
    },
    {
      label: '设计图',
      width: 80,
      type: 'image',
      image: {
        formatter(data) {
          return data.map((i) => i.designImage)
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      },
      prop: 'designList'
    },
    {
      label: '货品名称[详情]',
      prop: 'productMain.flowProductName',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => handleProductDetail(row)}
          >
            {row.productMain.flowProductName}
          </ElButton>
        )
      }
    },
    {
      label: '大版号',
      prop: 'orderExtra.typesettingNo',
      width: 260
    }
  ])
  const { destroy: d } = createInstance(
    <QyDialog
      modelValue={true}
      onConfirm={() => handleConfirm(data, d)}
      onCancel={() => d()}
      title="批量生产"
      confirmProps={{
        title: '确认完成'
      }}
      width="1250px"
    >
      <ElTable data={data} border>
        <completeCols />
      </ElTable>
    </QyDialog>
  )

  async function handleConfirm(data, destroy) {
    let err, res
    ;[err, res] = await to(
      ProduceAPI.completeProduce(data.map((order) => order.flowProduceNo))
    )
    if (!err) {
      ElMessage.success('批量生产完成')
      refresh()
      destroy()
    }
  }
}

async function batchCreateOrder() {
  const data = tableRef.value?.getSelectionRows()
  if (!data.length) return ElMessage.warning('请选择数据')
  const { destroy: d } = createInstance(
    <DoneOrder
      data={data}
      onClose={() => d()}
      onDone={() => {
        d()
      }}
    />
  )
}

async function purchase() {
  const data = tableRef.value?.getSelectionRows()
  if (!data.length) return ElMessage.warning('请选择数据')
  const { cols: completeCols } = useCol([
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      copy: true
    },
    {
      label: '设计图',
      width: 80,
      type: 'image',
      image: {
        formatter(data) {
          return data.map((i) => i.designImage)
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      },
      prop: 'designList'
    },
    {
      label: '货品名称[详情]',
      prop: 'productMain.flowProductName',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => handleProductDetail(row)}
          >
            {row.productMain.flowProductName}
          </ElButton>
        )
      }
    },
    {
      label: '大版号',
      prop: 'orderExtra.typesettingNo',
      width: 260
    }
  ])
  const { destroy: d } = createInstance(
    <QyDialog
      modelValue={true}
      onConfirm={() => handleConfirm(data, d)}
      onCancel={() => d()}
      title="批量采购"
      confirmProps={{
        title: '确认完成'
      }}
      width="1250px"
    >
      <ElTable data={data} border>
        <completeCols />
      </ElTable>
    </QyDialog>
  )

  async function handleConfirm(data, destroy) {
    let err, res
    ;[err, res] = await to(
      ProduceAPI.completePurchase(data.map((order) => order.flowProduceNo))
    )
    if (!err) {
      ElMessage.success('批量采购完成')
      refresh()
      destroy()
    }
  }
}

function setExpand(status) {
  for (const order of orders.value) {
    tableRef.value?.toggleRowExpansion(order, status)
  }
}

function getSelections() {
  return tableRef.value.getSelectionRows()
}

function handleFilter() {
  query.page = 1
  handleQuery()
}

function columnStyle(col) {
  var bg = '#ffffff'
  if ([2, 6, 8, 9, 10, 12].indexOf(col.columnIndex) !== -1) bg = '#f1f6ff'
  return {
    backgroundColor: bg
  }
}

async function getThirdUser(params) {
  const ThirdUser = await ProduceAPI.getThirdUserNick()
  ThirdUserNickForm.value = ThirdUser?.data?.map((val) => {
    return {
      label: val?.thirdUserName,
      value: val?.thirdUserNick
    }
  })
  
}
// 远程搜索跟单人
const remoteUserMethod = async () => {
}

// 远程搜索店铺名
async function remoteStoreMethod() {
  loadingOption.value = true
  const StoreName = await ProduceAPI.getStoreName()
  // 店铺名
  storeNameList.value = StoreName.data.map((val) => ({
    value: val,
    label: val
  }))
}

async function getTProdName(params) {
  const tProdName = await ProduceAPI.getFlowProductCode()
  prodNameOptions.value = tProdName.data.map((val) => ({
    value: val.flowProductCode,
    label: val.flowProductCodeName
  }))
  
}
// 远程搜索订单货品名
async function remoteTProdMethod() {
  loadingOption.value = true
  // 订单货品名
}

// 远程搜索生产货品名
async function remoteProdMethod(query) {
  loadingOption.value = true
  // 生产货品名
  const ProdName = await ProduceAPI.getProduceProdName()
  prodOptions.value = ProdName.data.map((val) => ({
    value: val,
    label: val
  }))
}
// 远程搜索生产状态
async function remoteStatusMethod() {
  loadingOption.value = true
  // 生产状态
  const FlowStatus = await ProduceAPI.getFlowStatus()
  FlowStatusOptions.value = FlowStatus.data.map((val) => ({
    value: val.value,
    label: val.name
  }))
  loadingOption.value = false
}

async function init() {
  await getThirdUser()
  await getTProdName()
  remoteStatusMethod()
  if (route.query?.code) {
    if (route.query?.code === 'begin') {
      queryForm.value.statusCode = [
        'BEGIN_FIRST',
        'FIRST_ING',
        'BEGIN_OTHER',
        'END_FIRST',
        'PART_DONE'
      ]
    } else {
      queryForm.value.statusCode = [route.query.code]
    }
  }
}
onMounted(() => {
  handleQuery()
})

init()
getConfig()
g2()
</script>

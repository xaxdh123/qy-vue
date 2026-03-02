<template v-if="props.open">
  <qy-dialog
    v-bind="attrs"
    :model-value="props.open"
    show-fullscreen
    width="85vw"
    top="20px"
    title="大单列表"
    destroy-on-close
    draggable
    :append-to-body="false"
    :layout="props.layout ? props.layout : 'confirm,cancel'"
    @confirm="add"
    @cancel="handleClosed"
  >
    <div>
      <div>
        <el-form label-position="top" size="small">
          <div class="flex flex-wrap">
            <form-items class="mr-2" @keydown.enter="handleFilter()" />
            <SaveComponent class="mt-6" />
          </div>
        </el-form>
      </div>
      <div class="flex justify-between">
        <div>
          <slot name="btn" :table-ref="tableRef" :query="handleQuery" />
        </div>
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="flowProduceNo"
          class="mt-2 [&_.el-table\_\_expanded-cell]:bg-gray-100"
          :data="orders"
          max-height="60vh"
          border
          :span-method="
            (row) => {
              return spanMethod(row, ['systemOrderNo'], orders)
            }
          "
        >
          <template #empty>
            <div class="min-h-[55vh] flex items-center justify-center">
              <el-empty description="暂无数据" />
            </div>
          </template>
          <cols />
        </el-table>
      </div>

      <Pagination
        v-show="total > 0"
        v-model:page="query.page"
        v-model:limit="query.pageSize"
        :total="total"
        @pagination="handleQuery"
      />
    </div>
    <template v-if="slots.footer" #footer="{ layouts }">
      <slot
        name="footer"
        :layouts="layouts"
        :table-ref="tableRef"
        :query="handleQuery"
      ></slot>
    </template>
  </qy-dialog>
</template>
<script setup lang="jsx">
import {
  useCol,
  useCreateInstance,
  useFormItem,
  usePaginationSelect
} from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { isEmpty, timeFormat, getSystem, spanMethod } from '@qiyin/utils'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox
} from 'element-plus'
import { ProduceAPI, TypesettingNewAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { ref, reactive, computed, useAttrs, useSlots } from 'vue'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog'
import saveAs from 'file-saver'
import materials from './materials'

import ProductDetail from '@/views/produce/list/productDetail.vue'
import schedule from '@/views/produce/list/schedule.vue'
import { getMenuItems } from '@/components/Produce/menu'

const props = defineProps({
  type: {
    type: String,
    default: ''
  },
  open: false,
  data: () => [],
  defaultCodes: () => []
})

const emit = defineEmits(['close', 'add', 'navigate'])

const attrs = useAttrs()
const slots = useSlots()

const loadingOption = ref(false)
const ThirdUserNickForm = ref([])
const storeNameList = ref([])
const prodNameOptions = ref([])
const FlowStatusOptions = ref([])
const orders = ref([])
const total = ref(0)
const tableRef = ref(null)
const applyFilter = ref(true)
const loading = ref(false)

const menuItems = getMenuItems(handleQuery)
const createInstance = useCreateInstance()

const { mapping, configs, getConfig } = useConfig(11)
const { selection, setDefaultSelect, handleSelect, pushRow } =
  usePaginationSelect({
    tableRef,
    defaultCodes: props.defaultCodes
  })
const { formItems, modelForm, reset, SaveComponent } = useFormItem(
  computed(() => {
    return [
      {
        label: '打样/大货:',
        key: 'mark',
        type: 'select',
        props: {
          clearable: true
        },
        options: [
          {
            label: '打样',
            value: 'MARK-MAIN-DY'
          },
          {
            label: '大货',
            value: 'MARK-MAIN-DH'
          }
        ]
      },
      {
        label: '大版号:',
        key: 'typesettingNo'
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
        label: '跟单人:',
        key: 'thirdUserNick',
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
          return FlowStatusOptions.value.map((i) => {
            return {
              label: i.label,
              value: i.value
            }
          })
        })
      },
      {
        type: 'string',
        label: '三方订单号:',
        key: 'systemOrderNo'
      },
      {
        type: 'string',
        label: '生产大单号:',
        key: 'flowProduceNo'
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
        type: 'string',
        label: '淘宝旺旺号:',
        key: 'flowTbName'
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
        type: 'date',
        label: '创建时间:',
        key: 'createStartTime',
        props: {
          clearable: true,
          type: 'datetimerange'
        }
      },
      {
        asKey: 'query',
        size: 'default',
        render(h) {
          return (
            <div class="mt-6">
              <ElButton
                type="primary"
                loading={loading.value}
                onClick={() => handleFilter()}
              >
                查询
              </ElButton>
              <ElButton onClick={() => resetQuery()}>重置</ElButton>
            </div>
          )
        }
      }
    ]
  }),
  {
    id: 'selectOrder'
  }
)

function createProductDetailDialog(row) {
  const { destroy } = createInstance(
    <ProductDetail
      open={true}
      flow-product-id={row.productMain.flowProductId}
      onClose={() => destroy()}
    />
  )
}

function handleProductDetail(row) {
  productId.value = row.flowProductId
  dialog.product = true
}

const setNullValue = (val) => (isEmpty(val) ? '-' : val)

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
      type: 'setup'
    },
    {
      type: 'selection',
      reserveSelection: true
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
      label: '编码',
      width: 120,
      prop: 'productMain.flowProductCode'
    },
    {
      label: '订单数量',
      width: 80,
      align: 'center',
      prop: 'productMain.productRealNum'
    },
    {
      label: '属性',
      width: 200,
      prop: 'productMain.productSimpleInfo'
    },
    {
      label: '材质',
      width: 200,
      prop: 'productMain.productSimpleMaterial',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={async () => {
              const { destroy } = createInstance(
                <qyDialog
                  title="原材料列表"
                  width="85vw"
                  model-value={true}
                  layout={false}
                >
                  <materials flowProduceNo={row.flowProduceNo} />
                </qyDialog>
              )
            }}
          >
            {row?.productMain.productSimpleMaterial}
          </ElButton>
        )
      }
    },
    {
      label: '工艺',
      width: 200,
      prop: 'productMain.productSimpleCraft'
    },

    {
      renderHeader(h) {
        return (
          <span>
            订单备注<span class="text-red-500">[仔细核对]</span>
          </span>
        )
      },
      render(h, { row }) {
        return (
          <span
            v-html={row?.productMain.flowProductRemark?.replaceAll('\n', '<br>')}
          ></span>
        )
      }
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
              onClick={() => {
                emit('navigate')
              }}
            >
              {row.flowProduceNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      fixed: 'left',
      width: 220,
      copy: true,
      render(h, { row }) {
        return (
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
      label: '大版号',
      prop: 'orderExtra.typesettingNo',
      width: 260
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
    // {
    //   label: '操作',
    //   type: 'menu-horizontal',
    //   fixed: 'right',
    //   width: 80,
    //   menus: [
    //     {
    //       label: '查找PDF',
    //       function: async ({ row }, { setLoading }) => {
    //         setLoading(true)
    //         const [err, res] = await to(
    //           TypesettingNewAPI.getTFileByOrder({
    //             orderNo: row.systemOrderNo
    //           })
    //         )
    //         if (!err) {
    //           findPDF(res.data)
    //         }

    //         setLoading(false)
    //       }
    //     }
    //   ]
    // }
    {
      fixed: 'right',
      label: '操作',
      type: 'menu',
      menus: menuItems
    }
  ],
  {
    showOverflowTooltip: true,
    width: 140,
    defaultValue: '-',
    id: 'SelectOrderTable'
  }
)

const { cols: fileCols } = useCol(
  [
    {
      label: '文件名',
      prop: 'fileName'
    },
    {
      label: '创建时间',
      prop: 'fileCreateTime',
      width: 170,
      formatter: timeFormat
    },
    {
      label: '操作',
      type: 'menu-horizontal',
      width: 80,
      menus: [
        {
          label: '下载',
          function: async ({ row }, { setLoading }) => {
            setLoading(true)
            saveAs.saveAs(
              `${import.meta.env.VITE_APP_BASE_API}produce/downloadPDF/${encodeURIComponent(row.fileName)}?filePath=${encodeURIComponent(row.filePath)}`,
              row.fileName
            )
            setLoading(false)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)

function handleCheck(value, row) {
  const order = orders.value.filter(
    (i) => i.systemOrderNo === row.systemOrderNo
  )
  for (const o of order) {
    tableRef.value.toggleRowSelection(o, value)
  }
  row.__checked = !row.__checked
}

function findPDF(files) {
  const { destroy } = createInstance(
    <qyDialog open onCancel={() => destroy()} title="文件列表">
      <ElTable data={files} border>
        <fileCols />
      </ElTable>
    </qyDialog>
  )
}

const query = reactive({
  page: 1,
  pageSize: 20,
  type: props.type,
  flowProduceNo: ''
})

async function handleQuery(pagination) {
  query.page = pagination?.page || query.page
  loading.value = true
  const [err, res] = await to(
    (props.type ? ProduceAPI.getTypesetBoardData2 : ProduceAPI.produceList)({
      ...query,
      ...(applyFilter.value
        ? {
            ...modelForm,
            createStartTime: modelForm.createStartTime?.[0] ?? null,
            createEndTime: modelForm.createStartTime?.[1] ?? null
          }
        : {})
    })
  )
  if (err) {
    loading.value = false
    return
  }
  if (res?.data) {
    // orders.value = res.data.records
    orders.value = res.data.records.map((i) => {
      return { ...i, __checked: false }
    })
    total.value = res.data.total
  }
  loading.value = false
}

function queryProcess(no) {
  const { destroy } = createInstance(
    <schedule flowProduceNo={no} open onClose={() => destroy()} />
  )
}

// 远程搜索跟单人
const remoteUserMethod = async () => {
  const ThirdUser = await ProduceAPI.getThirdUserNick()
  ThirdUserNickForm.value = ThirdUser.data.map((val) => {
    return {
      label: val.thirdUserName,
      value: val.thirdUserNick
    }
  })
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

// 远程搜索订单货品名
async function remoteTProdMethod() {
  loadingOption.value = true
  // 订单货品名
  const tProdName = await ProduceAPI.getProdName()
  prodNameOptions.value = tProdName.data.map((val) => ({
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
remoteStatusMethod()

init()
async function init() {
  await setDefaultSelect()
  await handleQuery()
  await getConfig()
}

function add() {
  const selectedRows = tableRef.value?.getSelectionRows()
  if (!selectedRows || selectedRows.length === 0) {
    ElMessage.warning('请至少选择一条数据')
    return
  }
  emit('add', selectedRows)
  handleClosed() // 关闭对话框
}

function setExpand(status) {
  for (const order of orders.value) {
    tableRef.value?.toggleRowExpansion(order, status)
  }
}

function handleClosed() {
  selection.value = []
  emit('close')
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
  applyFilter.value = false
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
}
</script>

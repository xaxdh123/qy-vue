<template>
  <div>
    <div v-compute>
      <el-form class="flex" label-position="top" size="small">
        <form-items />
        <el-button class="ml-2 mt-7" size="small" @click="handleQuery" type="primary">查询</el-button>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="mr-2">
        <PrintPluigin />
      </div>

      <el-button @click="print">打印</el-button>
      <el-button @click="delivery" :loading="deliveryLoading">发货</el-button>
      <el-button type="primary" @click="customizeDelivery">自定义发货</el-button>
      <router-link class="ml-2" :to="{ name: 'CreateExpressOrder' }">
        <el-button type="primary">创建物流单</el-button>
      </router-link>
    </div>
    <wrapper>
      <qy-table ref="tableRef" v-compute.target v-loading="loading" :data="list" border height="100%"
        tooltip-effect="dark" row-key="produceFlowId">
        <cols />
      </qy-table>
    </wrapper>
    <Pagination v-show="total > 0" v-model:page="query.page" v-model:limit="query.pageSize" v-compute :total="total"
      @pagination="handleQuery" />
  </div>
</template>
<script setup lang="jsx" name="FormExpress">
import { useHeight, useCol, useCreateInstance, useFormItem } from '@qiyin/hooks'
import to from 'await-to-js'
import Pagination from '@qiyin/components/Pagination'
import { timeFormat } from '@qiyin/utils'
import { ElMessage, ElOption, ElSelect, ElTag } from 'element-plus'
import { DeliveryAPI } from '@/api/__generated__'
import CreateExpressOrder from './createExpressOrder'
import Print from './createExpressOrder/print'
import CustomizeDelivery from './customizeDelivery'
import PrintPluigin from '@/components/PrintPluigin'
import usePrintPluginStore from '@/store/modules/printPlugin'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import qyDialog from '@qiyin/components/qyDialog'
import PermissionAPI from '@qiyin/api/__generated__/PermissionApi'
const tableRef = ref()
const loading = ref(false)
const list = ref([])
const userList = ref([])
const total = ref(0)

const query = reactive({
  page: 1,
  pageSize: 20
})
const statusMap = [
  { text: '待发货', type: 'info', value: 0 },
  { text: '已发货', type: 'warning', value: 1 },
  { text: '运输中', type: 'primary', value: 2 },
  { text: '已签收', type: 'success', value: 3 },
  { text: '异常', type: 'danger', value: 4 },
  { text: '已退回', type: 'danger', value: 5 }
]

const deliveryLoading = ref(false)

const printPluginStore = usePrintPluginStore()
printPluginStore.connect()
const { wrapper, vCompute } = useHeight()
const createInstance = useCreateInstance()
const { formItems, modelForm } = useFormItem(
  [
    {
      label: '运单号',
      key: 'trackingNo'
    },
    {
      label: '订单号',
      key: 'refOid'
    },
    {
      label: '快递公司',
      key: 'expressName'
    },
    {
      label: '旺旺号',
      key: 'nickName'
    },
    {
      label: '运单状态',
      key: 'trackingStatus',
      type: 'select',
      props: {
        clearable: true,
        placeholder: '请选择运单状态',
        onChange: handleQuery
      },
      options: statusMap.map((i) => ({
        label: i.text,
        value: i.value
      }))
    },
    {
      label: '创建人',
      key: 'createIdList',
      value: [],
      type: 'select',
      options: computed(() =>
        userList.value.map((i) => ({
          label: i.nickName,
          value: i.userId
        }))
      ),
      props: {
        filterable: true,
        multiple: true,
        clearable: true,
        collapseTags: true,
        collapseTagsTooltip: true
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
  { syncQuery: true, compact: true }
)

// 使用 useCol 生成表格列配置
const { cols } = useCol(
  [
    {
      label: '序号',
      type: 'setup',
      width: 60
    },
    {
      type: 'selection'
    },
    {
      label: '快递公司',
      prop: 'expressName',
      width: 120
    },
    {
      label: '快递编码',
      prop: 'expressCode',
      width: 100
    },
    {
      label: '运单号',
      prop: 'trackingNo',
      width: 150,
      copy: true
    },
    {
      label: '外发单号',
      prop: 'outerCode',
      width: 150,
      copy: true
    },
    {
      label: '父运单号',
      prop: 'parentTrackingNo',
      width: 150,
      copy: true
    },
    {
      label: '订单号',
      prop: 'refOid',
      width: 150,
      copy: true
    },
    {
      label: '创建人',
      prop: 'createUseName',
      width: 120
    },
    {
      label: '更新人',
      prop: 'updateUseName',
      width: 120
    },
    {
      label: '收件人',
      prop: 'receiverName',
      width: 100
    },
    {
      label: '手机号',
      prop: 'mobile',
      width: 120,
      copy: true
    },
    {
      label: '电话',
      prop: 'phone',
      width: 120,
      copy: true
    },
    {
      label: '收货地址',
      prop: 'detail',
      width: 200,
      showOverflowTooltip: true,
      render: (h, { row }) => {
        const address = `${row.province || ''}${row.city || ''}${row.district || ''
          }${row.town || ''}${row.detail || ''}`
        return h('span', { title: address }, address)
      }
    },
    {
      label: '运单状态',
      prop: 'trackingStatus',
      width: 100,
      render: (h, { row }) => {
        const status = statusMap[row.trackingStatus] || {
          text: '未知',
          type: 'info'
        }
        return <ElTag type={status.type}>{status.text}</ElTag>
      }
    },
    {
      label: '运单类型',
      prop: 'trackingType',
      width: 100,
      render: (h, { row }) => {
        const typeMap = {
          0: '普通',
          1: '加急',
          2: '特快'
        }
        return h('span', typeMap[row.trackingType] || '未知')
      }
    },
    {
      label: '重量(g)',
      prop: 'weight',
      width: 100,
      render: (h, { row }) => {
        return h('span', `${row.weight || 0}g`)
      }
    },
    {
      label: '体积(ml)',
      prop: 'volume',
      width: 100,
      render: (h, { row }) => {
        return h('span', `${row.volume || 0}ml`)
      }
    },
    {
      label: '回收原因',
      prop: 'recycleReason',
      width: 120
    },
    {
      label: '备注',
      prop: 'remark',
      width: 150,
      showOverflowTooltip: true
    },
    {
      label: '运单图片',
      prop: 'trackingImg',
      width: 120,
      type: 'image'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      width: 160,
      formatter: timeFormat
    },
    {
      label: '更新时间',
      prop: 'updateTime',
      width: 160,
      formatter: timeFormat
    },
    {
      label: '操作',
      type: 'menu',
      fixed: 'right',
      width: 60,
      menus: [
        {
          label: '回收快递单号',

          async function({ row, $index }) {
            const [err, res] = await to(
              DeliveryAPI.cancelElectronicBill({ waybillCode: row.trackingNo })
            )
            if (!err) {
              ElMessage.success('回收成功')
              handleQuery()
            }
          }
        },
        {
          label: '设置备注',
          async function({ row, $index }) {
            const remark = ref(row.remark || '')
            const btnLoading = ref(false)
            createInstance((destroy) => {
              return (
                <qyDialog title="设置备注" modelValue={true} width="600px" confirm-props={computed(() => ({
                  loading: btnLoading.value
                }))} onConfirm={async () => {
                  btnLoading.value = true
                  const [err, res] = await to(
                    DeliveryAPI.updateRemark({ ...row, remark: remark.value })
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
    id: 'formExpressTable'
  }
)

async function init() {
  handleQuery(1)
  const res = await PermissionAPI.listUsingGET4()
  if (res.code == 200) {
    userList.value = res.rows
  }
}

init()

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
  const [err, res] = await to(DeliveryAPI.page(body))

  if (res) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
  }
  loading.value = false
}

function print() {
  const selection = tableRef.value.getSelectionRows()
  if (!selection.length) return ElMessage.error('请至少选择一个订单')

  createInstance((destroy) => {
    return (
      <qyDialog layout={false} width="450px">
        {{
          header() {
            return (
              <h3 class="text-lg mt-0 font-semibold text-gray-800 mb-2 flex items-center">
                <svg
                  class="w-5 h-5 mr-2 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                  ></path>
                </svg>
                快递打印管理
              </h3>
            )
          },
          default() {
            return (
              <Print
                selection={selection}
                onSuccess={() => {
                  ElMessage.success('打印成功')
                  destroy()
                }}
              />
            )
          }
        }}
      </qyDialog>
    )
  })
}

async function delivery() {
  const selection = tableRef.value.getSelectionRows()
  if (!selection.length) return ElMessage.error('请至少选择一个订单')
  deliveryLoading.value = true
  const [err, res] = await to(
    DeliveryAPI.sendBatchOrder(selection.map((order) => order.trackingNo))
  )
  if (!err) {
    ElMessage.success('发货成功')
    handleQuery()
  }
  deliveryLoading.value = false
}

function customizeDelivery() {
  createInstance((destroy) => {
    return (
      <qyDialog
        title="自定义发货"
        width="90dvw"
        layout={false}
        modelValue={true}
      >
        <CustomizeDelivery
          onSuccess={() => {
            destroy()
            handleQuery()
          }}
          onCancel={() => {
            destroy()
          }}
        />
      </qyDialog>
    )
  })

  // const CustomizeDeliveryRef = ref()
  // const submitloading = ref(false)
  // createInstance((destroy) => {
  //   return (
  //     <qyDialog
  //       title="自定义发货"
  //       width="90dvw"
  //       confirm-props={computed(() => ({
  //         loading: submitloading.value
  //       }))}
  //       onConfirm={async () => {
  //         submitloading.value = true
  //         const res = await CustomizeDeliveryRef.value.handleSubmit()
  //         if (res) {

  //           destroy()
  //           handleQuery()
  //         }
  //         submitloading.value = false
  //       }}
  //       onCancel={destroy()}
  //       modelValue={true}
  //     >
  //       <CustomizeDelivery ref={CustomizeDeliveryRef} />
  //     </qyDialog>
  //   )
  // })
}

function handleCreateExpressOrder() {
  createInstance((destroy) => {
    return (
      <qyDialog title="创建物流单" layout={false} width="80vw">
        <CreateExpressOrder
          onSuccess={() => {
            ElMessage.success('创建成功')
            destroy()
          }}
        />
      </qyDialog>
    )
  })
}
</script>

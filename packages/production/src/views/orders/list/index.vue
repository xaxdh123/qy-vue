<template>
  <div>
    <el-form v-compute size="small" label-position="top">
      <div>
        <div class="flex sm:flex-wrap">
          <!-- <form-items class="mr-2" @keydown.enter="handleFilter()" /> -->
          <form-item
            class="mr-6"
            prop="flowProduceNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="typesettingNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="systemOrderNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="normalArrangeName"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="normalArrangeType"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="normalMachineType"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="normalArrangeNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-6"
            prop="orderTime"
            @keydown.enter="handleFilter()"
          />
          <div class="mt-6 flex">
            <el-button type="primary" @click="handleFilter" class=""
              >查询
            </el-button>
            <el-button class="!ml-1" @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex justify-between">
          <div class="flex flex-wrap"></div>
        </div>
      </div>
    </el-form>
    <div v-compute class="flex justify-end mb-1"></div>

    <wrapper>
      <el-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="flowProduceNo"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        height="100%"
        border
      >
        <cols />
      </el-table>
    </wrapper>
    <div>
      <tablePrint
        ref="tableref2"
        :printData="printData"
        style="display: none"
      />
    </div>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />
    <qy-dialog
      v-model="imageDialogVisible"
      title="大版图片"
      width="50%"
      :layout="false"
      :append-to-body="true"
      destroy-on-close
    >
      <div
        v-loading="imageLoading"
        class="min-h-[200px] flex items-center justify-center"
      >
        <el-image
          v-if="typesettingImage"
          :src="typesettingImage"
          fit="contain"
          class="max-w-full"
          :preview-src-list="[typesettingImage]"
        />
        <el-empty v-else description="暂无图片" />
      </div>
    </qy-dialog>
  </div>
</template>
<script setup lang="tsx" name="ArrangeOrderList">
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { isEmpty, timeFormat, getSystem } from '@qiyin/utils'
// import PaidanPrint from './print/paidanPrint.vue'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  ElSelect,
  ElOption
} from 'element-plus'
import { ArrangeAPI, RequestAPI } from '@api/index'
import { useRequest } from 'vue-request'
import QyDialog from '@qiyin/components/qyDialog/index.vue'
import Pagination, { type PaginationEvent } from '@qiyin/components/Pagination'
import type { ProduceArrangeOrderNormalVo } from '@api/data-contracts'
import { ref, reactive, getCurrentInstance, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import to from 'await-to-js'
import { divide } from 'lodash-es'
import Print from '@/utils/print.js'
import {
  printListData,
  getAttiMain,
  typesettingVoList
} from '@/utils/printSchedulingTable.js'
import { getType } from '@/api/system/dict/type'
import { YYYYMMDD } from '@qiyin/utils'
import TypesetPreviewPrint from '@/components/Produce/typesetPreviewPrint/index.vue'
import { Picture } from '@element-plus/icons-vue'
import { TypesettingNewAPI } from '@/api/__generated__'

const router = useRouter()
const route = useRoute()
const tableref2 = ref()
const showPrint = ref(true)
const createInstance = useCreateInstance()

defineExpose({
  getSelection() {
    return tableRef.value?.getSelectionRows()
  }
})

const printData = reactive({
  arrangeOrderNormalVoList: [],
  widgetList: [],
  Materials: [],
  type: [],
  produceTaskOrderVoList: []
})

const loadingOption = ref(false)
const fillStatus = {
  0: '无需填充',
  1: '已填充',
  2: '等待填充'
}
const loadingPrint = ref(false)
const typeOptions = ref([])
const orders = ref<ProduceArrangeOrderNormalVo[]>([])
const total = ref(0)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const applyFilter = ref(true)
const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(ArrangeAPI.getOrderNormalList)
const { mapping, configs, getConfig } = useConfig(10)
const { formItems, modelForm, reset, formItem, getFormProps } = useFormItem(
  [
    {
      type: 'string',
      label: '排单号:',
      key: 'normalArrangeNo'
    },
    {
      type: 'string',
      label: '大单号:',
      key: 'flowProduceNo'
    },
    {
      type: 'string',
      label: '大版号:',
      key: 'typesettingNo'
    },
    {
      type: 'string',
      label: '三方订单号:',
      key: 'systemOrderNo'
    },
    {
      type: 'string',
      label: '排单名:',
      key: 'normalArrangeName'
    },
    {
      label: '加工类型:',
      key: 'normalArrangeType',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.normalArrangeType}
            onUpdate:modelValue={(value) => {
              modelForm.normalArrangeType = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
            onClick={() => remoteTypeMethod()}
          >
            {typeOptions.value.map((i) => {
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
      label: '纸张类型:',
      key: 'normalMachineType',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.normalMachineType}
            onUpdate:modelValue={(value) => {
              modelForm.normalMachineType = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
            onClick={() => remoteConfigsMethod()}
          >
            {configs.value.map((i) => {
              return (
                <ElOption
                  label={i.globalValue}
                  value={i.globalKey}
                  key={i.globalKey}
                ></ElOption>
              )
            })}
          </ElSelect>
        )
      }
    },
    {
      type: 'date',
      label: '创建时间:',
      key: 'orderTime',
      props: {
        type: 'datetimerange'
      }
    }
    // {
    //   asKey: 'query',
    //   size: 'default',
    //   render(h) {
    //     return (
    //       <div class="mt-6">
    //         <ElButton type="primary" onClick={() => handleFilter()}>
    //           查询
    //         </ElButton>
    //         <ElButton onClick={() => resetQuery()}>重置</ElButton>
    //       </div>
    //     )
    //   }
    // }
  ],
  { compact: true, syncQuery: true }
)

const { cols } = useCol<ProduceArrangeOrderNormalVo>(
  [
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      label: '排单号',
      prop: 'normalArrangeNo',
      fixed: 'left',
      width: 180,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'ArrangeOrderDetail',
                query: { normalArrangeNo: row.normalArrangeNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.normalArrangeNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '排单名',
      width: 160,
      fixed: 'left',
      prop: 'normalArrangeName'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '大版号',
      prop: 'typesettingNo',
      width: 180,
      render(h, { row }) {
        return (
          <div class="flex items-center">
            <router-link
              to={{
                name: 'ArrangeOrderDetail',
                query: { normalArrangeNo: row.normalArrangeNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.typesettingNo}
            </router-link>
            {row.typesettingNo && row.typesettingNo !== '无' && (
              <el-button
                type="primary"
                link
                onClick={(e) => {
                  e.stopPropagation()
                  showTypesettingImage(row.typesettingNo)
                }}
              >
                <el-icon size={20}>
                  <Picture />
                </el-icon>
              </el-button>
            )}
          </div>
        )
      }
    },
    {
      label: '加工类型',
      prop: 'normalArrangeType',
      width: 90,
      align: 'center',
      render(h, { row }) {
        return (
          <div
            class="text-blue-600 underline cursor-pointer"
            onClick={() => {
              open(
                `${getSystem(
                  'foundation'
                )}produce/processcate/ProcesscateDetail?arrangeTypeCode=${
                  row.normalArrangeType
                }`
              )
            }}
          >
            {row.normalArrangeTypeName}
          </div>
        )
      }
    },
    {
      label: '纸张类型',
      prop: 'normalMachineTypeName',
      width: 90
    },
    {
      label: '预估生产数量',
      width: 110,
      align: 'center',
      prop: 'normalArrangePlanOutputCount'
    },
    {
      label: '实际生产数量',
      width: 110,
      align: 'center',
      prop: 'normalArrangeRealOutputCount'
    },
    {
      label: '预估需求数量',
      width: 110,
      align: 'center',
      prop: 'normalArrangePlanInputCount'
    },
    {
      label: '实际物料数量',
      width: 110,
      align: 'center',
      prop: 'normalArrangeRealInputCount'
    },
    {
      label: '物料填充状态',
      width: 120,
      prop: 'fillStatus',
      align: 'center',
      render(h, { row }) {
        return <span>{fillStatus[row.fillStatus]}</span>
      }
    },
    {
      label: '物料详情',
      width: 300,
      render(h, { row }) {
        return (
          <span>
            {row.arrangeOrderSourceList
              .map((x) => x.sourceName + ':需' + x.sourceNeedCount)
              .join(',')}
          </span>
        )
      }
    },
    {
      label: '备注',
      prop: 'normalArrangeRemark'
    },
    {
      label: '操作',
      width: 140,
      fixed: 'right',
      render(h, { row }) {
        return (
          <div>
            <ElButton
              type="primary"
              link
              size="small"
              onClick={() => {
                router.push({
                  name: 'CreateInputOrder',
                  query: {
                    arrangeOrder: row.normalArrangeNo
                  }
                })
              }}
              v-hasPermi={[['production:orders:print']]}
            >
              排产
            </ElButton>
            <ElButton
              type="danger"
              link
              size="small"
              onClick={() => {
                deleteDate(row as any)
              }}
              v-hasPermi={[['production:orders:delete']]}
            >
              回滚
            </ElButton>
            {/* <ElButton
              type="primary"
              link
              size="small"
              onClick={() => {
                printHandle(row as any)
              }}
              v-hasPermi={[['production:orders:print']]}
            >
              打印
            </ElButton> */}
            <TypesetPreviewPrint
            
              get-data={() => row.normalArrangeNo}
              callback={() => {
                  {/* tableRef.clearSelection() */}
                  {/* orders.forEach((i) => (i.__checked = false)) */}
                }}></TypesetPreviewPrint>
          </div>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true,
    mobileClearFixed: true
  }
)

const imageDialogVisible = ref(false)
const imageLoading = ref(false)
const typesettingImage = ref('')

async function showTypesettingImage(typesetNo) {
  imageDialogVisible.value = true
  imageLoading.value = true
  typesettingImage.value = ''

  const [err, res] = await to(
    TypesettingNewAPI.getTypesettingDetailsV2({
      code: typesetNo
    })
  )

  imageLoading.value = false
  if (!err && res.data) {
    typesettingImage.value = res.data.timg || ''
  }
}
function getSelections() {
  return tableRef.value.getSelectionRows()
}
async function print(normalArrangeNo) {
  loadingPrint.value = true
  orders.value.filter((val) => val['normalArrangeNo'] === normalArrangeNo)[0][
    'loadingPrint'
  ] = true

  const [err, res] = await to(
    //@ts-ignore
    ArrangeAPI.getDetails({
      normalArrangeNo
    })
  )

  const ress = await ArrangeAPI.qrOrderNormal({
    baseCode: res.data.arrangeOrderNormalVoList[0].normalArrangeNo
  })
  // 排单
  printData.arrangeOrderNormalVoList = res.data.arrangeOrderNormalVoList[0]
  // 部件
  printData.widgetList = res.data.arrangeOrderNormalVoList[0].prodList
  // 原材料
  printData.Materials =
    res.data.arrangeOrderNormalVoList[0].arrangeOrderSourceList
  // // 大版号
  printData.type = res.data.typesettingVoList[0]

  // 任务单
  printData.produceTaskOrderVoList = res.data.produceTaskOrderVoList

  printData.url = ress.data.url

  tableref2.value.print()

  // console.log(printData, 90)
  // console.log(res.data, 100)

  // let iframe = document.createElement('div')
  // iframe.innerHTML = await printListData(res.data)
  // Print(iframe)
  orders.value.filter((val) => val['normalArrangeNo'] === normalArrangeNo)[0][
    'loadingPrint'
  ] = false
}
async function deleteDate({ normalArrangeNo }) {
  ElMessageBox.confirm(
    '确认删除排单号为' + normalArrangeNo + '的排单吗？',
    'Warning',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      title: '提示',
      type: 'warning',
      async beforeClose(action, instance, done) {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true
          instance.confirmButtonText = '取消中...'
          const [err, res] = await to(
            ArrangeAPI.revertOrderNormal({ normalArrangeNo: normalArrangeNo })
          )
          if (!err) {
            done()
            handleQuery()
            // orders.forEach((order: any) =>
            //   tableRef.value?.toggleRowSelection(order, false)
            // )
          }
          instance.confirmButtonLoading = false
          instance.confirmButtonText = '确认'
        } else {
          done()
        }
      }
    }
  ).then(async () => {
    ElMessage({
      type: 'success',
      message: '删除成功'
    })
  })
}
async function printHandle({normalArrangeNo}) {
  console.log('排单号:', normalArrangeNo)
  const { destroy } = createInstance(
    
    // <QyDialog
    //   fullscreen
    //   showFullscreen
    //   model-value={true}
    //   title="打印预览"
    //   width="80%"
    //   layout={false}
    //   append-to-body={true}
    //   destroy-on-close
    //  onCancel={() => {
    //    destroy()
    //   }}
    // >
    //  <PaidanPrint></PaidanPrint>
    // </QyDialog>
    // <QyDialog
    //   model-value={true}
    //   title="货品设计图"
    //   width="1200px"
    //   layout={false}
    //   onCancel={() => {
    //     destroy()
    //   }}
    // >
    //   <ElTable border data={row.designList}>
    //     <designCols />
    //   </ElTable>
    // </QyDialog>
  )
}

async function supply({ normalArrangeNo, normalArrangePlanInputCount }) {
  ElMessageBox.prompt(
    `请输入物料数量(物料数量必须大于${normalArrangePlanInputCount})`,
    '填充物料',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      inputPattern: /[0-9]+/,
      inputErrorMessage: '请输入数字',
      async beforeClose(action, instance, done) {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true
          const [err, res] = await to(
            // @ts-ignore
            ArrangeAPI.supplementFeV2({
              [normalArrangeNo]: instance.inputValue
            })
          )
          if (!err) {
            done()
            ElMessage.success('填充成功')
            handleQuery()
          } else {
            instance.confirmButtonLoading = false
          }
        } else {
          done()
        }
      }
    }
  )
    .then()
    .catch()
}

const query = reactive({
  page: 1,
  pageSize: 20
})

async function handleQuery(pagination?: PaginationEvent) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...(applyFilter.value
      ? {
          ...modelForm,
          createStartTime: modelForm.orderTime?.length
            ? YYYYMMDD(modelForm.orderTime[0])
            : '',
          createEndTime: modelForm.orderTime?.length
            ? YYYYMMDD(modelForm.orderTime[1])
            : ''
        }
      : {})
  })
  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records as ProduceArrangeOrderNormalVo[]
    total.value = res.data.total as number
  }
}

// async function deleteOrders() {
//   const orders = tableRef.value?.getSelectionRows()
//   if (!orders.length) return ElMessage.warning('请先选中订单')
//   ElMessageBox.confirm('确认删除生产订单吗？', 'Warning', {
//     confirmButtonText: '确认',
//     cancelButtonText: '取消',
//     title: '提示',
//     type: 'warning',
//     async beforeClose(action, instance, done) {
//       if (action === 'confirm') {
//         instance.confirmButtonLoading = true
//         instance.confirmButtonText = '取消中...'
//         const [err, res] = await to(
//           ProduceAPI.deleteProduceList(
//             orders.map((order: any) => order.flowProduceNo)
//           )
//         )
//         if (!err) {
//           done()
//           handleQuery()
//           orders.forEach((order: any) =>
//             tableRef.value?.toggleRowSelection(order, false)
//           )
//         }
//         instance.confirmButtonLoading = false
//         instance.confirmButtonText = '确认'
//       } else {
//         done()
//       }
//     }
//   }).then(async () => {
//     ElMessage({
//       type: 'success',
//       message: '删除成功'
//     })
//   })
// }

function handleCreate() {
  const selections = tableRef.value?.getSelectionRows()
  router.push({
    name: 'CreateArrangeOrder',
    query: {
      orders: selections.map((order: any) => order.flowProduceNo).join(',')
    }
  })
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
}

// 远程搜索加工
async function remoteTypeMethod() {
  // 加工
  const res = await RequestAPI.getAllTypeList()
  typeOptions.value = res.data.map((val) => ({
    value: val.arrangeTypeCode,
    label: val.arrangeTypeName
  }))
}

// 远程搜索纸张类型
async function remoteConfigsMethod() {
  // 纸张类型
  await getConfig()
}

function init() {
  if (route.query?.data) {
    applyFilter.value = true
    let start = new Date()
    let end = new Date()
    end.setDate(start.getDate() - 30)
    modelForm.orderTime = [end, start]
  }
}
init()
handleQuery()
</script>

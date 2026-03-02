<template>
  <Suspense>
    <div v-loading="submitLoading || loading">
      <div class="flex items-stretch space-x-8">
        <div class="w-7/12 flex-col flex" v-loading="selectWidgetLoading">
          <div class="flex w-full">
            <fieldset
              class="rounded border-1 border-opacity-40 w-6/12 border-gray-50 max-h-[720px] overflow-y-auto"
            >
              <legend class="text-sm">产品信息</legend>
              <div v-if="Object.keys(products).length">
                <widget-tree
                  v-for="tree in Object.values(products)
                    .flat(1)
                    .filter((i) => !i.parentProductId)"
                  :key="tree.flowProductId"
                  :node="tree"
                  :selected="selected"
                ></widget-tree>
              </div>
              <el-tag size="large" type="info" v-else> 无 </el-tag>
            </fieldset>
            <fieldset
              class="rounded border-1 border-opacity-40 w-6/12 border-gray-50 max-h-[720px] overflow-y-auto"
            >
              <legend class="text-sm">选择大版</legend>

              <div
                v-for="ts in allTypesets"
                class="mr-1 mb-1 border border-solid px-2 py-1 rounded cursor-pointer w-full !text-left !justify-start min-h-[40px] flex items-center"
                :class="[
                  selectTypeset === ts
                    ? 'border-blue-400 text-blue-400'
                    : 'text-gray-400 border-gray-300'
                ]"
                size="large"
                :style="{
                  '--el-color-info': '#afafaf'
                }"
                @click="handleSelectTypeset(ts)"
              >
                <div class="flex items-center">
                  <div class="w-[120px] truncate text-xs">
                    {{ ts.typesetNo }}
                  </div>
                  <div class="flex flex-wrap">
                    <el-tag
                      :type="
                        selectWidgetIds.includes(w.typesettingWidgetId) &&
                        selectTypeset === ts
                          ? 'primary'
                          : 'info'
                      "
                      :effect="
                        selectWidgetIds.includes(w.typesettingWidgetId) &&
                        selectTypeset === ts
                          ? 'dark'
                          : 'light'
                      "
                      v-for="w in ts.typesettingWidgetList"
                      class="m-1 select-none"
                      @click.stop="
                        () => {
                          if (selectTypeset !== ts) return
                          isCount(ts, w.typesettingWidgetId, w)
                        }
                      "
                    >
                      {{ w.typesettingWidgetName }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </fieldset>
          </div>
          <div class="text-sm font-bold my-2">对应大版信息</div>
          <el-table
            ref="tableRef"
            row-key="flowProduceNo"
            class="[&_.el-table\_\_expanded-cell]:bg-gray-100 mt-1 w-full"
            :data="currentTypesets"
            border
          >
            <tsCols />
          </el-table>
        </div>
        <div class="w-5/12" v-loading="orderNormalViewLoading">
          <Form
            ref="formRef"
            :mitt="emitter"
            :type="processType"
            :order-normal-view="orderNormalView"
            :widgets="selected"
            :select-typeset="selectTypeset"
            @set-form="(val) => (form = val)"
          ></Form>
        </div>
      </div>
      <div>
        <TaskOrder
          ref="taskOrderRef"
          :widgets="selected"
          :form="form"
          :mitt="emitter"
          :source-need-count="form.normalArrangePlanOutputCount"
          :task-order="form.orderNo"
          :process-type="form.type"
          :machine-type="form.machineType"
          :order-normal-view="orderNormalView"
          :materials="materials"
          @set-waste="handleSetWaste"
          @set-tasks="handleTaskChange"
        />
      </div>
      <div class="mt-4">
        <span class="font-bold text-xl">原材料信息</span>
        <el-table
          class="mt-2"
          ref="widgetsTableRef"
          :data="materials"
          border
          :spanMethod="materialTableRowSpan"
        >
          <cols />
        </el-table>
      </div>
    </div>

    <template #fallback> 加载中... </template>
  </Suspense>
</template>
<script setup lang="jsx" name="AddArrangeOrder">
import {
  ArrangeAPI,
  MainAPI,
  ProduceAPI,
  RequestAPI,
  TypesettingNewAPI
} from '@/api/__generated__'
import { useDebounceFn, watchDebounced } from '@vueuse/core'
import to from 'await-to-js'
import {
  ElButton,
  ElDescriptions,
  ElDescriptionsItem,
  ElForm,
  ElMessage,
  ElMessageBox,
  ElRadio,
  ElRadioGroup
} from 'element-plus'
import { groupBy, sum } from 'lodash-es'
import { useRoute } from 'vue-router'
import Form from './form'
import TaskOrder from './task'
import {
  useBottomBar,
  useCol,
  useCreateInstance,
  useFormItem,
  useRefresh,
  useReload
} from '@qiyin/hooks'
import afterSubmit from '@/hooks/afterSubmit'
import SelectWidget from '@/views/index/selectOrder'
import mitt from 'mitt'
import widgetTree from './widgetTree'
import { useConfig } from '@/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { isNil } from 'lodash-es'
import useFileStore from '@/store/modules/file'
import CutPaperForm from '@/components/CutPaperForm'

const router = useRouter()
const selectTypeset = ref({})
const currentTypesets = ref([])
const allWidgets = ref([])
const selected = ref([])
const orders = ref([])
const products = ref([])
const orderNormalView = ref()
const allTypesets = ref([])
const form = ref({})
const materials = ref([])
const taskOrderRef = ref()
const formRef = ref()
const processType = ref()

const emitter = mitt()

const loading = ref(false)
const orderNormalViewLoading = ref(false)
const submitLoading = ref(false)
const selectWidgetLoading = ref(false)
const typesetLoading = ref(false)
const setWaste = ref(false)

const useSubmit = afterSubmit()
const refresh = useRefresh()
const createInstance = useCreateInstance()
const { mapping, configs, getConfig } = useConfig(10)

provide('configs', configs)
const route = useRoute()

const order = computed(
  () => route.query.orders?.split(',').filter(Boolean) ?? []
)

const selectWidgetIds = computed(() =>
  selected.value.map((i) => i.flowProductId)
)

const fileStore = useFileStore()

useBottomBar(
  (h) => {
    return (
      <div>
        <ElButton
          loading={submitLoading.value || orderNormalViewLoading.value}
          type="primary"
          onClick={() => submitOrder(false)}
        >
          保存
        </ElButton>
        <ElButton
          loading={submitLoading.value || orderNormalViewLoading.value}
          type="primary"
          onClick={() => submitOrder(true)}
        >
          保存并继续排单
        </ElButton>
        <ElButton onClick={() => setSelectWidget()}>选择大单</ElButton>
        <ElButton
          onClick={() => {
            router.push({ name: 'Index' })
          }}
        >
          回到首页
        </ElButton>
      </div>
    )
  },
  { id: 'AddArrangeOrder' }
)

onMounted(() => {
  if (!order.value.length) setSelectWidget()
})

function setSelectWidget() {
  const { destroy } = createInstance(
    <SelectWidget
      onAdd={(rows) => {
        router.push({
          name: 'AddArrangeOrder',
          query: {
            orders: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      }}
    />
  )
}

const { cols: tsCols } = useCol(
  [
    {
      label: '大版版号',
      prop: 'typesetNo',
      width: 140
    },
    {
      label: '大版图片',
      prop: 'timg',
      type: 'image',
      image: {
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      }
    },
    {
      label: '长x宽(mm)',
      width: 120,
      prop: 'length',
      render(h, { row }) {
        return row.length + 'x' + row.width
      }
    },

    {
      label: '材质',
      prop: 'materialId',
      width: 150
    },
    {
      label: '工艺',
      prop: 'craft',
      width: 150
    },
    {
      label: '部件信息（拼数）',
      prop: 'typesettingWidgetList',
      width: 300,
      render(h, { row }) {
        return (
          <div>
            {row.typesettingWidgetList.map((i) => {
              return (
                <ElTag class="mb-1 ml-1">
                  <span>{i.typesettingWidgetName}</span>:{' '}
                  <span>{i.widgetCountEachTypesetting}</span>
                </ElTag>
              )
            })}
          </div>
        )
      }
    },
    {
      label: '备注',
      prop: 'remark',
      width: 100
    },
    {
      label: '耗损',
      prop: 'waste',
      width: 100
    },
    {
      label: '上机数',
      prop: 'count',
      width: 100
    },
    {
      label: '操作',
      fixed: 'right',
      type: 'menu-horizontal',
      menus: [
        {
          label: '预览',
          async function({ row }, { setLoading, msg }) {
            const { destroy } = createInstance(
              <qyDialog
                title="预览文件"
                onCancel={() => destroy()}
                onOpened={async () => {
                  const [Region, Bucket] =
                    row.typesettingNewFileList[0].filePath.split('/')
                  const url = await fileStore.readFile({
                    Region,
                    Bucket,
                    Key: row.typesettingNewFileList[0].fileSrcPath
                  })
                  const pdfElement = document.createElement('iframe')
                  pdfElement.setAttribute('src', url)
                  pdfElement.classList.add('w-full', 'h-[88vh]')
                  document.querySelector('#pdf-viewer').appendChild(pdfElement)
                }}
                modelValue={true}
                layout={false}
                width="95vw"
              >
                <div id="pdf-viewer"></div>
              </qyDialog>
            )
          }
        },
        {
          label: '下载',
          async function({ row }, { setLoading, msg }) {
            if (!row.typesettingNewFileList[0].fileSrcPath)
              return msg('无文件信息', { type: 'warning' })
            setLoading(true)
            const [Region, Bucket] =
              row.typesettingNewFileList[0].filePath.split('/')
            const url = await fileStore.readFile(
              {
                Region,
                Bucket,
                Key: row.typesettingNewFileList[0].fileSrcPath
              },
              true
            )
            window.open(url)
            setLoading(false)
          }
        }
      ]
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true
  }
)

const { cols } = useCol([
  {
    label: '材质类型',
    prop: 'isHalfProduct',
    formatter(row, col, val) {
      return val ? '半成品' : '原材料'
    }
  },
  {
    label: '产品id',
    prop: 'widgetId',
    width: 100
  },
  {
    label: '任务单号',
    prop: 'arrangeNo',
    width: 160
  },
  {
    label: '外发',
    prop: 'waifa',
    width: 60,
    type: 'edit-checkbox',
    controlProps: (row) => {
      return {
        disabled: row.isHalfProduct
      }
    }
  },
  {
    label: '材料名称',
    prop: 'sourceName',
    showOverflowTooltip: true,
    width: 200
  },
  {
    label: '长(mm)',
    prop: 'sourceLength'
  },
  {
    label: '宽(mm)',
    prop: 'sourceWidth'
  },
  {
    label: '需求数量',
    prop: 'sourceNeedCount'
  },
  {
    label: '材料编码',
    prop: 'sourceCode',
    showOverflowTooltip: true,
    width: 150
  },

  {
    label: '备注',
    prop: 'sourceRemark',
    type: 'edit-input',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    }
  },
  {
    label: '备注图片',
    prop: 'image',
    type: 'image',
    width: 90
  },

  {
    label: '补料数量',
    prop: 'pagerCount'
  },
  {
    label: '开数',
    prop: 'pagerCutCount'
  },
  {
    label: '买纸规格(长)',
    prop: 'pagerLength',
    width: 115
  },
  {
    label: '买纸规格(宽)',
    prop: 'pagerWidth',
    width: 115
  },
  {
    label: '库存',
    prop: 'repoInfo.huowei',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '地址',
    prop: 'repoInfo.dizhi',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '剩余数量',
    prop: 'sourceCount',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '供应商',
    prop: 'repoInfo.gongyingshang',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '操作',
    type: 'menu-horizontal',
    width: 110,
    fixed: 'right',
    menus: ({ row }) => {
      if (!setWaste.value || row.isHalfProduct) return []

      return [
        {
          label: '填写买纸信息',
          async function({ row }, { setLoading }) {
            const { destroy } = createInstance(
              <CutPaperForm
                row={row}
                typeset={selectTypeset.value}
                onConfirm={(form) => {
                  row._group.forEach((i) => {
                    Object.assign(i.repoInfo, form)
                    i.sourceCount = form.sourceCount
                    i.pagerCount = form.pagerCount
                    i.pagerCutCount = form.pagerCutCount
                    i.pagerLength = form.pagerLength
                    i.pagerWidth = form.pagerWidth
                  })
                  destroy()
                }}
              />
            )
          }
        }
      ]
    }
  }
])

function materialTableRowSpan({ row, column, rowIndex, columnIndex }) {
  if (column.label === '操作') {
    if (row._rowspan) {
      return {
        rowspan: row._rowspan,
        colspan: 1
      }
    } else {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
  }
}

function remarkFormatter(v) {
  if (!v) return [null, null, v]

  const match = v.match(/(?:\[url\:(.*)?\])(.*)/)

  if (match) return match
  return [null, null, v]
}

async function handleSelectTypeset(ts, flag = false) {
  selectTypeset.value = ts

  selected.value = allWidgets.value.filter((widget) => {
    if (!ts.typesetNo) {
      return allTypesets.value.every((i) => {
        return !i.typesettingWidgetList
          .map((j) => j.typesettingWidgetId)
          .includes(widget.flowProductId)
      })
    } else {
      const widgetIds = selectTypeset.value.typesettingWidgetList.map(
        (i) => i.typesettingWidgetId
      )
    
      return widgetIds.includes(widget.flowProductId)
    }
  })

  if (!selected.value.length) {
    if (allTypesets.value.length === 1) return ElMessage.warning('无可排部件')
    return ElMessage.warning('选择其他大版')
  } else {
    if (flag) {
      let num = selected.value[0].planCount
      selected.value = selected.value.filter((i) => i.planCount == num)
    }
    await getOrderNormalView()
  }

  currentTypesets.value = await getTypesets(
    selected.value.map((i) => i.flowProductId)
  )
}

function handleSetWaste(crafts) {

  const wastes = crafts.map((i) => +i.orderExtra.taskOrderPlanWaste)
  form.value.waste = sum(wastes)

  form.value.normalArrangePlanInputCount =
    crafts?.[0]?.orderExtra?.taskOrderPlanInputCount ??
    form.value.normalArrangePlanOutputCount
  materials.value.forEach((material) => {
    const targetCraft = crafts.find((i) =>
      i.craftInfo?.flowProductId?.includes(material.widgetId)
    )

    material.sourceNeedCount = targetCraft
      ? targetCraft.orderExtra.taskOrderPlanInputCount
      : form.value.normalArrangePlanInputCount
  })
  
  setWaste.value = true
}

async function getDetails(ids) {
  const [err, res] = await to(MainAPI.getProductAttr(ids))
  if (err) {
    throw new Error('获取货品详情错误')
  }
  const setStatus = (i) => {
    if (i.curStatus < 2) {
      i.status = 'info'
      if (!i.parentProductId) i.status = 'arrangable'
      if (i.parentProductId) {
        const parent = res.data.find(
          (j) => j.flowProductId === i.parentProductId
        )
        if (parent?.curStatus >= 2) i.status = 'arrangable'
      }
    } else {
      i.status = 'done'
    }

    i.widgetList?.forEach(setStatus)
  }
  res.data.forEach(setStatus)

  products.value = groupBy(res.data, (prod) => prod.flowProduceNo)
  
  Object.values(products.value).forEach((list) => {
    const parentWidget = list.filter((i) => !i.parentProductId)

    parentWidget.forEach((i) => (i.parentProductId = -1))

    list.push({
      status: 'done',
      flowProductName: '产出',
      flowProductId: -1,
      widgetList: parentWidget
    })
  })
  return res.data
}

function getProductIds(orders) {
  return orders.map((order) => order.productMain.flowProductId)
}

async function handleSelectWidget(widget) {
  const targetWidget = allWidgets.value.find(
    (i) => i.flowProductId === widget.typesettingWidgetId
  )
  if (!targetWidget) return
  if (selectWidgetIds.value.includes(widget.typesettingWidgetId)) {
    selected.value = selected.value.filter(
      (i) => i.flowProductId !== widget.typesettingWidgetId
    )
  } else {
    selected.value.push(targetWidget)
  }
  if (!selected.value.length) {
    if (allTypesets.value.length === 1) return ElMessage.warning('无可排部件')
    return ElMessage.warning('选择其他大版')
  } else {
    await getOrderNormalView()
  }

  currentTypesets.value = await getTypesets(
    selected.value.map((i) => i.flowProductId)
  )
}

async function init() {
  if (!order.value.length) return
  loading.value = true
  await getConfig()
  let err, res
  ;[err, res] = await to(ProduceAPI.getProduceList(order.value))
  if (err) {
    loading.value = false
  }
  processType.value = res.data
    .map((i) => i.orderExtra.markList)
    .join(',')
    .includes('MARK-MAIN-DH')
    ? 'TT-PB'
    : 'TT-DY'
  orders.value = res.data
  ;[err, res] = await to(getDetails(getProductIds(orders.value)))
  if (err) {
    loading.value = false
    return ElMessage.error(err)
  }

  allWidgets.value = res.filter((i) => i.status === 'arrangable')

  allTypesets.value = await getTypesets(
    allWidgets.value.map((i) => i.flowProductId)
  )
  allTypesets.value.unshift({
    typesetNo: '无',
    typesettingWidgetList: allWidgets.value
      .filter((widget) => {
        return !allTypesets.value.length
          ? true
          : allTypesets.value.every((i) => {
              return !i.typesettingWidgetList
                .map((j) => j.typesettingWidgetId)
                .includes(widget.flowProductId)
            })
      })
      .map((i) => ({
        typesettingWidgetName: i.flowProductName,
        typesettingWidgetId: i.flowProductId
      })),
    typesettingNewFileList: []
  })
  selectTypeset.value = allTypesets.value[0] ?? {}

  // changeSelectTypeset()
  setTimeout(() => {
    handleSelectTypeset(selectTypeset.value, true)
  }, 300)
  loading.value = false

  emitter.on('type-change', (value) => {
    materials.value.forEach((i) => (i.waifa = value === 'TT-WF'))
  })
}

async function getTypesets(widgetIds) {
  if (!widgetIds.length) return []
  typesetLoading.value = true
  const [err, res] = await to(
    TypesettingNewAPI.typesettingList({
      page: 1,
      pageSize: 999,
      widgetId: widgetIds.join(',')
    })
  )
  typesetLoading.value = false
  if (!err) {
    return res.data.records ?? []
  }
}

function handleTaskChange(tasks) {
 

  tasks.forEach((task, index) => {
 
     materials.value.forEach((i) => {
      if (task?.craftInfo?.flowProductId?.includes(i.widgetId)) {
        i.arrangeNo = orderNormalView.value.normalArrangeNo + '-' + (index + 1)
      }
    })
  })
}

const getOrderNormalView = useDebounceFn(async () => {
  orderNormalViewLoading.value = true
  const [err, res] = await to(
    ProduceAPI.orderNormalView({
      code:
        selectTypeset.value?.typesetNo === '无'
          ? null
          : selectTypeset.value?.typesetNo ?? '',
      codes: selected.value.map((i) => i.flowProductId)
    })
  )
  if (!err) {
    if (!res.data) return
    const source = res.data.arrangeOrderSourceList
    if (!source.length) {
      ElMessage.error('选中的部件未添加材质')
      return
    }
    let prev = {}
    materials.value = source
      .sort((a, b) => a.isHalfProduct - b.isHalfProduct)
      .map((material, index) => {
        const [, image, remark] = remarkFormatter(material.sourceRemark)
        const ts = selectTypeset.value.typesettingWidgetList.find(
          (i) => i.typesettingWidgetId === material.widgetId
        )
        return {
          hasTypeset: !!ts,
          normalArrangeNo: '',
          widgetId: material.widgetId,
          belongFlowNo: material.belongFlowNo,
          sourceName: material.sourceName,
          sourceCode: material.sourceCode,
          sourceLength: material.sourceLength,
          sourceWidth: material.sourceWidth,
          isHalfProduct: material.isHalfProduct,
          sourceRepoInfo: '',
          repoInfo: {
            huowei: '',
            dizhi: '',
            gongyingshang: ''
          },
          sourceCount: 0,
          sourceNeedCount: form.value.normalArrangePlanInputCount,
          curStatus: 0,
          sourceRemark: remark,
          image
        }
      })
  
    Object.values(groupBy(materials.value, (i) => i.hasTypeset)).forEach(
      (i) => {
        if (i[0].hasTypeset) {
          i[0]._rowspan = i.length
          i[0]._group = i
        } else {
          i.forEach((j) => {
            j._rowspan = 1
            j._group = [j]
          })
        }
      }
    )

    orderNormalView.value = res.data
    const tasks = taskOrderRef.value.getTasks()
    handleTaskChange(tasks)
  }
  orderNormalViewLoading.value = false
}, 1000)

function getBody() {
  const { tasks, typeValue, CTP } = taskOrderRef.value.getState()
  const valid = taskOrderRef.value.validate()
  if (!valid) {
    throw new Error('每个任务都必须选择工序')
  }
  const CTPTaskIndex = tasks.findIndex((i) => i.index === CTP?.index)

  const body = {
    typesettingNo: selectTypeset.value.typesetNo,
    normalArrangeNo: form.value.orderNo,
    normalArrangeName: form.value.orderName,
    normalMachineType: form.value.machineType,
    normalArrangePlanInputCount: form.value.normalArrangePlanInputCount,
    normalArrangePlanOutputCount: form.value.normalArrangePlanOutputCount,
    normalArrangeRemark: form.value.remark,
    normalArrangeType: typeValue,
    widgetIdList: selected.value.map((widget) => widget.flowProductId),
    taskOrderList: tasks.map((task, index) => {
      return {
        processType: task.waifa ? 'TT-WF' : form.value.type,
        taskOrderNo: `${form.value.orderNo}-${index + 1}`,
        processCode: task.processInfo?.craftProcessCode,
        processName: task.processInfo?.craftProcessName,
        machineCode: task.machineInfo?.workshopMachineNo,
        machineName: task.machineInfo?.workshopMachineName,
        workshopCode: task.workshopInfo?.factoryWorkshopCode,
        workshopName: task.workshopInfo?.factoryWorkshopName,
        orderExtra: {
          ...task.orderExtra,
          sortNo: index,
          taskOutgoNo: task.merchantOrderInfo?.outgoOrderNo ?? ''
        },

        orderCraftAttrList:
          task.orderCraftAttrList?.map((craft) => ({
            taskOrderNo: form.value.orderNo,
            taskFlowProductId: craft.taskFlowProductId,
            taskFlowCraftId: craft.taskFlowCraftId
          })) ?? []
      }
    }),
    sourceList: materials.value.map((i) => ({
      ...i,
      _group: null,
      sourceType: i.waifa ? 'TT-WF' : form.value.type,
      taskOrderNo: i.arrangeNo,
      sourceRemark:
        (selectTypeset.value.remark ?? '') +
        ' ' +
        (i.image ? `[url:${i.image}]${i.sourceRemark}` : i.sourceRemark)
    })),
    taskNoWithCTP:
      CTPTaskIndex > -1 ? form.value.orderNo + '-' + (CTPTaskIndex + 1) : null
  }
  return body
}

async function submitOrder(shouldContinue) {
  const tasks = taskOrderRef.value?.getTasks()

  let body
  try {
    body = getBody()
  } catch (error) {
    return ElMessage.error(error.message)
  }

  submitLoading.value = true
  const [err, res] = await to(ArrangeAPI.saveOrderNormal(body))
  submitLoading.value = false
  if (!err) {
    ElMessage.success('创建成功')

    if (tasks.some((i) => i.waifa) || materials.value.some((i) => i.waifa)) {
      ElMessageBox.confirm('是否前往创建外发单?', '提醒', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          router.push({
            name: 'CreateOutgoOrder',
            query: {
              orders: form.value.orderNo
            }
          })
        })
        .catch(() => {
          if (!shouldContinue) {
            useSubmit({ to: 'Index' })
          } else {
            refresh()
          }
        })
    } else {
      if (!shouldContinue) {
        useSubmit({ to: 'Index' })
      } else {
        refresh()
      }
    }
  }
}
const isCount = (val, id, w) => {
  if (val.typesetNo !== '无') {
    handleSelectWidget(w)

    return
  }
  if (selectWidgetIds.value.includes(id)) {
    handleSelectWidget(w)
    return
  }

  const array = []
  let obj = {}
  allWidgets.value.forEach((i) => {
    if (i.flowProductId === id) {
      obj = i
    }
    selectWidgetIds.value.forEach((k) => {
      if (i.flowProductId === k) {
        array.push(i)
      }
    })
  })

  let flag = true
  array.forEach((i) => {
    if (i.planCount != obj.planCount) {
      flag = false
    }
  })
  if (!flag) {
    ElMessageBox.confirm(
      '该部件产出数量与其他选中部件产出数量不一致，是否继续？',
      '提示',
      {
        confirmButtonText: '继续',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(() => {
        handleSelectWidget(w)
      })
      .catch(() => {})
  } else {
    handleSelectWidget(w)
  }
}

useReload(
  'orders',
  () => {
    init()
  },
  { immediate: true }
)
</script>

<template>
  <div
    v-if="!props.machineType"
    class="text-gray-400 flex flex-col space-y-6 justify-center items-center py-10 border border-solid border-gray-200 rounded my-4"
  >
    <span
      class="icon-[fluent-mdl2--processing] text-[5rem]"
      role="img"
      aria-hidden="true"
    ></span>
    <h3>请先选择纸张类型</h3>
  </div>
  <template v-else>
    <div v-loading="loading">
      <div class="flex justify-between mt-2">
        <div class="flex items-end">
          <span class="font-bold text-xl">配置任务单</span>
          <el-button
            class="ml-4 text-sm cursor-pointer font-medium"
            :class="[
              selectCTP
                ? 'text-white bg-[#67c23a] rounded'
                : 'text-[#67c23a] underline'
            ]"
            size="small"
            :text="!selectCTP"
            type="success"
            @click="CTP"
          >
            <div
              class="icon-[icon-park-outline--tree-list] text-xs"
              role="img"
              aria-hidden="true"
            ></div>
            {{
              selectCTP
                ? '出版工序：' + (selectCTP.craftName ?? selectCTP.processName)
                : '推荐流程：CTP出版'
            }}
          </el-button>
          <el-button
            class="text-sm cursor-pointer font-medium"
            :text="!pageCut"
            size="small"
            type="success"
            :loading="pagerCutLoading"
            @click="handleSelectPagerCut"
          >
            <span class="icon-[bi--node-plus] text-xs"></span>
            {{
              pageCut ? '已包含：' + pageCut.processName : '推荐工序：切纸'
            }}</el-button
          >
        </div>

        <div class="flex items-center">
          <el-popover placement="left" :width="200" trigger="hover">
            <div class="text-white rounded space-y-1">
              <draggable
                :list="crafts"
                item-key="index"
                class="list-group space-y-1"
                ghost-class="text-blue-300"
                animation="200"
                @end="handleDragEnd"
              >
                <template #item="{ element }">
                  <div
                    class="w-full bg-blue-500 active:bg-blue-400 py-1 px-2 rounded cursor-pointer flex justify-between items-center"
                  >
                    <span>
                      {{ `任务${element.index + 1}` }}
                    </span>
                    <span>
                      <el-icon>
                        <Sort />
                      </el-icon>
                    </span>
                  </div>
                </template>
              </draggable>
            </div>
            <template #reference>
              <el-button plain>排序</el-button>
            </template>
          </el-popover>

          <el-button type="primary" plain @click="handleSelectFlow"
            >添加任务单</el-button
          >
        </div>
      </div>
      <div class="mt-2" :key="updateKey">
        <el-table row-key="index" ref="widgetsTableRef" :data="crafts" border>
          <cols />
        </el-table>
      </div>
      <select-flow
        @add="handleAddTask"
        @close="selectFlowOpen = false"
        :open="selectFlowOpen"
        :type="type"
      />
    </div>
  </template>
</template>
<script setup lang="jsx">
import { useCol, useCreateInstance } from '@qiyin/hooks'
import { RequestAPI, ArrangeAPI, MainAPI } from '@api/index'
import { ref, watch, onMounted, computed } from 'vue'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import selectFlow from './selectFlow/index.vue'
import {
  ElTable,
  ElMessage,
  ElButton,
  ElTooltip,
  ElSelect,
  ElOption,
  ElForm,
  ElFormItem,
  ElInput
} from 'element-plus'
import to from 'await-to-js'
import draggable from 'vuedraggable'
import wfOrder from './wfOrder/index.vue'
import { cloneDeep } from 'lodash-es'
import { useDebounceFn } from '@vueuse/core'
import qyDialog from '@qiyin/components/qyDialog'

const props = defineProps({
  widgets: {
    type: Array,
    default: () => []
  },
  sourceNeedCount: { type: Number, default: 0 },
  taskOrder: { type: String, default: '' },
  processType: { type: String, default: '' },
  machineType: { type: String, default: '' },
  mitt: {
    type: Object
  },
  orderNormalView: {
    type: Object,
    default: null
  },
  materials: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['set-waste', 'set-tasks'])

const taskIndex = ref(0)
const crafts = ref([])
const type = ref()
const processes = ref({})
const selectFlowOpen = ref(false)
const options = ref({})
const loading = ref(true)
const merchantTask = ref(null)
const configs = inject('configs')
const selectCTP = ref(null)
const pagerCutLoading = ref(false)
const updateKey = ref(1)
const mounted = ref(false)
const createInstance = useCreateInstance()

watch(
  () => props.processType,
  () => {
    type.value = props.processType
  },
  {
    immediate: true
  }
)

watch(
  () => props.orderNormalView,
  async () => {
    if (!props.orderNormalView) return
    crafts.value = getCrafts()
    await nextTick()
    if (printCraft.value) {
      selectCTP.value = printCraft.value
      handleSelectPagerCut()
    }
    init()
    emit('set-tasks', crafts.value)
  },
  { immediate: true }
)

watch(
  () => props.machineType,
  () => {
    for (const craft of crafts.value) {
      craft.machineType = craft.processInfo
        ? craft.machineType
        : props.machineType
    }
  }
)

watch(
  () => props.sourceNeedCount,
  () => {
    if (!crafts.value.length) return
    crafts.value.at(-1).orderExtra.taskOrderPlanOutputCount =
      props.sourceNeedCount
    setInputCount()
  }
)

const printCraft = computed(() => {
  return crafts.value.find((craft) => craft.craftName.match(/印刷/))
})

async function init() {
  loading.value = true
  const [err, res] = await to(
    RequestAPI.getProcessDetailsByCraft({
      machineType: props.machineType,
      craftList: crafts.value.map((craft) => craft.craftCode)
    })
  )

  if (err) return
  processes.value = res.data
  options.value = {}
  for (const craft of crafts.value) {
    craft.machineType = props.machineType
    craft.arrangeNo = props.orderNormalView.normalArrangeNo
    let opts = []
    if (!res.data[craft.craftCode]) continue
    opts = res.data[craft.craftCode].filter(Boolean).map((process) => ({
      label: process.craftProcessName,
      value: process
    }))
    if (opts.length) {
      setDefaultProcessInfo(craft, opts[0].value)
      handleSelectProcess(craft)
    }

    options.value[craft.craftCode] = opts
  }
  setInputCount()
  loading.value = false
  forceUpdate()

  props.mitt.on('type-change', (value) => {
    if (value === 'TT-WF') {
      crafts.value.forEach((i) => (i.waifa = true))
    }
  })
}

/**
 * 设置工序默认信息
 * @param {Object} craft - 工艺对象
 * @param {Object} processInfo - 工序信息
 */
function setDefaultProcessInfo(craft, processInfo) {
  if (!processInfo) {
    craft.processInfo = null
    craft.processName = ''
    craft.processCode = ''
  } else {
    craft.processInfo = processInfo
    craft.processName = processInfo.craftProcessName
    craft.processCode = processInfo.craftProcessCode
  }

  // 设置默认车间信息
  const defaultWorkshop = processInfo?.workshopList?.[0] ?? null
  if (!defaultWorkshop) {
    craft.workshopInfo = null
    craft.workshopCode = ''
    craft.workshopName = ''
  } else {
    craft.workshopInfo = defaultWorkshop
    craft.workshopCode = defaultWorkshop?.factoryWorkshopCode ?? null
    craft.workshopName = defaultWorkshop?.factoryWorkshopName ?? null
  }
}

const pageCut = computed(() => {
  return crafts.value.find((i) => i.processName.includes('切纸'))
})

function getCrafts() {
  const ret = []
  console.log('props.widgets', props.widgets)
  const allCrafts = props.widgets
    .map((i) => i.erpAttrsList)
    .flat(1)
    .filter((i) => i.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT)

  console.log('allCrafts', allCrafts)
  for (const attr of allCrafts) {
    if (!attr.erpCraftList) continue
   
    for (const craft of attr.erpCraftList) {

      const index = ret.findIndex((i) => {
        return i.craftCode === craft.craftAttrCode
      })

      if (index > -1) {
        ret[index].orderCraftAttrList.push({
          taskFlowProductId: attr.flowProductId,
          taskFlowCraftId: craft.flowProdCraftId,
          taskOrderNo: props.taskOrder,
          remark: craft.craftAttrRemark
        })
        const fromProduct = craft.erpAttrsList
          .filter(
            (i) => i.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_PRODUCT
          )
          .map((i) => JSON.parse(i.flowProductSelectedAttrValue))
          .flat(1)
      
        ret[index].craftInfo.flowProductId.push(...fromProduct)
      ret[index].craftInfo.flowProductId = [...new Set(ret[index].craftInfo.flowProductId)]
      } else {
      
        const fromProduct = craft.erpAttrsList
          .filter(
            (i) => i.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_PRODUCT
          )
          .map((i) => JSON.parse(i.flowProductSelectedAttrValue))
          .flat(1)
          
        ret.push({
          index: taskIndex.value++,
          taskOrderNo: '',
          taskType: 'default',
          craftName: `${craft.craftAttrName}${attr.flowProductAttrName ? '-' + attr.flowProductAttrName : ''}`,
          craftCode: craft.craftAttrCode,
          processInfo: null,
          merchantOrderInfo: null,
          machineInfo: null,
          workshopInfo: null,
          craftInfo: {
            craftName: `${craft.craftAttrName}${attr.flowProductAttrName ? '-' + attr.flowProductAttrName : ''}`,
            craftCode: craft.craftAttrCode,
            flowProductId: fromProduct
          },
          processCode: '',
          processName: '',
          machineCode: '',
          machineName: '',
          workshopCode: '',
          workshopName: '',
          orderExtra: {
            taskOrderNo: '',
            taskOrderStatus: 0,
            taskOrderPlanWaste: 0,
            taskOrderPlanInputCount: props.sourceNeedCount,
            taskOrderPlanOutputCount: props.sourceNeedCount,
            taskOutgoNo: '',
            taskOrderActualAmount: 0
          },
          orderCraftAttrList: [
            {
              taskFlowProductId: attr.flowProductId,
              remark: craft.craftAttrRemark,
              taskFlowCraftId: craft.flowProdCraftId,
              taskOrderNo: props.taskOrder
            }
          ]
        })
      }
    }
  }
  return ret
}

defineExpose({
  validate() {
    return crafts.value.every((craft) => craft.processInfo)
    //&& crafts.value.every((craft) => craft.workshopInfo)
  },
  getState() {
    return {
      tasks: crafts.value,
      typeValue: type.value,
      CTP: selectCTP.value
    }
  },
  getTasks() {
    return crafts.value
  }
})

const { cols, forceUpdate } = useCol(
  // @ts-ignore
  computed(() => [
    {
      type: 'setup',
      fixed: 'left',
      width: 80
    },
    {
      label: '任务标签',
      prop: 'index',
      width: 80,
      fixed: 'left',
      formatter(r, c, v) {
        return `任务${v + 1}`
      }
    },
    {
      label: '任务单号',
      prop: 'taskOrderNo',
      width: 180,
      fixed: 'left',
      render(h, { $index }) {
        return props.orderNormalView.normalArrangeNo + '-' + (+$index + 1)
      }
    },
    {
      label: '工艺',
      prop: 'craftInfo',
      type: 'edit-select',
      width: 180,
      controlProps({ row }) {
        return row.taskType === 'default' || row.taskType === 'flow'
          ? {
              disabled: row.taskType === 'default' || row.taskType === 'flow',
              size: 'default'
            }
          : {
              valueKey: 'craftCode'
            }
      },
      options: ({ row }) => {
        if (row.taskType === 'process') {
          return row.crafts.map((craft) => ({
            label: craft.effectCraftName,
            value: {
              craftName: craft.effectCraftName,
              craftCode: craft.effectCraftCode
            }
          }))
        } else {
          return [
            {
              label: row.craftName,
              value: row.craftInfo
            }
          ]
        }
      },
      onSelect: async ({ row }) => {
        row.craftName = row.craftInfo.craftName
        row.craftCode = row.craftInfo.craftCode
        const [err, res] = await to(
          ArrangeAPI.calcWaste({
            process: row.processCode,
            num: props.sourceNeedCount,
            data: props.widgets.map((widget) => ({
              craft: row.craftCode,
              widget: widget.flowProductId
            }))
          })
        )
        if (!err) {
          row.orderExtra.taskOrderPlanWaste = res.data.waste ?? 0
          setInputCount()
        }
      }
    },
    {
      label: '车间信息',
      prop: 'workshopInfo',
      type: 'edit-select',
      width: 200,
      renderHeader() {
        return (
          <div>
            <span class="text-red-500 mr-1">*</span>车间信息
          </div>
        )
      },
      controlProps: ({ row }) => {
        return {
          clearable: true,
          valueKey: 'factoryWorkshopCode',
          placeholder: row.workshopInfo ? '请先选择工序' : '未找到相关车间',
          size: 'default'
        }
      },
      options: ({ row }) => {
        if (row.taskType === 'flow')
          return [
            {
              label: row.workshopName,
              value: row.workshopInfo
            }
          ]
        if (row.taskType === 'process') {
          const opts = row.workshops.map((workshop) => ({
            label: workshop.factoryWorkshopName,
            value: workshop
          }))
          return opts
        }

        const workshopList = processes.value[row.craftCode]?.find(
          (process) => process && process.craftProcessCode === row.processCode
        )?.workshopList
        if (!workshopList) return []
        return workshopList.map((workshop) => ({
          label: workshop.factoryWorkshopName,
          value: workshop
        }))
      },
      onSelect({ row }) {
        if (!row.workshopInfo) return
        row.workshopName = row.workshopInfo.factoryWorkshopName
        row.workshopCode = row.workshopInfo.factoryWorkshopCode
      }
    },

    {
      label: '纸张类型',
      prop: 'machineType',
      width: 105,
      type: 'edit-select',
      options: computed(() => {
        return configs.value.map((i) => ({
          label: i.globalValue,
          value: i.globalKey
        }))
      }),
      async onSelect({ row }) {
        const [err, res] = await to(
          RequestAPI.getProcessDetailsByCraft({
            machineType: row.machineType,
            craftList: [row.craftCode]
          })
        )
        if (!err) {
          const processDetails = res.data[row.craftCode]
          const opts = processDetails.filter(Boolean).map((process) => ({
            label: process.craftProcessName,
            value: process
          }))
          options.value[row.craftCode] = opts
          processes.value[row.craftCode] = processDetails
          if (opts.length) {
            const defaultProcess = opts[0].value
            setDefaultProcessInfo(row, defaultProcess)
            handleSelectProcess(row)
          } else {
            setDefaultProcessInfo(row, null)
          }

          forceUpdate()
        }
      }
    },
    {
      label: '工序信息',
      prop: 'processInfo',
      type: 'edit-select',
      width: 200,
      renderHeader() {
        return (
          <div>
            <span class="text-red-500 mr-1">*</span>工序信息
          </div>
        )
      },
      controlProps({ row }) {
        return {
          clearable: true,
          valueKey: 'craftProcessCode',
          size: 'default',
          disabled: row.taskType === 'flow' || row.taskType === 'process'
        }
      },
      options: async ({ row }) => {
        if (row.taskType === 'flow' || row.taskType === 'process')
          return [
            {
              label: row.processName,
              value: row.processInfo
            }
          ]
        return options.value[row.craftCode]
      },
      onSelect: async ({ row }) => {
        handleSelectProcess(row)
      }
    },
    {
      label: '外发',
      prop: 'waifa',
      width: 60,
      type: 'edit-checkbox'
    },
    {
      label: '预估产出',
      prop: 'orderExtra.taskOrderPlanOutputCount',
      width: 85
    },
    {
      label: '预估需求',
      prop: 'orderExtra.taskOrderPlanInputCount',
      width: 85
    },
    {
      label: '预估耗损',
      prop: 'orderExtra.taskOrderPlanWaste',
      type: 'edit-input',
      width: 85,
      onInput() {
        setInputCount()
      }
    },
    {
      label: '耗损公式',
      prop: 'orderExtra.taskOrderPlanWasteFormat',
      width: 250
    },

    {
      label: '操作',
      width: 200,
      fixed: 'right',
      type: 'menu-horizontal',
      menus: ({ row, $index }) => {
        const ret = [
          {
            label: '刷新耗损',
            async function({ row }, { setLoading }) {
              setLoading(true)
              await refreshWaste(row)
              setLoading(false)
            }
          },
          {
            label: '修改备注',
            async function({ row }, { setLoading }) {
              setLoading(true)
              await editMark(row)
              setLoading(false)
            }
          }
        ]
        if (
          !props.materials.find(
            (mate) => mate.arrangeNo === `${row.arrangeNo}-${$index + 1}`
          )
        ) {
          ret.push({
            label: '删除',
            function({ row }, { setLoading }) {
              deleteTask(row)
            },
            type: 'danger'
          })
        }

        return ret
      }
    }
  ]),
  {
    id: 'ArrangeTaskTable'
  }
)

function handleDragEnd() {
  setInputCount()
  emit('set-tasks', crafts.value)
}

function getCraftIndex(craft) {
  return crafts.value.findIndex((i) => i.index === craft.index)
}

function deleteTask(row) {
  const index = getCraftIndex(row)
  crafts.value.splice(index, 1)
  setInputCount()
}

function handleConfirm(modelForm) {
  merchantTask.value.merchantOrderInfo = modelForm
  merchantTask.value = null
}

async function handleSelectFlow() {
  if (!type.value) return ElMessage.warning('请先选择加工类型')

  selectFlowOpen.value = true
}

async function handleSelectPagerCut() {
  if (pageCut.value) {
    crafts.value = crafts.value.filter((v) => v !== pageCut.value)
    setInputCount()
    emit('set-tasks', crafts.value)
    pageCut.value = null
    return
  }
  pagerCutLoading.value = true
  const [err, res] = await to(
    RequestAPI.getProcessList({
      page: 1,
      pageSize: 10,
      code: '',
      conditions: '切纸',
      category: [],
      type: ''
    })
  )
  if (err) {
    ElMessage.error('获取切纸工序失败，请稍后重试')
    return (pagerCutLoading.value = false)
  }

  const [item] = res.data.records
  if (!item) {
    ElMessage.error('获取切纸工序失败，请稍后重试')
    return (pagerCutLoading.value = false)
  }
  const [err2, res2] = await to(
    RequestAPI.getProcessDetails({
      code: item.craftProcessCode
    })
  )
  const detail = res2.data
  await handleAddTask(
    [
      {
        taskType: 'process',
        crafts: detail.craftList ?? [],
        machines: detail.machineList ?? [],
        workshops: detail.workshopList ?? [],
        craftName: null,
        craftCode: null,
        craftInfo: null,
        processInfo: {
          ...detail
        },
        machineInfo: null,
        workshopInfo: null,
        processCode: detail.craftProcessCode,
        processName: detail.craftProcessName,
        machineType: detail.relMachineType,
        machineCode: null,
        machineName: null,
        workshopCode: null,
        workshopName: null
      }
    ],
    true
  )
  pagerCutLoading.value = false
}

function CTP() {
  if (selectCTP.value) {
    selectCTP.value = null
    return
  }

  const select = ref(selectCTP.value ?? crafts.value[0])

  const { destroy } = createInstance(
    <qyDialog
      title="选择出版关联工序"
      model-value={true}
      width="600px"
      onCancel={() => destroy()}
      onConfirm={() => {
        selectCTP.value = select.value
        destroy()
      }}
    >
      <ElSelect
        clearable
        value-key="craftCode"
        v-model={select.value}
        class="w-full"
      >
        {crafts.value.map((craft) => {
          return (
            <ElOption
              label={craft.craftName ?? craft.processName}
              value={craft}
            ></ElOption>
          )
        })}
      </ElSelect>
    </qyDialog>
  )
}

function setInputCount() {
  for (let i = crafts.value.length - 1; i >= 0; i--) {
    const craft = crafts.value[i]

    if (i === crafts.value.length - 1) {
      craft.orderExtra.taskOrderPlanOutputCount = props.sourceNeedCount
    }

    craft.orderExtra.taskOrderPlanInputCount =
      +craft.orderExtra.taskOrderPlanWaste +
      +craft.orderExtra.taskOrderPlanOutputCount

    if (i) {
      const preCraft = crafts.value[i - 1]
      preCraft.orderExtra.taskOrderPlanOutputCount =
        craft.orderExtra.taskOrderPlanInputCount
    }
  }
  if (!crafts.value.some((craft) => craft.index === selectCTP.value?.index)) {
    selectCTP.value = null
  }
  emit('set-waste', crafts.value)
}

async function handleSelectProcess(row) {
  if (!row.processInfo) return
  row.processName = row.processInfo.craftProcessName
  row.processCode = row.processInfo.craftProcessCode

  const [err, res] = await to(
    ArrangeAPI.calcWaste({
      process: row.processCode,
      num: props.sourceNeedCount,
      data: props.widgets.map((widget) => ({
        craft: row.craftCode,
        widget: widget.flowProductId
      }))
    })
  )
  if (!err) {
    row.orderExtra.taskOrderPlanWaste = res.data.waste ?? 0
    row.orderExtra.taskOrderPlanWasteFormat = res.data.processWastes
    setInputCount()
  }
}
async function editMark(row) {
  const input = ref(row.orderCraftAttrList[0].remark)
  const inputs = ref(row.orderCraftAttrList.map((val) => val.remark))
  const { destroy } = createInstance(
    <qyDialog
      title="修改工艺备注"
      model-value={true}
      width="600px"
      onCancel={() => destroy()}
      onConfirm={async () => {
        const [err, res] = await to(
          MainAPI.updateProductCraftAttr(
            row.orderCraftAttrList.map((val, index) => {
              return {
                flowProdCraftId: val.taskFlowCraftId,
                craftAttrRemark: inputs.value[index]
              }
            })
          )
        )
        if (!err) {
          ElMessage.success('修改成功')
          row.orderCraftAttrList.forEach((val, index) => {
            val.remark = inputs.value[index]
          })
          destroy()
        }
      }}
    >
      <ElForm>
        {row.orderCraftAttrList.map((val, index) => {
          return (
            <div>
              <ElFormItem label={'旧备注' + (index + 1)}>
                <ElInput modelValue={val.remark} disabled></ElInput>
              </ElFormItem>
              <ElFormItem label={'新备注' + (index + 1)}>
                <ElInput
                  modelValue={inputs.value[index]}
                  onUpdate:modelValue={(val) => {
                    inputs.value[index] = val
                  }}
                ></ElInput>
              </ElFormItem>
            </div>
          )
        })}
        {/* <ElFormItem label="旧备注">
          <ElInput modelValue={row.orderCraftAttrList[0].remark}></ElInput>
        </ElFormItem>
        <ElFormItem label="新备注">
          <ElInput
            modelValue={input.value}
            onUpdate:modelValue={(val) => {
              input.value = val
            }}
          ></ElInput>
        </ElFormItem>
      */}
      </ElForm>
    </qyDialog>
  )
}

async function refreshWaste(row) {
  const [err, res] = await to(
    ArrangeAPI.calcWaste({
      process: row.processCode,
      num: props.sourceNeedCount,
      data: props.widgets.map((widget) => ({
        craft: row.craftCode,
        widget: widget.flowProductId
      }))
    })
  )
  if (!err) {
    row.orderExtra.taskOrderPlanWaste = res.data.waste
    row.orderExtra.taskOrderPlanWasteFormat = res.data.processWastes
    setInputCount()
  }
}

async function handleAddTask(tasks, unshift = false) {
  selectFlowOpen.value = false
  for (const task of tasks) {
    const { workshops, crafts, machines } = task
    task.workshopCode = workshops?.[0]?.factoryWorkshopCode ?? null
    task.workshopInfo = workshops?.[0] ?? null
    task.workshopName = workshops?.[0]?.factoryWorkshopName ?? null
    task.craftCode = crafts?.[0]?.effectCraftCode ?? null
    task.craftInfo = crafts?.[0]
      ? {
          craftName: crafts[0].effectCraftName,
          craftCode: crafts[0].effectCraftCode
        }
      : null
    task.craftName = crafts?.[0]?.effectCraftName ?? null
    task.machineCode = machines?.[0]?.workshopMachineNo ?? null
    task.machineInfo = machines?.[0] ?? null
    task.machineName = machines?.[0]?.workshopMachineName ?? null

    task.orderExtra = {
      taskOrderNo: '',
      taskOrderStatus: 0,
      taskOrderPlanWaste: 0,
      taskOrderPlanWasteFormat: '-',
      taskOrderPlanInputCount: props.sourceNeedCount,
      taskOrderPlanOutputCount: props.sourceNeedCount,
      taskOrderActualAmount: 0
    }
    task.index = taskIndex.value++
    const [err, res] = await to(
      ArrangeAPI.calcWaste({
        process: task.processCode,
        num: props.sourceNeedCount,
        data: props.widgets.map((widget) => ({
          craft: task.craftCode,
          widget: widget.flowProductId
        }))
      })
    )
    if (!err) {
      task.orderExtra.taskOrderPlanWaste = res.data.waste
      task.orderExtra.taskOrderPlanWasteFormat = res.data.processWastes
    }
  }
  crafts.value[unshift ? 'unshift' : 'push'](...tasks)
  setInputCount()
  emit('set-tasks', crafts.value)
}
</script>

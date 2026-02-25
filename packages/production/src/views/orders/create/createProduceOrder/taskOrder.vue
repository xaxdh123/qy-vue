<template>
  <div v-if="!loading">
    <div class="flex justify-between mt-6">
      <span class="font-bold text-xl">配置任务单</span>
      <div>
        <el-popover placement="left" :width="200" trigger="hover">
          <div class="text-white rounded space-y-1">
            <draggable
              :list="crafts"
              item-key="index"
              class="list-group space-y-1"
              ghost-class="ghost"
            >
              <template #item="{ element }">
                <div
                  class="w-full bg-green-500 active:bg-green-400 py-1 px-2 rounded cursor-pointer flex justify-between items-center"
                >
                  <span>
                    {{ `任务${element.index + 1}` }}
                  </span>
                  <span>
                    <el-icon><Sort /></el-icon>
                  </span>
                </div>
              </template>
            </draggable>
          </div>
          <template #reference>
            <el-button type="primary">排序</el-button>
          </template>
        </el-popover>
        <el-button type="primary" @click="handleSelectFlow"
          >添加任务单</el-button
        >
      </div>
    </div>
    <div class="mt-2">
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
    <wf-order
      :typesettings="props.typesettings"
      :open="!!merchantTask"
      :merchant-order="merchantTask?.merchantOrderInfo?.outgoOrderNo"
      :task="merchantTask"
      @confirm="handleConfirm"
      @close="merchantTask = null"
    />
  </div>
  <div v-else>
    <el-skeleton :rows="5" animated />
  </div>
</template>
<script setup lang="tsx">
import { useCol } from '@qiyin/hooks'
import { RequestAPI, ArrangeAPI } from '@api/index'
import { ref, watch, onMounted, computed } from 'vue'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import type { ProduceFlowProductProdVo } from '@api/data-contracts'
import selectFlow from './selectFlow/index.vue'
import type { Task } from '../types'
import { ElTable, ElMessage, ElButton, ElTooltip } from 'element-plus'
import to from 'await-to-js'
import draggable from 'vuedraggable'
import wfOrder from './wfOrder/index.vue'
import { cloneDeep } from 'lodash-es'

type PropTypes = {
  widgets: ProduceFlowProductProdVo[]
  sourceNeedCount: number
  taskOrder: string
  processType: string
  machineType: string
  typesettings: Record<string, any> | null
}
const props = withDefaults(defineProps<PropTypes>(), {
  widgets: () => [],
  sourceNeedCount: 0,
  taskOrder: '',
  processType: '',
  machineType: '',
  typesettings: null
})
const emit = defineEmits(['set-waste'])

const taskIndex = ref(0)
const crafts = ref(getCrafts())
const type = ref()
const processes = ref({})
const selectFlowOpen = ref(false)
const options = ref({})
const loading = ref(true)
const merchantTask = ref(null)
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
  () => props.sourceNeedCount,
  () => {
    crafts.value.at(-1).orderExtra.taskOrderPlanOutputCount =
      props.sourceNeedCount
    setInputCount()
  }
)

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
  
  // 准备所有需要处理的工艺
  const processPromises = crafts.value
    .filter(craft => res.data[craft.craftCode]) // 过滤掉没有数据的工艺
    .map(async (craft) => {
      const opts = res.data[craft.craftCode].filter(Boolean).map((process) => ({
        label: process.craftProcessName,
        value: process
      }))
      
      console.log(craft.craftCode, res.data, opts)
      
      if (opts.length) {
        craft.processInfo = opts[0].value
        craft.processName = craft.processInfo.craftProcessName
        craft.processCode = craft.processInfo.craftProcessCode

        craft.workshopInfo = opts[0].value.workshopList?.[0] ?? null
        craft.workshopName = craft.workshopInfo?.factoryWorkshopName ?? ''
        craft.workshopCode = craft.workshopInfo?.factoryWorkshopCode ?? ''
      }
      
      // 保存选项
      options.value[craft.craftCode] = opts
      
      // 返回需要处理的工艺信息，用于后续并发处理
      return opts.length ? craft : null
    })
  
  // 并发执行所有初始化请求
  const initializedCrafts = await Promise.all(processPromises)
  console.log(initializedCrafts, 12)
  // 并发执行所有工序选择请求
  const selectProcessPromises = initializedCrafts
    .filter(Boolean) // 过滤掉没有选项的工艺
    .map(craft => handleSelectProcess(craft))
  
  await Promise.all(selectProcessPromises)
  
  setInputCount()
  loading.value = false
}

const unwatch = watch(
  () => props.machineType,
  () => {
    if (props.machineType) {
      init()
      // unwatch()
    }
  }
)

function getCrafts() {
  const ret = [] as Task[]

  const allCrafts = props.widgets
    .map((i) => i.erpAttrsList)
    .flat(1)
    .filter((i) => i.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT)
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
          taskOrderNo: props.taskOrder
        })
      } else {
        ret.push({
          index: taskIndex.value++,
          taskOrderNo: '',
          taskType: 'default',
          craftName: `${craft.craftAttrName}-${attr.flowProductAttrName}`,
          craftCode: craft.craftAttrCode,
          processInfo: null,
          merchantOrderInfo: null,
          machineInfo: null,
          workshopInfo: null,
          craftInfo: {
            craftName: `${craft.craftAttrName}-${attr.flowProductAttrName}`,
            craftCode: craft.craftAttrCode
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
    return (
      crafts.value.every((craft) => craft.processInfo)
    )
  },
  getState() {
    return {
      tasks: crafts.value,
      typeValue: type.value
    }
  }
})

const { cols } = useCol(
  // @ts-ignore
  computed(() => [
    {
      label: '任务序号',
      type: 'index',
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
          emit('set-waste', crafts.value)
          setInputCount()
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
      label: '机器信息',
      prop: 'machineInfo',
      width: 200,
      type: 'edit-select',
      // formatter(row, col, value) {
      //   console.log({row, value});

      //   return value ? value : '请先选择工序'
      // },
      controlProps({ row }) {
        return {
          clearable: true,
          valueKey: 'workshopMachineNo',
          placeholder: row.machineInfo ? '请先选择工序' : '无需机器',
          size: 'default',
          disabled:
            !row.processInfo || row.taskType === 'flow' || !row.machineInfo
        }
      },
      options: ({ row }) => {
        if (row.taskType === 'flow')
          return [
            {
              label: row.machineName,
              value: row.machineInfo
            }
          ]
        if (row.taskType === 'process')
          return row.machines.map((machine) => ({
            label: machine.workshopMachineName,
            value: machine
          }))
        const machineList = processes.value[row.craftCode]?.find(
          (process) => process && process.craftProcessCode === row.processCode
        )?.machineList
        if (!machineList) return []
        return machineList.map((machine) => ({
          label: machine.workshopMachineName,
          value: machine
        }))
      },
      onSelect({ row }) {
        if (!row.machineInfo) return
        row.machineName = row.machineInfo.workshopMachineName
        row.machineCode = row.machineInfo.workshopMachineNo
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
          size: 'default',
          disabled: !row.processInfo || !row.workshopInfo || row.taskType === 'flow' ? true : false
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
      label: '外发单',
      prop: 'orderExtra.taskOutgoNo',
      width: 160,
      render(h, { row }) {
        if (row.processInfo?.craftProcessType !== 'TT-WF') {
          return <span>非外发工序</span>
        }
        if (row.merchantOrderInfo)
          return (
            <>
              <ElTooltip effect="dark" content="点击修改">
                <span
                  class="text-green-500 cursor-pointer"
                  onClick={() => (merchantTask.value = row)}
                >
                  {row.merchantOrderInfo.outgoOrderNo}
                </span>
              </ElTooltip>
            </>
          )
        return (
          <ElButton
            text
            type="primary"
            onClick={() => (merchantTask.value = row)}
          >
            添加
          </ElButton>
        )
      }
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
      width: 220
    },

    {
      label: '操作',
      width: 130,
      fixed: 'right',
      render(h, { row }) {
        return (
          <div>
            <ElButton
              type="primary"
              link
              size="small"
              onClick={() => refreshWaste(row)}
            >
              刷新耗损
            </ElButton>
            <ElButton
              type="danger"
              link
              size="small"
              onClick={() => deleteTask(row)}
            >
              删除
            </ElButton>
          </div>
        )
      }
    }
  ])
)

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

function handleSelectFlow() {
  if (!type.value) return ElMessage.warning('请先选择加工类型')

  selectFlowOpen.value = true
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
    emit('set-waste', crafts.value)
  }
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

async function handleAddTask(tasks: Task[]) {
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
  crafts.value.push(...tasks)
  setInputCount()
  emit('set-waste', crafts.value)
}
</script>

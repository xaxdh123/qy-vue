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
    <h3>未找到任务单</h3>
  </div>
  <template v-else>
    <div v-loading="loading">
      <div class="mt-2">
        <el-table row-key="index" ref="tableRef" :data="crafts" border>
          <cols />
        </el-table>
      </div>
      <wf-order
        :typesettings="props.typesettings"
        :open="!!merchantTask"
        :merchant-order="merchantTask?.merchantOrderInfo?.outgoOrderNo"
        :task="merchantTask"
        @confirm="handleConfirm"
        @close="merchantTask = null"
      />
    </div>
  </template>
</template>
<script setup lang="jsx">
import { useCol, useCreateInstance } from '@qiyin/hooks'
import { RequestAPI, ArrangeAPI, TaskAPI } from '@api/index'
import { ref, watch, onMounted, computed } from 'vue'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import selectFlow from './selectFlow/index.vue'
import { ElTable, ElMessage, ElButton, ElTooltip, ElIcon } from 'element-plus'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog'
import wfOrder from './wfOrder/index.vue'
import draggable from 'vuedraggable'
import { timeFormat } from '@qiyin/utils'
import { Sort } from '@element-plus/icons-vue'

const props = defineProps({
  widgets: {
    type: Array,
    default: () => []
  },
  sourceNeedCount: { type: Number, default: 0 },
  taskOrder: { type: String, default: '' },
  processType: { type: String, default: '' },
  machineType: { type: String, default: '' },
  typesettings: { type: Object, default: () => {} },
  types: { type: Array, default: () => [] },
  tasks: { type: Array, default: () => [] }
})

const emit = defineEmits(['set-waste'])
const createInstance = useCreateInstance()

const tableRef = ref()
const taskIndex = ref(0)
const crafts = ref([])
const processes = ref({})
const options = ref({})
const loading = ref(true)
const merchantTask = ref(null)

async function init() {
  loading.value = true
  const res1 = (
    await Promise.all(
      props.tasks.map((task) => {
        return new Promise(async (resolve, reject) => {
          const [err, res] = await to(
            RequestAPI.getProcessDetails({
              code: task.processCode,
              timestamp: Math.random()
            })
          )
          if (!err) {
            resolve(res.data)
          } else {
            resolve(null)
          }
        })
      })
    )
  ).reduce((acc, cur) => {
    return {
      ...acc,
      [cur.craftProcessCode]: cur
    }
  }, {})
  processes.value = res1
  crafts.value = getCrafts()
  // options.value = {}
  // for (const craft of crafts.value) {
  //   let opts = []
  //   if (!res.data[craft.craftCode]) continue
  //   opts = res.data[craft.craftCode].filter(Boolean).map((process) => ({
  //     label: process.craftProcessName,
  //     value: process
  //   }))

  //   if (opts.length) {
  //     craft.processInfo = opts[0].value
  //     craft.processName = craft.processInfo.craftProcessName
  //     craft.processCode = craft.processInfo.craftProcessCode

  //     craft.workshopInfo = opts[0].value.workshopList?.[0] ?? null
  //     craft.workshopName = craft.workshopInfo?.factoryWorkshopName ?? ''
  //     craft.workshopCode = craft.workshopInfo?.factoryWorkshopCode ?? ''
  //     handleSelectProcess(craft)
  //   }
  //   options.value[craft.craftCode] = opts
  // }
  loading.value = false
  forceUpdate()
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
  const ret = props?.tasks?.map((task) => ({
    _raw: task,
    index: taskIndex.value++,
    taskOrderNo: task.taskOrderNo,
    taskType: 'default',
    processType: task.processType,
    processTypeName: task.processTypeName,
    waifa: task.processType === 'TT-WF',
    craftName: task.craftAttrList
      ? task.craftAttrList[0]?.craftVo?.craftAttrName
      : null,
    craftCode: task.craftAttrList
      ? task.craftAttrList[0]?.craftVo?.craftAttrCode
      : null,
    machineList: processes.value[task.processCode]?.machineList ?? null,
    merchantOrderInfo: null,
    machineInfo: task.machineCode
      ? {
          workshopMachineNo: task.machineCode,
          workshopMachineName: task.machineName
        }
      : null,
    workshopInfo: task.workshopCode
      ? {
          workshopCode: task.workshopCode,
          workshopName: task.workshopName
        }
      : processes.value[task.processCode]?.workshopList
        ? {
            workshopCode:
              processes.value[task.processCode]?.workshopList?.[0]
                .factoryWorkshopCode,
            workshopName:
              processes.value[task.processCode]?.workshopList?.[0]
                .factoryWorkshopName
          }
        : null,
    craftInfo: {
      craftName: task.craftAttrList
        ? task.craftAttrList[0]?.craftVo?.craftAttrName
        : null,
      craftCode: task.craftAttrList
        ? task.craftAttrList[0]?.craftVo?.craftAttrCode
        : null
    },
    processInfo: {
      processCode: task.processCode,
      processName: task.processName
    },
    orderExtra: task.orderExtra
  }))
  return ret
}

defineExpose({
  validate() {
    return crafts.value.every((craft) => craft.processInfo)
    //&& crafts.value.every((craft) => craft.workshopInfo)
  },
  getState() {
    return {
      tasks: crafts.value
    }
  },
  setType(type) {
    crafts.value.forEach((i) => {
      i.processType = type
    })
  },
  getSelectionRows() {
    return tableRef.value.getSelectionRows()
  }
})

const { cols, forceUpdate } = useCol(
  computed(() => [
    {
      type: 'selection'
    },
    {
      label: '任务单号',
      prop: 'taskOrderNo',
      width: 160,
      fixed: 'left'
    },
    {
      label: '工艺',
      prop: 'craftInfo.craftName',
      width: 150
    },
    {
      label: '工序信息',
      prop: 'processInfo.processName',
      width: 200,
      renderHeader() {
        return (
          <div>
            <span class="text-red-500 mr-1">*</span>工序信息
          </div>
        )
      }
    },
    {
      label: '外发',
      prop: 'waifa',
      type: 'edit-checkbox',
      width: 57
    },
    {
      label: '机器信息',
      prop: 'machineInfo.workshopMachineName',
      width: 140,
      formatter(row, c, v) {
        return v
          ? v + `(1/${row.machineList?.length ?? 0})`
          : `未排产(0/${row.machineList?.length ?? 0})`
      }
    },
    {
      label: '车间信息',
      prop: 'workshopInfo',
      fixed: 'left',
      type: 'edit-select',
      width: 120,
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
          valueKey: 'workshopCode',
          placeholder: row.workshopInfo ? '请先选择工序' : '未找到相关车间',
          size: 'default'
        }
      },
      options: ({ row }) => {
        const workshopList =
          processes.value[row.processInfo.processCode]?.workshopList
        if (!workshopList) return []
        return workshopList.map((workshop) => ({
          label: workshop.factoryWorkshopName,
          value: {
            workshopName: workshop.factoryWorkshopName,
            workshopCode: workshop.factoryWorkshopCode
          }
        }))
      }
    },
    {
      label: '预估需求',
      prop: 'orderExtra.taskOrderPlanInputCount',
      width: 85
    },
    {
      label: '预估耗时',
      prop: 'orderExtra.taskOrderPlanTime',
      type: 'edit-input',
      width: 105,
      formatter(r, c, v) {
        return v + ' H'
      }
    },

    {
      label: '预估工期',
      prop: 'orderExtra.taskOrderPlanStartTime',
      type: 'edit-date',
      fixed: 'left',
      width: 180,
      formatter: timeFormat,
      date: {
        shortcuts: [
          {
            text: '今天',
            value: new Date()
          },
          {
            text: '明天',
            value: () => {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24)
              return date
            }
          },
          {
            text: '后天',
            value: () => {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 2)
              return date
            }
          },
          {
            text: '三天后',
            value: () => {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 3)
              return date
            }
          },

          {
            text: '四天后',
            value: () => {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 4)
              return date
            }
          },
          {
            text: '五天后',
            value: () => {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 5)
              return date
            }
          },

          {
            text: '六天后',
            value: () => {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 6)
              return date
            }
          },

          {
            text: '一周后',
            value: () => {
              const date = new Date()
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 7)
              return date
            }
          }
        ]
      },
      renderHeader(h) {
        return (
          <span>
            预估工期 <span class="text-red-500">(必填)</span>
          </span>
        )
      },
      onDateChange({ row }) {
        tableRef.value.toggleRowSelection(row, true)
      }
    },
    {
      label: '耗时公式',
      prop: 'orderExtra.taskOrderPlanWasteFormat',
      width: 170
    },

    {
      label: '优先级',
      fixed: 'left',
      prop: 'orderExtra.taskWorkDoFirst'
    },
    {
      label: '操作',
      width: 150,
      fixed: 'right',
      type: 'menu-horizontal',
      menus: [
        {
          label: '刷新耗时',
          async function({ row }, { setLoading }) {
            setLoading(true)
            await refreshTime(row)
            setLoading(false)
          }
        }
      ]
    }
  ])
)

function handleConfirm(modelForm) {
  merchantTask.value.merchantOrderInfo = modelForm
  merchantTask.value = null
}
async function refreshTime(row) {
  const [err, res] = await to(
    ArrangeAPI.calcTimeWaste({
      process: row.processCode,
      num: props.sourceNeedCount,
      data: props.widgets.map((widget) => ({
        craft: row.craftCode,
        widget: widget.flowProductId
      }))
    })
  )
  if (!err) {
    row.orderExtra.taskOrderPlanTime =
      Math.ceil((res.data.time / 60) * 10) / 10 ?? 0
    row.orderExtra.taskOrderPlanWasteFormat = res.data.processWastes
  }
}
</script>

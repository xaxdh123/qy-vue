<template>
  <div class="">
    <div class="flex items-center mb-2">
      <span class="text-lg">待分配任务单</span>
      <div class="ml-2 flex flex-wrap">
        <span
          class="border mr-2 border-solid border-gray-500 px-2 py-1 transition-all mb-1"
          :class="[
            activeTaskOrder.includes(task)
              ? 'bg-gray-500 text-white'
              : 'bg-white text-gray-500'
          ]"
          v-for="task in tasks"
          :key="task.taskOrderNo"
        >
          {{ task.taskOrderNo }}
        </span>
      </div>
    </div>
    <div class="flex justify-stretch">
      <div class="w-6/12">
        <div class="flex justify-center">
          <div
            class="mb-2 text-sm text-center bg-blue-500 text-white px-4 py-1 rounded inline-flex mx-auto items-center justify-center space-x-2"
          >
            <div
              class="icon-[mingcute--factory-line]"
              role="img"
              aria-hidden="true"
            ></div>
            <span> 选择机器 </span>
          </div>
        </div>

        <div v-if="machines.length" class="grid grid-cols-5 gap-x-2 gap-y-2">
          <div
            v-for="machine in machines"
            :key="machine.workshopMachineId"
            @click="
              () => {
                activeMachine = machine
                getList()
              }
            "
            class="pl-4 pr-8 shadow relative overflow-hidden hover:bg-blue-400 hover:border-blue-400 rounded hover:text-white transition-all text-sm flex items-center justify-start h-[80px] border border-solid cursor-pointer"
            :class="[
              activeMachine === machine
                ? 'border-blue-400 text-blue-500'
                : 'border-gray-400 '
            ]"
          >
            <div>{{ machine.workshopMachineName }}</div>
            <div
              v-if="activeMachine === machine"
              class="icon-[mingcute--factory-line] text-6xl absolute -right-2 -bottom-5"
              role="img"
              aria-hidden="true"
            ></div>
          </div>
        </div>

        <div v-else>
          <el-empty :image-size="64"></el-empty>
        </div>
      </div>
      <div class="bg-gray-200 w-[1px] m-4"></div>
      <div class="w-6/12">
        <div class="flex justify-center">
          <div
            class="mb-2 text-sm text-center bg-blue-500 text-white px-4 py-1 rounded inline-flex mx-auto items-center justify-center space-x-2"
          >
            <div class="icon-[uiw--date]" role="img" aria-hidden="true"></div>
            <span> 选择时间 </span>
          </div>
        </div>

        <div v-if="timeList.length" class="grid grid-cols-5 gap-x-2 gap-y-2">
          <div
            v-for="time in timeList"
            :key="time"
            @click="
              () => {
                activeTime = time
                getList()
              }
            "
            class="pl-4 pr-8 shadow relative overflow-hidden text-sm hover:bg-blue-400 rounded hover:border-blue-400 hover:text-white transition-all flex items-center justify-start h-[80px] border border-solid cursor-pointer"
            :class="[
              activeTime === time
                ? 'border-blue-400 text-blue-500 after:content-[√]'
                : 'border-gray-400 '
            ]"
          >
            <div>{{ time }}</div>
            <div
              v-if="activeTime === time"
              class="icon-[uiw--date] text-6xl absolute -right-2 -bottom-5"
              role="img"
              aria-hidden="true"
            ></div>
          </div>
        </div>
        <div v-else>
          <el-empty :image-size="64"></el-empty>
        </div>
      </div>
    </div>
    <el-alert show-icon class="mt-2">
      任务可设置相同优先级，相同优先级车间可同时生产
    </el-alert>
    <div class="flex w-full mt-2" :key>
      <el-table :max-height="600" :data="taskList" row-key="taskOrderNo" border>
        <taskTableCols />
      </el-table>
    </div>
    <div>
      <el-button
        type="primary"
        @click="handleUpdate"
        :loading="loading"
        class="mt-2"
        >提交</el-button
      >
    </div>
  </div>
</template>
<script setup lang="jsx">
import { RequestAPI, TaskAPI } from '@/api/__generated__'
import { Sort } from '@element-plus/icons-vue'
import qyDialog from '@qiyin/components/qyDialog'
import { useCol, useKey } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import to from 'await-to-js'
import clsx from 'clsx'
import dayjs from 'dayjs'
import { ElButton, ElMessage, ElTableColumn } from 'element-plus'
import { uniq } from 'lodash-es'
import draggable from 'vuedraggable'

const emit = defineEmits(['close', 'closeRefresh'])

const props = defineProps({
  tasks: {
    type: Array,
    default: () => []
  },
  open: {
    type: Boolean,
    default: false
  }
})

const tasks = ref(props.tasks)
const loading = ref(false)
const taskList = ref([])
const machines = ref([])
const activeMachine = ref(null)
const activeTime = ref()
const timeList = ref([])
const [key, updateKey] = useKey()

function format(date) {
  return dayjs(new Date(date)).format('YYYY-MM-DD')
}

const activeTaskOrder = computed(() => {
  if (!activeMachine.value) return []
  const processList = activeMachine.value.processList.map(
    (i) => i.craftProcessCode
  )
  return tasks.value.filter(
    (task) =>
      processList.includes(task.processInfo.processCode) &&
      format(task.orderExtra.taskOrderPlanStartTime) === activeTime.value
  )
})

watch(activeMachine, () => {
  if (!activeMachine.value) return
  timeList.value = uniq(
    tasks.value
      .filter((i) =>
        activeMachine.value.processList.some(
          (j) => j.craftProcessCode === i.processInfo.processCode
        )
      )
      .map((i) => format(i.orderExtra.taskOrderPlanStartTime))
  )
  activeTime.value = timeList.value.includes(activeTime.value)
    ? activeTime.value
    : timeList.value[0]
})

// 初始化函数定义
async function init() {
  console.log('init')
  updateKey.value++
  if (!tasks.value.length) {
    timeList.value = []
    machines.value = []
    taskList.value = []
    return
  }
  activeTime.value = tasks.value.length
    ? format(tasks.value[0].orderExtra.taskOrderPlanStartTime)
    : null
  const [err, res] = await to(
    RequestAPI.getMachineByProcess(
      tasks.value.map((task) => task.processInfo.processCode)
    )
  )
  if (!err) {
    machines.value = res.data
    activeMachine.value = res.data[0]
    getList()
  }
}

// 表格列定义
const { cols: taskTableCols } = useCol(
  [
    {
      label: '优先级',
      prop: 'orderExtra.taskWorkDoFirst',
      fixed: 'left',
      group: [
        {
          label: '现',
          width: 85,
          prop: 'orderExtra.newTaskWorkDoFirst',
          type: 'edit-input',
          formatter(r, c, v, $index) {
            return r.orderExtra.newTaskWorkDoFirst
              ? r.orderExtra.newTaskWorkDoFirst
              : $index + 1
          },
          onInput({ row }) {
            taskList.value.sort(
              (a, b) =>
                +a.orderExtra.newTaskWorkDoFirst -
                +b.orderExtra.newTaskWorkDoFirst
            )
            updateKey.value++
          }
        },
        {
          label: '原',
          prop: 'orderExtra.taskWorkDoFirst',
          width: 85
        }
      ]
    },
    {
      type: 'string',
      label: '生产大单号',
      prop: 'flowOrder.flowProduceNo'
    },
    {
      type: 'string',
      label: '三方订单号',
      prop: 'flowOrder.systemOrderNo'
    },
    {
      label: '设计图',
      width: 120,
      type: 'image',
      showOverflowTooltip: false,
      image: {
        formatter(data) {
          console.log(data)
          return data.map((i) => i.designImage)
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      },
      prop: 'flowOrder.designList'
    },
    {
      label: '大版号',
      prop: 'flowOrder.orderExtra.typesettingNo'
    },
    {
      label: '任务单号',
      prop: 'taskOrderNo',
      fixed: 'left',
      render(h, { row }) {
        return (
          <span
            class={clsx(
              activeTaskOrder.value
                .map((i) => i.taskOrderNo)
                .includes(row.taskOrderNo)
                ? 'text-blue-500'
                : 'text-gray-800'
            )}
          >
            {row.taskOrderNo}
          </span>
        )
      }
    },
    {
      label: '计划开始时间',
      prop: 'orderExtra.taskOrderPlanStartTime',
      render(h, { row }) {
        return <span>{YYYYMMDD(row.orderExtra.taskOrderPlanStartTime)}</span>
      }
    },
    {
      label: '加工类型',
      prop: 'processTypeName',
      width: 90,
      align: 'center'
    },
    {
      label: '工序',
      align: 'center',
      fixed: 'left',
      prop: 'processName'
    },
    {
      label: '机器',
      align: 'center',
      prop: 'machineName'
    },
    {
      label: '车间',
      align: 'center',
      prop: 'workshopName'
    },
    {
      label: '任务状态',
      align: 'center',
      prop: 'orderExtra.statusName'
    },
    {
      label: '预估产出数量',
      align: 'center',
      prop: 'orderExtra.taskOrderPlanOutputCount'
    },
    {
      label: '操作',
      type: 'menu-horizontal',
      fixed: 'right',
      menus: [
        {
          label: '上移',
          function({ row }) {
            const index = taskList.value.findIndex((i) => i === row)
            if (index === 0) return
            const [
              {
                orderExtra: { newTaskWorkDoFirst: t1 }
              },
              {
                orderExtra: { newTaskWorkDoFirst: t2 }
              }
            ] = [taskList.value[index - 1], taskList.value[index]]
            ;[taskList.value[index], taskList.value[index - 1]] = [
              taskList.value[index - 1],
              taskList.value[index]
            ]
            taskList.value[index - 1].orderExtra.newTaskWorkDoFirst = t1
            taskList.value[index].orderExtra.newTaskWorkDoFirst = t2
          }
        },
        {
          label: '下移',
          function({ row }) {
            const index = taskList.value.findIndex((i) => i === row)
            if (index === taskList.value.length - 1) return
            const [
              {
                orderExtra: { newTaskWorkDoFirst: t1 }
              },
              {
                orderExtra: { newTaskWorkDoFirst: t2 }
              }
            ] = [taskList.value[index], taskList.value[index + 1]]
            ;[taskList.value[index], taskList.value[index + 1]] = [
              taskList.value[index + 1],
              taskList.value[index]
            ]
            taskList.value[index].orderExtra.newTaskWorkDoFirst = t1
            taskList.value[index + 1].orderExtra.newTaskWorkDoFirst = t2
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    align: 'center'
  }
)

// 初始化数据
tasks.value = props.tasks

await init()

// async function getList() {
//   taskList.value = []
//   const [err, res] = await to(
//     TaskAPI.getList({
//       pageSize: 999,
//       page: 1,
//       notDoFirst: true,
//       taskOrderPlanStartTime: activeTime.value,
//       machineCode: activeMachine.value.workshopMachineNo,
//       notHaveStatus: [26]
//     })
//   )
//   if (!err) {
//     const orders = activeTaskOrder.value.map((i) => i.taskOrderNo)
//     const data = res.data.records
//       .filter((i) => !orders.includes(i.taskOrderNo))
//       .map((i, index) => ({
//         ...i,
//         orderExtra: {
//           ...i.orderExtra,
//           newTaskWorkDoFirst: i.orderExtra.taskWorkDoFirst
//         }
//       }))
//     taskList.value = [
//       ...data,
//       ...activeTaskOrder.value.map((row, index) => {
//         return {
//           ...row._raw,
//           orderExtra: {
//             ...row._raw.orderExtra,
//             taskOrderPlanStartTime: row.orderExtra.taskOrderPlanStartTime,
//             newTaskWorkDoFirst: data.length + index + 1
//           },
//           processCode: row.processInfo.processCode,
//           processName: row.processInfo.processName,
//           machineCode: row.machineInfo?.workshopMachineNo,
//           machineName: row.machineInfo?.workshopMachineName,
//           workshopCode: row.workshopInfo?.workshopCode,
//           workshopName: row.workshopInfo?.workshopName
//         }
//       })
//     ]
//     updateKey()
//   }
// }

async function getList() {
  taskList.value = []
  const [err, res] = await to(
    TaskAPI.getPlanTaskList({
      notDoFirst: true,
      taskOrderPlanStartTime: activeTime.value,
      machineCode: activeMachine.value.workshopMachineNo,
      notHaveStatus: [26]
    })
  )
  if (!err) {
    const orders = activeTaskOrder.value.map((i) => i.taskOrderNo)
    const data = res.data
      .filter((i) => !orders.includes(i.taskOrderNo))
      .map((i, index) => ({
        ...i,
        orderExtra: {
          ...i.orderExtra,
          newTaskWorkDoFirst: i.orderExtra.taskWorkDoFirst
        }
      }))
    taskList.value = [
      ...data,
      ...activeTaskOrder.value.map((row, index) => {
        return {
          ...row._raw,
          flowOrder: {
            designList: []
          },
          orderExtra: {
            ...row._raw.orderExtra,
            taskOrderPlanStartTime: row.orderExtra.taskOrderPlanStartTime,
            newTaskWorkDoFirst: data.length + index + 1
          },
          processCode: row.processInfo.processCode,
          processName: row.processInfo.processName,
          machineCode: row.machineInfo?.workshopMachineNo,
          machineName: row.machineInfo?.workshopMachineName,
          workshopCode: row.workshopInfo?.workshopCode,
          workshopName: row.workshopInfo?.workshopName
        }
      })
    ]
    updateKey()
  }
}

async function handleUpdate() {
  if (!taskList.value) return

  loading.value = true
  const [err, res] = await to(
    TaskAPI.updateTaskBatch(
      taskList.value.map((task, index) => ({
        ...task,
        machineCode: activeMachine.value.workshopMachineNo,
        machineName: activeMachine.value.workshopMachineName,
        orderExtra: {
          ...task.orderExtra,
          taskWorkDoFirst: task.orderExtra.newTaskWorkDoFirst,
          taskOrderPlanStartTime: activeTime.value
        },
        craftAttrList: []
      }))
    )
  )
  if (!err) {
    tasks.value = tasks.value.filter((i) => {
      return !activeTaskOrder.value.includes(i)
    })
    if (!tasks.value.length) {
      emit('closeRefresh')
    }
    await init()
    ElMessage.success('任务排产成功')
  }
  loading.value = false
}
</script>

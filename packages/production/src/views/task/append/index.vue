<template>
  <div
    v-if="!showTaskOrderList"
    class="task-append-container max-w-7xl mx-auto px-4 sm:px-2 lg:px-8"
  >
    <div v-if="taskDetailsLoading">
      <el-card
        class="mt-2 sm:mt-0 shadow-sm hover:shadow-md transition-shadow duration-300"
      >
        <el-skeleton :rows="10" :animated="true" />
      </el-card>
    </div>
    <div v-else-if="details" class="space-y-6">
      <!-- 标题和返回按钮 -->
      <div class="flex items-center">
        <router-link
          :to="{ name: 'TaskOrderList' }"
          class="flex items-center text-gray-600 hover:text-primary-500 transition-colors duration-300"
        >
          <el-icon :size="20" class="mr-2">
            <Back />
          </el-icon>
          <span class="text-2xl font-medium">新增任务单</span>
        </router-link>
      </div>
      <!-- 卡片容器 -->
      <el-card
        class="mt-2 shadow-sm hover:shadow-md transition-shadow duration-300"
      >
        <template #header>
          <div class="flex items-center">
            <el-icon class="mr-2 text-primary-500"><Document /></el-icon>
            <span class="font-medium">任务信息</span>
          </div>
        </template>
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
        >
          <div
            class="grid grid-cols-1 sm:gap-0 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2"
          >
            <el-form-item label="排单号" prop="normalOrderNo" class="form-item">
              <el-input
                v-model="form.normalOrderNo"
                placeholder="请输入排单号"
                class="w-full"
              />
            </el-form-item>
            <el-form-item label="任务单号" prop="taskOrderNo" class="form-item">
              <el-input
                v-model="form.taskOrderNo"
                placeholder="请输入任务单号"
                class="w-full"
              />
            </el-form-item>
            <el-form-item label="任务工序" prop="processName" class="form-item">
              <el-input
                :value="form.processName"
                placeholder="请选择工序"
                readonly
                class="w-full"
              />
            </el-form-item>
            <el-form-item label="任务机器" prop="machine" class="form-item">
              <el-select
                value-key="workshopMachineNo"
                v-model="form.machine"
                placeholder="请选择机器"
                class="w-full"
              >
                <el-option
                  v-for="i in details.machineList ?? []"
                  :key="i.workshopMachineNo"
                  :label="i.workshopMachineName"
                  :value="i"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="任务车间" prop="workshop" class="form-item">
              <el-select
                value-key="factoryWorkshopCode"
                v-model="form.workshop"
                placeholder="请选择车间"
                class="w-full"
              >
                <el-option
                  v-for="i in details.workshopList ?? []"
                  :key="i.factoryWorkshopCode"
                  :label="i.factoryWorkshopName"
                  :value="i"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              label="预估需求数量"
              prop="orderExtra.taskOrderPlanInputCount"
              class="form-item"
            >
              <el-input
                v-model="form.orderExtra.taskOrderPlanInputCount"
                placeholder="请输入预估需求数量"
                class="w-full"
              />
            </el-form-item>
            <el-form-item
              label="预估产出数量"
              prop="orderExtra.taskOrderPlanOutputCount"
              class="form-item"
            >
              <el-input
                v-model="form.orderExtra.taskOrderPlanOutputCount"
                placeholder="请输入预估产出数量"
                class="w-full"
              />
            </el-form-item>
          </div>
        </el-form>
      </el-card>
    </div>
    <!-- 空状态 -->
    <div v-else class="flex flex-col justify-center items-center h-[60vh]">
      <el-empty description="请选择工序" :image-size="200">
        <template #description>
          <p class="text-gray-500 mt-2">请点击下方按钮选择工序</p>
        </template>
        <el-button type="primary" class="mt-4" @click="selectFlowOpen = true">
          选择工序
        </el-button>
      </el-empty>
    </div>
  </div>
  <div v-else>
    <div>当前任务:</div>
    <TaskOrderList :task-order-vo-list="taskOrderVoList" />
  </div>
  <SelectFlow
    :open="selectFlowOpen"
    single
    raw-data
    :fullscreen="isMobile"
    show-tab="process"
    @add="setprocess
      
    "
    @close="selectFlowOpen = false"
  />
</template>
<script setup lang="jsx" name="TaskOrderAppend">
import { RequestAPI, TaskAPI } from '@api/index'
import to from 'await-to-js'
import { isEmpty, timeFormat, YYYYMMDD } from '@qiyin/utils'
import { useRoute, useRouter } from 'vue-router'
import {
  useFormItem,
  useCol,
  useCreateInstance,
  useBottomBar,
  useRefresh,
  useReload,
  useMessage
} from '@qiyin/hooks'
import { ref, computed, reactive } from 'vue'
import { ElButton, ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import useAppStore from '@/store/modules/app'
import SelectFlow from '@/views/flows/createInputOrder/selectFlow/index'
import { useDevice } from '@qiyin/hooks'
import { Back, Document } from '@element-plus/icons-vue'
import TaskOrderList from '@/components/ArrangeOrderDetail/taskOrderList'
import qyDialog from '@qiyin/components/qyDialog'

const router = useRouter()
const selectFlowOpen = ref(false)

const { isMobile } = useDevice()
const createInstance = useCreateInstance()
const refresh = useRefresh()
const message = useMessage()

const loading = ref(false)
const route = useRoute()
const formRef = ref(null)
const btnLoading = ref(false)
const details = ref(null)
const processLoading = ref(false)
const taskDetailsLoading = ref(false)
const showTaskOrderList = ref(false)
const taskOrderVoList = ref(null)

useBottomBar(
  (h) => {
    return (
      <div>
        <ElButton
          type="primary"
          onClick={submitTask}
          loading={btnLoading.value}
          class="w-32"
        >
          提交
        </ElButton>
        <ElButton
          type="success"
          onClick={() => (selectFlowOpen.value = true)}
          disabled={btnLoading.value || processLoading.value}
        >
          重选工序
        </ElButton>
      </div>
    )
  },
  { id: 'TaskOrderAppend' }
)

const form = reactive({
  processCode: '',
  processName: '',
  machine: null,
  workshop: null,
  normalOrderNo: '',
  taskOrderNo: '',
  orderExtra: {
    taskOrderPlanInputCount: 1,
    taskOrderPlanOutputCount: 1
  }
})

// 表单验证规则
const rules = reactive({
  taskOrderNo: [{ required: true, message: '请输入任务单号', trigger: 'blur' }],
  normalOrderNo: [{ required: true, message: '请输入排单号', trigger: 'blur' }],
  machine: [{ required: true, message: '请选择任务机器', trigger: 'change' }],
  workshop: [{ required: true, message: '请选择任务车间', trigger: 'change' }],
  orderExtra: {
    taskOrderPlanInputCount: [
      { required: true, message: '请输入预估需求数量', trigger: 'blur' }
    ],
    taskOrderPlanOutputCount: [
      { required: true, message: '请输入预估产出数量', trigger: 'blur' }
    ]
  }
})
init()
async function init() {
  loading.value = true
  try {
    const { processCode, taskOrderNo, judgeExist } = route.query
    console.log(processCode,777)
    if (processCode) {
      await handleSelect([{ craftProcessCode: processCode }])
      if (judgeExist) {
        getCurrentTaskByUser()
      }
    } else if (taskOrderNo) {
      await getTaskOrderDetails(taskOrderNo)
    } else {
      selectFlowOpen.value = true
    }
  } finally {
    loading.value = false
  }
}

async function getCurrentTaskByUser() {
  const [err, res] = await to(TaskAPI.getCurrentTaskByUser())
  if (err) return

  if (!res.data.taskOrderNo) return

  showTaskOrderList.value = true
  taskOrderVoList.value = [res.data]
}

async function handleSelect([task]) {
  processLoading.value = true
  try {
    details.value = await getProcessDetails(task.craftProcessCode)
    form.processCode = details.value.craftProcessCode
    form.processName = details.value.craftProcessName
    form.normalOrderNo ||= route.query.arrangeOrder
      ? route.query.arrangeOrder
      : `AN${dayjs().format('YYYYMMDD')}0000`
    form.taskOrderNo = `${form.normalOrderNo}-${Math.round(Math.random() * 10000)}`
    form.machine = details.value.machineList?.length
      ? {
          workshopMachineNo: details.value.machineList[0].workshopMachineNo,
          workshopMachineName: details.value.machineList[0].workshopMachineName
        }
      : null
    form.workshop = details.value.workshopList?.length
      ? {
          factoryWorkshopCode:
            details.value.workshopList[0].factoryWorkshopCode,
          factoryWorkshopName: details.value.workshopList[0].factoryWorkshopName
        }
      : null
    selectFlowOpen.value = false
  } finally {
    processLoading.value = false
  }
}

function clearForm() {
  form.taskOrderNo = ''
  form.processCode = ''
  form.processName = ''
  form.machine = null
  form.workshop = null
  form.normalOrderNo = ''
  form.orderExtra.taskOrderPlanInputCount = 1
  form.orderExtra.taskOrderPlanOutputCount = 1
}

async function getProcessDetails(code) {
  const [err, res] = await to(RequestAPI.getProcessDetails({ code }))
  if (!err) {
    return res.data
  }
}

async function getTaskOrderDetails(no) {
  console.log(no,666)
  taskDetailsLoading.value = true
  try {
    const [err, res] = await to(
      TaskAPI.getDetails({
        taskOrderNo: no
      })
    )
    if (!err) {
      const [taskDetail] = res.data.produceTaskOrderVoList
      form.processCode = taskDetail.processCode
      form.processName = taskDetail.processName
      form.normalOrderNo = taskDetail.normalOrderNo
      form.taskOrderNo = `${form.normalOrderNo}-${Math.round(Math.random() * 10000)}`
      form.processType=taskDetail.processType
      form.processTypeName=taskDetail.processTypeName
      form.machine = {
        workshopMachineNo: taskDetail.machineCode,
        workshopMachineName: taskDetail.machineName
      }
      form.workshop = {
        factoryWorkshopCode: taskDetail.workshopCode,
        factoryWorkshopName: taskDetail.workshopName
      }
      form.orderExtra.taskOrderPlanInputCount =
        taskDetail.orderExtra.taskOrderRealInputCount
      form.orderExtra.taskOrderPlanOutputCount =
        taskDetail.orderExtra.taskOrderRealOutputCount
      await handleSelect([{ craftProcessCode: taskDetail.processCode }])
    }
  } finally {
    taskDetailsLoading.value = false
  }
}

// useReload('taskOrderNo', () => {
//   if (!route.query.taskOrderNo) return
//   init()
// })
watch(()=>route.query.taskOrderNo, () => {
  if (!route.query.taskOrderNo) return

  init()
 
})

// useReload('processCode', () => {
//   if (!route.query.processCode) return
//   init()
// })

async function submitTask() {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) {
      return
    }

    btnLoading.value = true
    try {
      const [err, res] = await to(
        TaskAPI.addTask({
          processCode: form.processCode,
          processName: form.processName,
          normalOrderNo: form.normalOrderNo,
          taskOrderNo: form.taskOrderNo,
          workshopCode: form.workshop.factoryWorkshopCode,
          workshopName: form.workshop.factoryWorkshopName,
          machineNo: form.machine.workshopMachineNo,
          machineName: form.machine.workshopMachineName,
          processType: form.processType,
          processTypeName: form.processTypeName,
          orderExtra: {
            taskOrderPlanInputCount: form.orderExtra.taskOrderPlanInputCount,
            taskOrderPlanOutputCount: form.orderExtra.taskOrderPlanOutputCount,
            taskOrderPlanStartTime: new Date()
          }
        })
      )

      if (!err) {
        ElMessage.success('任务单创建成功')
        createInstance((destroy) => (
          <qyDialog
            title="提示"
            width="400px"
            onConfirm={async () => {
              const [err, res] = await to(
                TaskAPI.firstStart({
                  taskOrderNo: form.taskOrderNo
                })
              )
              if (!err) {
                ElMessage.success('任务单开始成功')
                refresh()
              }
              destroy()
            }}
            onCancel={() => {
              refresh()
              destroy()
            }}
          >
            是否开始当前任务单
          </qyDialog>
        ))
      }
    } finally {
      btnLoading.value = false
    }
  })
}
const setprocess =  async (task) => {
  console.log(111)
       router.replace({
         query: {
           ...route.query,
           processCode: task[0].craftProcessCode
         }
       })
       clearForm()
       selectFlowOpen.value = false
      
      setTimeout(() => {
        init()
      }, 100)
      
       
       // await handleSelect(task)
       // form.processCode = details.craftProcessCode
       // form.processName = details.craftProcessName
     }
</script>

<template>
  <div class="sm:px-0">
    <div v-if="!loading">
      <router-link
        :to="{ name: 'TaskOrderList' }"
        class="hover:text-blue-500 transition-colors"
      >
        <el-icon :size="24" style="margin: auto">
          <Back />
        </el-icon>
        <span class="text-3xl ml-2">任务单详情</span>
      </router-link>
      <div v-if="pageStatus === 'detail' || device !== 'mobile'" class="mt-2">
        <div>
          <el-descriptions
            class="margin-top"
            border
            :column="device === 'mobile' ? 1 : 3"
          >
            <el-descriptions-item label="任务单号"
              >{{ taskDetail.taskOrderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间"
              >{{ YYYYMMDD(taskDetail.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="所属排单"
              >{{ taskDetail.normalOrderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="加工类型"
              >{{ taskDetail.processTypeName }}
            </el-descriptions-item>
            <el-descriptions-item label="工序名称"
              >{{ taskDetail.processName }}
            </el-descriptions-item>
            <el-descriptions-item label="机器"
              >{{ taskDetail.machineName }}
            </el-descriptions-item>
            <el-descriptions-item label="车间"
              >{{ taskDetail.workshopName }}
            </el-descriptions-item>
            <el-descriptions-item label="任务状态"
              >{{ taskDetail.orderExtra.statusName }}
            </el-descriptions-item>
            <el-descriptions-item label="任务额外费用"
              >{{
                amountFormatter(
                  taskDetail.orderExtra.taskOrderActualAmount / 100
                )
              }}元
            </el-descriptions-item>
            <el-descriptions-item label="实际产出数量"
              >{{ taskDetail.orderExtra.taskOrderRealOutputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="预估产出数量"
              >{{ taskDetail.orderExtra.taskOrderPlanOutputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="订单真实耗损"
              >{{
                taskDetail.orderExtra.statusName === '已完成'
                  ? (taskDetail.orderExtra.taskOrderRealInputCount
                      ? taskDetail.orderExtra.taskOrderRealInputCount
                      : 0) -
                    (taskDetail.orderExtra.taskOrderRealOutputCount
                      ? taskDetail.orderExtra.taskOrderRealOutputCount
                      : 0)
                  : '任务完成后核算'
              }}
            </el-descriptions-item>
            <el-descriptions-item label="实际物料数量"
              >{{ taskDetail.orderExtra.taskOrderRealInputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="预估需求数量"
              >{{ taskDetail.orderExtra.taskOrderPlanInputCount }}
            </el-descriptions-item>
            <el-descriptions-item label="订单计划耗损"
              >{{
                (taskDetail.orderExtra.taskOrderPlanInputCount
                  ? taskDetail.orderExtra.taskOrderPlanInputCount
                  : 0) -
                (taskDetail.orderExtra.taskOrderPlanOutputCount
                  ? taskDetail.orderExtra.taskOrderPlanOutputCount
                  : 0)
              }}
            </el-descriptions-item>
            <el-descriptions-item label="外发单号"
              >{{ taskDetail.orderExtra.taskOutgoNo }}
            </el-descriptions-item>
            <el-descriptions-item label="二维码">
              <el-popover placement="right" :width="230" trigger="hover">
                <qrcode-vue :value="qrcode" :size="200" level="L" />
                <template #reference>
                  <qrcode-vue :value="qrcode" :size="50" level="L" />
                </template>
              </el-popover>
            </el-descriptions-item>
          </el-descriptions>
        </div>
        <div class="sm:hidden">
          <craft-detail :task-order="taskDetail" />
        </div>
      </div>
      <div v-if="pageStatus === 'detail'">
        <other-detail :details="details" />
      </div>
      <div v-else-if="pageStatus === 'merchant'">
        <merchant-order :details="details" @submit="handleOrderSubmit" />
      </div>
    </div>
    <div v-else>
      <el-skeleton animated :rows="16" />
    </div>
  </div>
</template>
<script setup lang="jsx" name="TaskOrderDetail">
import { TaskAPI, ArrangeAPI } from '@api/index'
import to from 'await-to-js'
// import { timeFormat, amountFormat } from '@/utils/qiyin/table'
import { isEmpty, timeFormat, YYYYMMDD } from '@qiyin/utils'
import { useRoute, useRouter } from 'vue-router'
import { useFormItem, useCol, useCreateInstance, useReload } from '@qiyin/hooks'
import { ref, computed, nextTick } from 'vue'
import { useBottomBar, useConfig } from '@/hooks'
import { TASK_ORDER_STATUS } from '@qiyin/enum'
import { amountFormatter } from '@qiyin/utils'
import QrcodeVue from 'qrcode.vue'
import { ElButton, ElMessage } from 'element-plus'
import craftDetail from './craftDetail.vue'
import otherDetail from './otherDetail.vue'
import tasking from '@/components/WorkshopTask/tasking'
import merchantOrder from './merchantOrder.vue'
import useAppStore from '@/store/modules/app'
import qyDialog from '@qiyin/components/qyDialog'
import { useBreakpoints } from '@vueuse/core'

const router = useRouter()
const device = computed(() => useAppStore().device)
const createInstance = useCreateInstance()

const breakpoints = useBreakpoints({
  tablet: 640,
  laptop: 1024,
  desktop: 1280
})
const isTablet = breakpoints.isGreater('tablet')

const details = ref({})
const taskDetail = ref(null)
const loading = ref(true)
const route = useRoute()
const status = ref()
const qrcode = ref()
const pageStatus = ref('detail')
const file = ref()

const isMerchantOrder = computed(
  () => taskDetail.value?.orderExtra?.taskOutgoNo
)

useBottomBar(
  (h) => {
    return (
      <div class="h-full [&_button]:h-full">
        {status.value === TASK_ORDER_STATUS.TASK_NOT ? (
          <ElButton disabled type="primary" class="w-40 sm:w-full">
            待开始
          </ElButton>
        ) : status.value === TASK_ORDER_STATUS.TASK_WAIT ? (
          <ElButton onClick={startOrder} type="primary" class="w-40 sm:w-full">
            开始任务
          </ElButton>
        ) : status.value === TASK_ORDER_STATUS.TASK_DONE ? (
          <ElButton disabled type="primary" class="w-40 sm:w-full">
            已结束
          </ElButton>
        ) : isMerchantOrder.value ? (
          <ElButton
            type="primary"
            class="w-40 sm:w-full"
            onClick={() =>
              router.push({
                name: 'RecordMerchant',
                query: {
                  merchantOrder: taskDetail.value.orderExtra?.taskOutgoNo
                }
              })
            }
          >
            记录外发工单
          </ElButton>
        ) : (
          <ElButton type="primary" class="w-40 sm:w-full" onClick={processTask}>
            处理任务单
          </ElButton>
        )}
      </div>
    )
  },
  {
    id: 'TaskOrderDetail',
    className:
      'p-[12px] z-50 w-full bg-white bottom-0 fixed sm:h-[100px] md:h-[50px] sm:left-0'
  }
)

function processTask() {
  const { destroy } = createInstance(
    <qyDialog
      show-fullscreen
      layout={false}
      title="处理任务单"
      onCancel={() => destroy()}
    >
      <tasking
        onSuccess={() => {
          init()
          destroy()
        }}
        task-order-no={route.query.order}
      />
    </qyDialog>
  )
}

async function init() {
  let err, res
  loading.value = true
  ;[err, res] = await to(TaskAPI.getDetails({ taskOrderNo: route.query.order }))
  if (!err) {
    details.value = res.data
    taskDetail.value = details.value.produceTaskOrderVoList[0]
    status.value = taskDetail.value.orderExtra.statusCode
  }
  ;[err, res] = await to(
    TaskAPI.qrCodeTaskOrder({
      baseCode: route.query.order
    })
  )
  if (!err) {
    qrcode.value = res.data.url
  }
  loading.value = false
}

async function handleOrderSubmit() {
  pageStatus.value = 'detail'
  await init()
}

async function startOrder() {
  const [err, res] = await to(
    TaskAPI.firstStart({
      taskOrderNo: route.query.order
    })
  )
  if (!err) {
    ElMessage.success('任务单开始成功')
    await init()
  }
}

useReload('order', () => init())
init()
</script>

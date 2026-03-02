<template>
  <div class="relative">
    <div
      class="fixed sm:rounded-sm md:rounded-sm rounded-full top-[100px] right-[28px] pt-[10px] px-4 w-[50vw] bg-blue-50 z-50 border border-solid border-blue-100"
    >
      <el-form v-bind="getFormProps()">
        <div
          class="flex flex-wrap content-start mb-2 justify-between items-end"
        >
          <div class="flex items-end flex-wrap">
            <formItems class="mr-6 w-[160px]" />
            <el-button
              round
              class="ml-[50px] sm:ml-0"
              type="primary"
              plain
              :icon="Search"
              @click="init"
              >查找</el-button
            >

            <el-button type="warning" @click="updateTasks" round
              >任务批量排产</el-button
            >
          </div>
        </div>
      </el-form>
    </div>
    <div class="p-2 text-2xl">任务单排产</div>
    <div v-if="!loading">
      <Order
        v-for="arrangeOrder in arrangeOrders.filter(
          (i) => i.taskOrderVoList?.length
        )"
        :key="arrangeOrder.normalArrangeNo"
        :arrangeOrder="arrangeOrder"
        :types="types"
        ref="orderRef"
      ></Order>
    </div>
    <div v-else>
      <el-skeleton :rows="15" animated></el-skeleton>
    </div>
  </div>
</template>

<script setup lang="jsx" name="CreateInputOrder">
import { ArrangeAPI, RequestAPI } from '@/api/__generated__'
import {
  useBottomBar,
  useCreateInstance,
  useFormItem,
  useRefresh,
  useReload
} from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import to from 'await-to-js'
import Order from './order'
import { useRoute, useRouter } from 'vue-router'
import SelectWidget from '@/views/index/selectOrder'
import { useConfig } from '@/hooks'
import { onMounted, provide } from 'vue'
import {
  ElButton,
  ElIcon,
  ElMessage,
  ElMessageBox,
  ElSkeleton
} from 'element-plus'
import afterSubmit from '@/hooks/afterSubmit'
import batchUpdateTask from './batchUpdateTask'
import { Search } from '@element-plus/icons-vue'
import { nextTick } from 'vue'
import { Suspense } from 'vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const arrangeOrders = ref([])
const types = ref([])
const orderRef = ref()
const tasks = ref([])
const batchDialog = ref(false)

const { mapping, configs, getConfig } = useConfig(10)
provide('configs', configs)
const refresh = useRefresh()
const useSubmit = afterSubmit()

const { formItems, modelForm, reset, formItem, getFormProps } = useFormItem(
  [
    {
      type: 'string',
      label: '工序:',
      key: 'processName'
    },
    {
      label: '车间:',
      key: 'workshopName'
    },
    {
      label: '机器:',
      key: 'machineName'
    },
    {
      label: '状态:',
      key: 'statusCode',
      type: 'select',
      value: [23],
      props: {
        clearable: true,
        multiple: true,
        collapseTags: true,
        collapseTagsTooltip: true,
        maxCollapseTags: 1,
        onChange() {
          init()
        }
      },
      options: [
        {
          label: '等待物料',
          value: 22
        },
        {
          label: '待开始',
          value: 23
        },
        {
          label: '生产中',
          value: 24
        },
        {
          label: '部分产出',
          value: 25
        },
        {
          label: '已完成',
          value: 26
        }
      ]
    }
  ],
  { syncQuery: true, compact: true }
)

const createInstance = useCreateInstance()
const { setHeight, show, renderingBottomBar, closeLayer } = useBottomBar(
  () => {
    return computed(() => {
      const bar = (
        <div class="flex">
          <ElButton
            loading={submitLoading.value}
            type="primary"
            onClick={() => submitOrder(false)}
          >
            保存
          </ElButton>
          <ElButton
            loading={submitLoading.value}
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

      const dialog = batchDialog.value ? (
        <div class="mb-4">
          <Suspense onFallback={() => <ElSkeleton rows={3} animated />}>
            <batchUpdateTask
              tasks={tasks.value}
              onClose={() => {
                batchDialog.value = false
              }}
              onCloseRefresh={() => {
                batchDialog.value = false
                closeLayer('dialog')
                refresh()
              }}
            />
          </Suspense>
        </div>
      ) : null

      return dialog ? [bar, dialog] : [bar]
    })
  },
  { id: 'CreateInputOrder' }
)

async function updateTasks() {
  const t = orderRef.value
    .map((i) => i.getSelectionRows())
    .filter((i) => i.length)
    .flat(1)

  if (!t.length) return ElMessage.error('请先选中任务单')
  if (t.some((i) => !i.orderExtra.taskOrderPlanStartTime)) {
    return ElMessage.error('请选择选中任务单预估工期')
  }

  if (t.some((i) => !i.workshopInfo)) {
    return ElMessage.error('请选择选中任务单车间信息')
  }

  if (t.some((i) => !i.machineList?.length)) {
    return ElMessage.error('请先配置选中任务单的工序的机器')
  }
  tasks.value = t
  batchDialog.value = true

  setTimeout(() => {
    setHeight(Math.floor(window.innerHeight * 0.8))
  })
}

onMounted(() => {
  if (!route.query.order && !route.query.arrangeOrder) {
    setSelectWidget()
  } else {
    renderingBottomBar()
  }
})

init()
async function init() {
  if (
    !modelForm.machineName &&
    !modelForm.processName &&
    !modelForm?.statusCode?.length &&
    !modelForm.workshopName
  ) {
    loading.value = true
    return
  }
  if (!route.query.order && !route.query.arrangeOrder) return

  loading.value = true
  getConfig()
  let err, res
  if (route.query.order) {
    ;[err, res] = await to(
      ArrangeAPI.getNormalByFlowList({
        flowNo: route.query.order.split(','),
        ...modelForm
      })
    )
    if (!err) {
      arrangeOrders.value = res.data
    }
  } else {
    ;[err, res] = await to(
      ArrangeAPI.getDetails({
        normalArrangeNo: route.query.arrangeOrder
      })
    )
    if (!err) {
      arrangeOrders.value = res.data.arrangeOrderNormalVoList
    }
  }

  ;[err, res] = await to(RequestAPI.getAllTypeList())
  if (!err) {
    types.value = res.data
  }
  console.log(err, res)

  loading.value = false
}

function setSelectWidget() {
  const { destroy } = createInstance(
    <SelectWidget
      onAdd={(rows) => {
        router.push({
          name: 'CreateInputOrder',
          query: {
            order: rows.map((i) => i.flowProduceNo).join(',')
          }
        })
        destroy()
      }}
    />
  )
}

function getBody(form, tasks) {
  const body = {
    normalArrangeNo: form.orderNo,
    normalArrangeName: form.orderName,
    normalMachineType: form.machineType,
    normalArrangeRemark: form.remark,
    normalArrangeType: form.type,
    taskOrderList: tasks.map((task, index) => {
      return {
        taskOrderNo: task.taskOrderNo,
        processCode: task.processInfo.craftProcessCode,
        processName: task.processInfo.craftProcessName,
        machineCode: task.machineInfo?.workshopMachineNo,
        machineName: task.machineInfo?.workshopMachineName,
        workshopCode: task.workshopInfo?.workshopCode,
        workshopName: task.workshopInfo?.workshopName,
        processType: task.waifa ? 'TT-WF' : form.type,
        orderExtra: {
          ...task.orderExtra,
          taskWorkDoFirst: index + 1
        }
      }
    })
  }
  return body
}

async function submitOrder(shouldContinue) {
  const body = orderRef.value.map((i) => {
    const { form, tasks } = i.getParams()
    return getBody(form, tasks)
  })
  submitLoading.value = true
  const [err, res] = await to(ArrangeAPI.updateOrderNormalBatch(body))
  submitLoading.value = false
  if (!err) {
    ElMessage.success('更新成功')
    const waifaOrders = body.filter((i) =>
      i.taskOrderList.some((j) => j.processType === 'TT-WF')
    )
    if (waifaOrders.length) {
      ElMessageBox.confirm('是否前往创建外发单?', '提醒', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          router.push({
            name: 'CreateOutgoOrder',
            query: {
              orders: waifaOrders.map((i) => i.normalArrangeNo).join(',')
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

useReload('order', () => {
  init()
})
</script>

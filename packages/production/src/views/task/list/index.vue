<template>
  <div>
    <div v-compute>
      <el-form label-position="top" size="small" v-bind="getFormProps()">
        <div class="flex">
          <form-item
            class="mr-2"
            prop="flowProduceNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="systemOrderNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="typesetNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="processName"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="processType"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="workshopName"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="statusCode"
            @keydown.enter="handleFilter()"
          />

          <form-item
            class="mr-2"
            prop="taskOrderNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="taskOutgoNo"
            @keydown.enter="handleFilter()"
          />
          <form-item
            class="mr-2"
            prop="orderTime"
            @keydown.enter="handleFilter()"
          />

          <div class="mt-6 inline-flex">
            <el-button type="primary" @click="handleFilter" class="!mr-0"
              >查询
            </el-button>
            <el-button @click="resetQuery" class="!ml-1">重置</el-button>
          </div>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-between space-x-2">
      <div class="flex flex-wrap"></div>
    </div>
    <wrapper>
      <el-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="flowProduceNo"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        :row-style="columnStyle"
        height="100%"
        border
      >
        <cols />
        <el-table-column fixed="right" label="操作" width="200">
          <template #default="{ row }">
            <!-- <el-button
              v-if="row.orderExtra.statusCode === 'TASK_NOT'"
              type="info"
              link
              disabled
              v-hasPermi="['production:task:begin']"
            >
              开始
            </el-button> -->
            <span v-if="row.processType === 'TT-WF'">
              <el-button
                v-if="
                  row.orderExtra?.taskOutgoNo &&
                  row.orderExtra.statusName !== '已完成'
                "
                type="primary"
                size="small"
                @click="
                  () => {
                    router.push({
                      name: 'RecordMerchant',
                      query: { merchantOrder: row.orderExtra?.taskOutgoNo }
                    })
                  }
                "
                v-hasPermi="['production:task:out']"
              >
                处理外发
              </el-button>
              <el-button
                v-else-if="row.orderExtra.statusName !== '已完成'"
                type="success"
                size="small"
                @click="
                  () => {
                    router.push({
                      name: 'CreateOutgoOrder',
                      query: { orders: row.normalOrderNo }
                    })
                  }
                "
                v-hasPermi="['production:task:out']"
              >
                新建外发
              </el-button>
            </span>

            <el-button
              v-else-if="
                row.orderExtra.statusCode === 'TASK_WAIT' ||
                row.orderExtra.statusCode === 'TASK_NOT'
              "
              type="success"
              size="small"
              @click="begin(row)"
              v-hasPermi="['production:task:begin']"
            >
              开始
            </el-button>

            <el-button
              v-else-if="
                ['TASK_ING', 'TASK_PART'].indexOf(row.orderExtra.statusCode) >
                -1
              "
              type="primary"
              size="small"
              @click="processTask(row)"
              v-hasPermi="['production:task:note']"
            >
              录单
            </el-button>
            <el-button
              v-if="row.orderExtra.statusCode === 'TASK_DONE'"
              type="info"
              link
              disabled
              v-hasPermi="['production:task:end']"
            >
              结束
            </el-button>
            <el-button
              type="primary"
              link
              @click="
                router.push({
                  name: 'TaskOrderAppend',
                  query: {
                    taskOrderNo: row.taskOrderNo
                  }
                })
              "
            >
              复制
            </el-button>
            <TypesetPreviewPrint
             :get-data='() => row.normalOrderNo'></TypesetPreviewPrint>
          </template>
        </el-table-column>
      </el-table>
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />
  </div>
</template>
<script setup lang="jsx" name="TaskOrderList">
import { useCol, useCreateInstance, useFormItem, useHeight } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { isEmpty, timeFormat, getSystem } from '@qiyin/utils'
import TypesetPreviewPrint from '@/components/Produce/typesetPreviewPrint/index.vue'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  LEFT_CHECK_CHANGE_EVENT,
  ElOption,
  ElSelect
} from 'element-plus'
import { ArrangeAPI, TaskAPI, RequestAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { ref, reactive, getCurrentInstance, computed } from 'vue'
import { useRouter } from 'vue-router'
import to from 'await-to-js'
import tasking from '@/components/WorkshopTask/tasking'
import { TASK_ORDER_STATUS } from '@qiyin/enum'
import { YYYYMMDD, amountFormatter } from '@qiyin/utils'
import qyDialog from '@qiyin/components/qyDialog'

const loadingOption = ref(false)
const typeOptions = ref([])
const shopOptions = ref([])
const processOptions = ref([])
const taskOrderStatusOptions = ref([])
const same = ref(null)
const tagColor = ref(true)
const router = useRouter()
const route = useRoute()
const details = ref({})
const file = ref()
const orders = ref([])
const total = ref(0)
const tableRef = ref(null)
const applyFilter = ref(true)

const createInstance = useCreateInstance()
const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(TaskAPI.getList)
const { formItems, modelForm, reset, formItem, getFormProps } = useFormItem(
  [
    {
      type: 'string',
      label: '任务单号:',
      key: 'taskOrderNo'
    },
    {
      type: 'string',
      label: '外发单号:',
      key: 'taskOutgoNo'
    },
    {
      type: 'string',
      label: '大单号:',
      key: 'flowProduceNo'
    },
    {
      type: 'string',
      label: '三方单号:',
      key: 'systemOrderNo'
    },
    {
      type: 'string',
      label: '大版号:',
      key: 'typesetNo'
    },
    {
      label: '工序:',
      key: 'processName',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.processName}
            onUpdate:modelValue={(value) => {
              modelForm.processName = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
            onClick={() => remoteProcessMethod()}
          >
            {processOptions.value.map((i) => {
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
      label: '加工类型:',
      key: 'processType',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.processType}
            onUpdate:modelValue={(value) => {
              modelForm.processType = value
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
      label: '车间:',
      key: 'workshopName',
      render(h, { modelForm }) {
        return (
          <ElSelect
            modelValue={modelForm.workshopName}
            onUpdate:modelValue={(value) => {
              modelForm.workshopName = value
            }}
            placeholder="请选择"
            class="w-full"
            clearable
            filterable
            onClick={() => remoteShopMethod()}
          >
            {shopOptions.value.map((i) => {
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
      label: '状态:',
      key: 'statusCode',
      type: 'select',
      props: {
        multiple: true,
        collapseTags: true,
        clearable: true,
        filterable: true
      },
      options: computed(() => taskOrderStatusOptions.value)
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
  { syncQuery: true, compact: true }
)

const { cols } = useCol(
  [
    {
      type: 'setup',
      fixed: 'left'
    },
    {
      type: 'selection',
      reserveSelection: true
    },

    {
      label: '任务单号',
      prop: 'taskOrderNo',
      fixed: 'left',
      width: 180,
      copy: true,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'TaskOrderDetail',
                query: { order: row.taskOrderNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.taskOrderNo}
            </router-link>
          </div>
        )
      }
    },
    {
      label: '版号',
      prop: 'typesetNo',
      width: 180
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '计划完成时间',
      prop: 'taskOrderPlanStartTime',
      with: 180,
      formatter: timeFormat
    },
    {
      label: '实际完成时间',
      prop: 'orderExtra.taskOrderActualEndTime',
      with: 180,
      formatter: timeFormat
    },
    {
      label: '所属排单',
      width: 180,
      copy: true,
      prop: 'normalOrderNo',
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'ArrangeOrderDetail',
                query: { normalArrangeNo: row.normalOrderNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.normalOrderNo}
            </router-link>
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
                )}process/process/processcate/ProcesscateDetail?arrangeTypeCode=${
                  row.processType
                }`
              )
            }}
          >
            {row.processTypeName}
          </div>
        )
      }
    },
    {
      label: '工序',
      align: 'center',
      width: 120,
      fixed: 'left',
      render(h, { row }) {
        return (
          <div
            class="text-blue-600 underline cursor-pointer"
            onClick={() => {
              open(
                `${getSystem(
                  'foundation'
                )}produce/process/processDetail?craftProcessCode=${
                  row.processCode
                }`
              )
            }}
          >
            {row.processName}
          </div>
        )
      }
    },
    {
      label: '机器',
      align: 'center',
      width: 120,
      render(h, { row }) {
        return (
          <div
            class="text-blue-600 underline cursor-pointer"
            onClick={() => {
              open(
                `${getSystem(
                  'foundation'
                )}process/machine/machineDetail?workshopMachineCode=${
                  row.machineCode
                }`
              )
            }}
          >
            {row.machineName}
          </div>
        )
      }
    },
    {
      label: '车间',
      align: 'center',
      width: 120,
      render(h, { row }) {
        return (
          <div
            class="text-blue-600 underline cursor-pointer"
            onClick={() => {
              open(
                `${getSystem(
                  'foundation'
                )}process/workshop/workshopDetail?factoryWorkshopCode=${
                  row.workshopCode
                }`
              )
            }}
          >
            {row.workshopName}
          </div>
        )
      }
    },

    {
      label: '任务状态',
      align: 'center',
      width: 120,
      prop: 'orderExtra.statusName'
    },
    {
      label: '预估产出数量',
      align: 'center',
      width: 120,
      prop: 'orderExtra.taskOrderPlanOutputCount'
    },
    {
      label: '实际产出数量',
      align: 'center',
      width: 120,
      prop: 'orderExtra.taskOrderRealOutputCount'
    },
    {
      label: '预估需求数量',
      align: 'center',
      width: 120,
      prop: 'orderExtra.taskOrderPlanInputCount'
    },
    {
      label: '实际物料数量',
      align: 'center',
      width: 120,
      prop: 'orderExtra.taskOrderRealInputCount'
    },
    {
      label: '任务额外费用',
      align: 'center',
      width: 120,
      prop: 'orderExtra.taskOrderActualAmount',
      render(h, { row }) {
        return <div>{amountFormatter(row.orderExtra.taskOrderActualAmount / 100)}</div>
      }
    },
    {
      label: '外发单号',
      width: 180,
      copy: true,
      render(h, { row }) {
        return (
          <div>
            <router-link
              to={{
                name: 'OutgoMerchantOrderEdit',
                query: { order: row.orderExtra.taskOutgoNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.orderExtra.taskOutgoNo}
            </router-link>
          </div>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'taskOrderList2'
  }
)

function columnStyle(col) {
  return {
    background: col.row.background
  }
}

// 远程搜索工序
async function remoteProcessMethod() {
  // 工序
  const process = await TaskAPI.getTaskProcess()
  processOptions.value = process.data.map((val) => ({
    value: val,
    label: val
  }))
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

// 远程搜索车间
async function remoteShopMethod() {
  // 车间
  const shop = await TaskAPI.getTaskWorkshop()
  shopOptions.value = shop.data.map((val) => ({
    value: val,
    label: val
  }))
}

// 远程搜索状态
async function remoteStatusMethod() {
  // 状态
  const status = await TaskAPI.getTaskStatus()
  console.log(status)
  taskOrderStatusOptions.value = status.data.map((val) => ({
    value: val.code,
    label: val.value
  }))
}

const query = reactive({
  page: 1,
  pageSize: 20
})

function processTask(row) {
  const { destroy } = createInstance(
    <qyDialog
      show-fullscreen
      layout={false}
      title="处理任务单"
      onCancel={() => destroy()}
    >
      <tasking
        onSuccess={() => {
          handleQuery()
          destroy()
        }}
        task-order-no={row.taskOrderNo}
      />
    </qyDialog>
  )
}

async function begin(row) {
  ElMessageBox.confirm(
    '确定开始该任务单【' + row.taskOrderNo + '】吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    const res = await TaskAPI.firstStart({
      taskOrderNo: row.taskOrderNo
    })
    if (res.code === 200) {
      ElMessage.success('任务单开始成功')
      handleQuery()
    }
  })
}

async function handleQuery(pagination) {
  same.value = null
  tagColor.value = true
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
    orders.value = res.data.records

    // 设置颜色参数
    for (const item in orders.value) {
      const black = '#fafafa'
      const fff = '#ffffff'
      if (same.value !== null) {
        if (same.value === orders.value[item].normalOrderNo) {
          if (tagColor.value) {
            orders.value[item].background = fff
          } else {
            orders.value[item].background = black
          }
        } else {
          same.value = orders.value[item].normalOrderNo
          tagColor.value = !tagColor.value
          if (tagColor.value) {
            orders.value[item].background = fff
          } else {
            orders.value[item].background = black
          }
        }
      } else {
        same.value = orders.value[item].normalOrderNo
        orders.value[item].background = fff
      }
    }

    total.value = res.data.total
  }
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

function init() {
  remoteStatusMethod()
  if (route.query?.code) {
    applyFilter.value = true
    modelForm.statusCode = route.query?.code
    delete route.query?.code
  }
}
init()
handleQuery()
</script>

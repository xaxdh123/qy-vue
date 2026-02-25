<template>
  <div
    ref="dragRef"
    class="fixed z-[500000] p-4 rounded-lg cursor-move border border-gray-200"
    :style="style"
  >
    <el-button
      type="primary"
      class="shadow-lg hover:shadow-xl transition-all duration-300"
      @click="dialogVisible = true"
      size="large"
      round
    >
      <div class="icon-[websymbol--search]" role="img" aria-hidden="true"></div>
      <span class="text-lg font-medium ml-2">预览</span>
    </el-button>
  </div>

  <qy-dialog
    v-model="dialogVisible"
    :fullscreen="isMobile"
    title="预览"
    width="60%"
    class="task-dialog"
    layout="cancel"
  >
    <el-form :model="form" label-width="120px" class="px-4">
      <div class="flex gap-6 mb-8 sm:gap-0 sm:flex-col">
        <div class="flex-1">
          <el-form-item label="三方订单号">
            <el-input
              v-model="form.orderNo"
              placeholder="请输入三方订单号"
              clearable
              size="large"
            >
              <template #suffix>
                <div
                  class="icon-[tabler--scan]"
                  role="img"
                  aria-hidden="true"
                  @click="handleScan('orderNo')"
                ></div>
              </template>
            </el-input>
          </el-form-item>
        </div>
        <div class="flex-1">
          <el-form-item label="大版号">
            <el-input
              v-model="form.typesetNo"
              placeholder="请输入大版号"
              clearable
              size="large"
            >
              <template #suffix>
                <div
                  class="icon-[tabler--scan]"
                  role="img"
                  aria-hidden="true"
                  @click="handleScan('typesetNo')"
                ></div>
              </template>
            </el-input>
          </el-form-item>
        </div>
      </div>
    </el-form>

    <div class="flex gap-4 mb-6 px-4">
      <el-button
        type="primary"
        :loading="isLoading"
        @click="handleOrderPreview"
        size="large"
        class="flex-1"
      >
        订单预览
      </el-button>
      <el-button
        type="primary"
        :loading="isLoading"
        @click="handleWorkOrderPreview"
        size="large"
        class="flex-1"
      >
        工单预览
      </el-button>
    </div>

    <div class="px-4" v-if="!isLoading">
      <el-table
        v-loading="isLoading"
        :data="tableData"
        border
        style="width: 100%"
        class="mb-6 rounded-lg overflow-hidden shadow-sm"
        v-if="showing === 'order'"
        :header-cell-style="{ backgroundColor: '#f8fafc' }"
      >
        <cols />
      </el-table>

      <el-table
        v-loading="isLoading"
        :data="tableData"
        border
        row-key="normalArrangeNo"
        style="width: 100%"
        class="mb-6 rounded-lg overflow-hidden shadow-sm"
        v-if="showing === 'workOrder'"
        @selection-change="handleSelectionChange"
        :header-cell-style="{ backgroundColor: '#f8fafc' }"
      >
        <workOrderCols />
      </el-table>

      <el-table
        v-loading="isLoading"
        :data="tableData"
        border
        style="width: 100%"
        class="mb-6 rounded-lg overflow-hidden shadow-sm"
        v-if="showing === 'progress'"
        :header-cell-style="{ backgroundColor: '#f8fafc' }"
      >
        <el-table-column prop="progress" label="进度" />
      </el-table>
    </div>
    <template #footer="{ layouts }">
      <el-button
        type="primary"
        :disabled="!tableData.length"
        @click="handlePrintPreview"
      >
        预览/打印
      </el-button>
      <component :is="layouts.CancelButton" />
    </template>
  </qy-dialog>
</template>

<script setup lang="jsx">
import { ref, reactive, computed } from 'vue'
import { useDraggable } from '@vueuse/core'
import { ProduceAPI, ArrangeAPI, TaskAPI } from '@api/index'
import { ElMessage, ElButton } from 'element-plus'
import { useCol, useDevice } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { useCreateInstance } from '@qiyin/hooks'
import { useRouter } from 'vue-router'
import { timeFormat ,getSystem} from '@qiyin/utils'
import Source from './source'
import tablePrintLand from '@/views/produce/list/tablePrintLand.vue'
import to from 'await-to-js'
import * as ww from '@wecom/jssdk'
import Tasking from '@/components/WorkshopTask/tasking'
import schedule from '@/views/produce/list/schedule.vue'

const dialogVisible = ref(false)
const dragRef = ref()
const isLoading = ref(false)
const createInstance = useCreateInstance()
const printRef = ref()
const printLoading = ref(false)
const router = useRouter()
// 初始位置 - 右下角
const x = ref(window.innerWidth - 150)
const y = ref(window.innerHeight - 100)

// 使用 VueUse 的 useDraggable 实现拖拽
const { style } = useDraggable(dragRef, {
  initialValue: { x: x.value, y: y.value }
})

const { isMobile, notMobile } = useDevice()

const form = reactive({
  orderNo: '',
  typesetNo: ''
})

const tableData = ref([])

// 在 setup 中添加选中状态
const selectedRows = ref([])

const { cols: workOrderCols } = useCol([
  {
    type: 'selection',
    width: 50,
    fixed: 'left'
  },
  {
    label: '排单号',
    prop: 'normalArrangeNo',
    fixed: 'left',
    render(h, { row }) {
      return (
        <div>
          <router-link
            to={{
              name: 'ArrangeOrderDetail',
              query: { normalArrangeNo: row.normalArrangeNo }
            }}
            onClick={() => {
              dialogVisible.value = false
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
    fixed: 'left',
    prop: 'normalArrangeName'
  },
  {
    label: '创建时间',
    prop: 'createTime',
    formatter: timeFormat
  },
  {
    label: '大版号',
    prop: 'typesettingNo',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <router-link
            to={{
              name: 'ArrangeOrderDetail',
              query: { normalArrangeNo: row.normalArrangeNo }
            }}
            onClick={() => {
              dialogVisible.value = false
            }}
            class="text-blue-600 underline cursor-pointer"
          >
            {row.typesettingNo}
          </router-link>
        </div>
      )
    }
  },
  {
    label: '产出',
    prop: 'output',
    render(h, { row }) {
      return (
        <span>
          {row.normalArrangeRealOutputCount ?? '-'} /
          {row.normalArrangePlanOutputCount ?? '-'}
        </span>
      )
    }
  },
  {
    label: '操作',
    width: 90,
    type: 'menu-horizontal',
    menus: [
      {
        label: '完成',
        async function({ row }) {
          const taskingRef = ref()
          const loading = ref(false)
          const { destroy } = createInstance(
            <qyDialog
              title={`任务报工-${row.normalArrangeNo}-1`}
              width={720}
              showFullscreen
              model-value={true}
              confirmProps={computed(() => ({
                loading: loading.value
              }))}
              onConfirm={async () => {
                let err, res
                loading.value = true
                ;[err, res] = await to(taskingRef.value.validate())
                if (err) return ElMessage.error(err.message)
                const form = await taskingRef.value.getBody()
                ;[err, res] = await to(
                  TaskAPI.saveTaskOrderRecordByNormal({
                    [row.normalArrangeNo]: form
                  })
                )
                if (!err) {
                  ElMessage.success('操作成功')
                  handleWorkOrderPreview()
                  destroy()
                }
                loading.value = false
              }}
              onCancel={() => destroy()}
            >
              <Tasking
                ref={(el) => (taskingRef.value = el)}
                showSubmit={false}
                taskOrderNo={`${row.normalArrangeNo}-1`}
              />
            </qyDialog>
          )
        }
      }
    ]
  }
])

const { cols } = useCol([
  {
    label: '订单号',
    prop: 'systemOrderNo',
    width: 150
  },
  {
    label: '大单号',
    prop: 'flowProduceNo',
    width: 150
  },
  {
    label: '设计图',
    width: 120,
    type: 'image',
    prop: 'designList',
    image: {
      formatter(data) {
        return data.map((i) => i.designImage)
      },
      size: 64,
      compressor: {
        w: 64,
        h: 64
      }
    }
  },
  {
    label: '大版号',
    prop: 'orderExtra.typesettingNo',
    width: 150
  },
  {
    label: '货品名称',
    prop: 'productMain.flowProductName'
  },
  {
    label: '进度预览',
    prop: 'orderExtra.flowLastestProgressInfo',
    width: 200,
    render(h, { row }) {
      return (
        <ElButton
          link
          type="primary"
          onClick={() => queryProcess(row.flowProduceNo)}
        >
          {row.orderExtra.flowLastestProgressInfo
            ? row.orderExtra.flowLastestProgressInfo
            : '未开始'}
        </ElButton>
      )
    }
  },
  {
    label: '操作',
    width: 90,
    type: 'menu-horizontal',
    menus: [
      {
        label: '查看金额',
        function({ row }) {
          searchDetail(row.systemOrderNo, 'refOid')
        }
      }
    ]
  }
])

// 在 setup 中添加 showing 状态
const showing = ref('')

function queryProcess(no) {
  const { destroy } = createInstance(
    <schedule flowProduceNo={no} open onClose={() => destroy()} />
  )
}

async function handleOrderPreview() {
  showing.value = 'order'
  if (!form.orderNo && !form.typesetNo) {
    return ElMessage.warning('请输入三方订单号或大版号')
  }

  isLoading.value = true
  try {
    const res = await ProduceAPI.produceList({
      page: 1,
      pageSize: 20,
      systemOrderNo: form.orderNo,
      typesettingNo: form.typesetNo
    })

    if (res.data?.records?.length) {
      tableData.value = res.data.records
    } else {
      tableData.value = []
      ElMessage.info('未查询到相关订单')
    }
  } catch (error) {
    ElMessage.error('查询失败')
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

function handlePrintPreview() {
  if (showing.value === 'order') {
    const printRef = ref()
    const printLoading = ref(false)
    const { destroy: d } = createInstance(
      <qyDialog
        fullscreen
        showFullscreen
        modelValue={true}
        confirmProps={computed(() => ({
          title: '打 印',
          loading: printLoading.value
        }))}
        onConfirm={() => {
          printRef.value.print((val) => (printLoading.value = val))
        }}
        onCancel={() => {
          d()
        }}
      >
        {{
          default: () => {
            return (
              <div class="border border-solid border-gray-50">
                <tablePrintLand
                  ref={(el) => (printRef.value = el)}
                  ids={tableData.value.map((i) => i.flowProduceNo)}
                />
              </div>
            )
          },
          footer({ layoutsNode }) {
            return h('div', [...layoutsNode])
          }
        }}
      </qyDialog>
    )
  }
  if (showing.value === 'workOrder') {
    if (!selectedRows.value.length) return

    const { destroy: d } = createInstance(
      <qyDialog
        fullscreen
        showFullscreen
        modelValue={true}
        title="工单打印"
        confirmProps={computed(() => ({
          title: '打 印',
          loading: printLoading.value
        }))}
        onConfirm={() => {
          printRef.value.print((val) => (printLoading.value = val))
        }}
        onCancel={() => {
          d()
        }}
      >
        {{
          default: () => {
            return (
              <div class="border border-solid border-gray-50">
                <Source
                  ref={(el) => (printRef.value = el)}
                  onClose={() => {
                    d()
                    dialogVisible.value = false
                  }}
                  normalArrangeNo={selectedRows.value.map(
                    (i) => i.normalArrangeNo
                  )}
                />
              </div>
            )
          },
          footer({ layoutsNode }) {
            return h('div', [...layoutsNode])
          }
        }}
      </qyDialog>
    )
  }
}

async function handleWorkOrderPreview() {
  showing.value = 'workOrder'
  if (!form.orderNo && !form.typesetNo) {
    return ElMessage.warning('请输入三方订单号或大版号')
  }

  isLoading.value = true
  try {
    const res = await ArrangeAPI.getOrderNormalList({
      page: 1,
      pageSize: 50,
      systemOrderNo: form.orderNo,
      typesettingNo: form.typesetNo
    })

    if (res.data?.records?.length) {
      tableData.value = res.data.records
    } else {
      tableData.value = []
      ElMessage.info('未查询到相关工单')
    }
  } catch (error) {
  } finally {
    isLoading.value = false
  }
}

async function handleScan(param) {
  const [err, res] = await to(
    ww.scanQRCode({
      needResult: true,
      scanType: ['qrCode']
    })
  )
  if (!err) {
    form[param] = res.resultStr
  } else {
    ElMessage.error(JSON.stringify(res, err))
  }
}

function handleProgressPreview({ row }) {
  const { destroy } = createInstance(
    <schedule
      flowProduceNo={row.flowProduceNo}
      open
      onClose={() => destroy()}
    />
  )
}

// 添加表格选择事件
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}
function searchDetail(data, key) {
  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen
      title="订单详情"
      onCancel={() => destroy()}
    >
      <div class="h-[80vh] w-full">
        <iframe
          class="h-full w-full"
          src={`${getSystem(
            'erp'
          )}paperManager/dsOrdersListDetail?${key}=${data}&no_layout=1&timeSort=1`}
          frameborder="0"
        ></iframe>
      </div>
    </qyDialog>
  )
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.fixed.z-50 {
  user-select: none;
  * {
    user-select: none;
    -webkit-user-select: none;
  }

  &:active,
  &.dragging {
    cursor: grabbing;
  }
}

.task-dialog {
  :deep(.el-dialog__body) {
    padding: 0;
  }

  :deep(.el-table) {
    th {
      font-weight: 600;
      color: #374151;
    }

    td {
      color: #4b5563;
    }
  }
}
</style>

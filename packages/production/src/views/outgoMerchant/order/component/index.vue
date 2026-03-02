<template>
  <div v-loading="initLoading">
    <el-form
      v-bind="getFormProps()"
      label-width="120"
      ref="formRef"
      class="grid grid-cols-2 gap-x-20 items-start gap-y-2"
    >
      <form-items />
    </el-form>
    <div class="flex mt-6 space-x-1">
      <div class="w-6/12">
        <h3 class="font-bold">外发任务单</h3>
        <el-table ref="taskTable" border :data="task" :row-style="rowStyle">
          <el-table-column
            type="selection"
            :selectable="selectable"
            width="55"
          />
          <taskCols />
        </el-table>
      </div>
      <div class="w-6/12">
        <h3 class="font-bold">外发原材料</h3>
        <el-table
          ref="materialTable"
          border
          :data="materials"
          :row-style="rowStyle2"
        >
          <el-table-column
            type="selection"
            width="55"
            :selectable="selectable2"
          />
          <materialCols />
        </el-table>
      </div>
    </div>
    <div class="mt-2">
      <div v-if="typesettings">
        <div class="flex justify-between items-center">
          <div class="flex items-center">
            <h3 class="font-bold">生成外发链接</h3>
          </div>
        </div>
      </div>
      <div>
        <el-table ref="tsTable" border :data="ts">
          <tsCols />
        </el-table>
      </div>
      <div class="flex items-center mt-4" v-if="typesettings">
        <el-button type="primary" class="w-6/12 mx-auto" @click="copyAllUrl"
          >复制选中外发信息</el-button
        >
      </div>
    </div>

    <qy-dialog
      destroy-on-close
      title="添加外发商"
      v-model="appendMerchantDialog"
      @cancel="() => (appendMerchantDialog = false)"
      :layout="false"
    >
      <append
        :merchantType="0"
        @close="appendMerchantDialog = false"
        @success="handleAppendSuccess"
      />
    </qy-dialog>
    <select-staff
      v-if="selectOutgoFollowUser"
      :open="selectOutgoFollowUser"
      single
      :default-codes="
        modelForm.outgoFollowUser ? [modelForm.outgoFollowUser] : []
      "
      @close="selectOutgoFollowUser = false"
      @add="handleSelectFollowUser"
    />
  </div>
</template>
<script setup lang="jsx" name="CreateOutgoOrder">
import {
  useFormItem,
  useCol,
  useBottomBar,
  useCreateInstance,
  useRefresh
} from '@qiyin/hooks'
import {
  ElButton,
  ElInput,
  ElMain,
  ElMessage,
  ElOption,
  ElSelect,
  ElTable,
  ElTag,
  ElTooltip
} from 'element-plus'
import { nextTick, onUnmounted, ref } from 'vue'
import { ArrangeAPI, OutgoAPI, RequestAPI } from '@api/index'
import to from 'await-to-js'
import append from '@/views/outgoMerchant/merchant/append/index.vue'
import selectStaff from '@/components/SelectStaff/index.vue'
import selectFile from './selectFile.vue'
import { useClipboard } from '@vueuse/core'
import { inputAmountFormatter, timeFormat } from '@qiyin/utils'
import InputStaff from '@/components/SelectStaff/input'
import useFileStore from '@/store/modules/file'
import SelectWidget from '@/views/index/selectOrder'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import QyDialog from '@qiyin/components/qyDialog/index.vue'
import { uniqBy } from 'lodash-es'
import dayjs from 'dayjs'
import afterSubmit from '@/hooks/afterSubmit'
import WaifaOrderList from '@/views/outgoMerchant/order/list'
import userStore from '@/store/modules/user.js'
useBottomBar(
  (h) => {
    return route.name === 'OutgoOrderDetail' ? null : (
      <div>
        <ElButton
          loading={submitLoading.value||initLoading.value}
          type="primary"
          onClick={() => confirm(false)}
        >
          保存
        </ElButton>
        <ElButton
          loading={submitLoading.value||initLoading.value}
          type="primary"
          onClick={() => confirm(true)}
        >
          保存并继续排单
        </ElButton>
        <ElButton
          loading={submitLoading.value||initLoading.value}
          type="primary"
          onClick={() => confirm(true, true)}
        >
          保存并处理外发单
        </ElButton>
        <ElButton onClick={() => setSelectWidget()}>选择大单</ElButton>
      </div>
    )
  },
  { id: 'CreateOutgoOrder' }
)

const createInstance = useCreateInstance()
const { text, copy, copied, isSupported } = useClipboard()

const formatter = inputAmountFormatter()

const useSubmit = afterSubmit()
const refresh = useRefresh()
const initLoading=ref(false)
const typesettings = ref([])
const task = ref([])
const materials = ref([])
const materialTable = ref()
const taskTable = ref()
const tsTable = ref()

const wfOrders = ref([])
const outgoMerchant = ref([])
const appendMerchantDialog = ref(false)
const selectOutgoFollowUser = ref(false)
const ts = ref([])
const formRef = ref(null)
const pollingTimer = ref({})
const submitLoading = ref(false)
const router = useRouter()
const route = useRoute()
const wfOrderLoading = ref(false)
const formReadonly = ref(false)

const emit = defineEmits(['confirm', 'cancel'])

onUnmounted(() => {
  Object.keys(pollingTimer.value).forEach((key) => {
    clearInterval(pollingTimer.value[key])
  })
})

const fileStore = useFileStore()

const { formItems, modelForm, getFormProps, formItem } = useFormItem(
  [
    {
      label: '外发单号',
      key: 'outgoOrderNo',
      rules: [
        {
          required: true,
          message: '请填写外发单号',
          trigger: 'change'
        }
      ],
      render(h, { modelForm }) {
        return (
          <div class="flex w-full">
            <ElInput
              class="w-full"
              disabled={formReadonly.value}
              modelValue={modelForm.outgoOrderNo}
              onUpdate:modelValue={(value) => {
                modelForm.outgoOrderNo = value
              }}
            ></ElInput>
          </div>
        )
      }
    },
    {
      label: '外发商',
      key: 'outgoMerchantId',
      render(h, { modelForm }) {
        return (
          <div class="flex w-full">
            <ElSelect
              class="w-full"
              disabled={formReadonly.value}
              modelValue={modelForm.outgoMerchantId}
              onUpdate:modelValue={(value) => {
                modelForm.outgoMerchantId = value
              }}
            >
              {outgoMerchant.value.map((i) => {
                return (
                  <ElOption
                    label={i.outgoMerchantName}
                    value={i.outgoMerchantId}
                    key={i.outgoMerchantId}
                    disabled={i.curStatus == -1}
                  ></ElOption>
                )
              })}
            </ElSelect>
            <ElButton
              type="primary"
              text
              onClick={() => (appendMerchantDialog.value = true)}
            >
              添加外发商
            </ElButton>
          </div>
        )
      },
      rules: [
        {
          required: true,
          message: '请选择外发商',
          trigger: 'change'
        }
      ]
    },
    {
      label: '跟单人',
      key: 'outgoFollowUser',
      value: {},
      render(h, { modelForm }) {
        return (
          <InputStaff
            v-model={modelForm.outgoFollowUser.userName}
            disabled={formReadonly.value}
            onAdd={(val) => (modelForm.outgoFollowUser = val)}
          />
        )
      },
      rules: [
        {
          required: true,
          message: '请选择报单人',
          trigger: 'change'
        }
      ]
    },
    {
      label: '预估收货数量',
      key: 'outgoTargetCount',
      type: 'string',
      props: computed(() => ({
        disabled: formReadonly.value
      })),
      rules: [
        {
          required: true,
          message: '请填写预估收货数量',
          trigger: 'change'
        }
      ]
    },
    {
      label: '预估费用',
      key: 'outgoEstimateAmount',
      render(h, { modelForm }) {
        return (
          <ElInput
            class="w-full"
            modelValue={modelForm.outgoEstimateAmount}
            formatter={formatter}
            disabled={route.name === 'OutgoOrderDetail'}
            onUpdate:modelValue={(value) => {
              modelForm.outgoEstimateAmount = value
            }}
          ></ElInput>
        )
      },
      rules: [
        {
          required: true,
          message: '请填写预估费用',
          trigger: 'change'
        }
      ]
    },
    {
      label: '备注',
      key: 'outgoRecordRemark',
      type: 'string',
      props: computed(() => ({
        type: 'textarea',
        rows: 4,
        disabled: route.name === 'OutgoOrderDetail'
      }))
    }
  ],
  {
    form: {}
  }
)

async function init() {
  console.log(userStore().user, 333)
  modelForm.outgoFollowUser = {
    userName: userStore().user.userName,
    userId: userStore().user.userId
  }
  if (route.query.order) {
    return setOutgoOrderDetail(route.query.order)
  }
  if (route.query.indexOrder) {
    initLoading.value=true
    const [err, res] = await to(
      ArrangeAPI.getNormalByFlowList({
        flowNo: route.query.indexOrder.split(',')
      })
    )
    if (!err) {
     await changeData(res.data.map((i) => i.normalArrangeNo))
     initLoading.value=false
     return
    }
  }
  const arrangeOrders = route.query?.orders?.split(',')
  if (!arrangeOrders) return setSelectWidget()
  changeData(arrangeOrders)
}
const changeData = async (arr) => {
  const [err, res] = await to(
    Promise.all(
      arr.map((order) => {
        return new Promise(async (resolve, rej) => {
          const [err, res] = await to(
            ArrangeAPI.getDetails({
              normalArrangeNo: order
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
  )
  console.log(res, 999)

  typesettings.value = uniqBy(
    res
      .map((i) =>
        i.arrangeOrderNormalVoList
          .map((normalVo) => normalVo.typesettingNewList || [])
          .flat(1)
      )
      .flat(1)
      .filter(Boolean),
    (i) => i.typesetNo
  )

  task.value = uniqBy(
    res
      .map((i) =>
        i.arrangeOrderNormalVoList
          .map((normalVo) => normalVo.taskOrderVoList || [])
          .flat(1)
      )
      .flat(1)
      .filter((i) => i?.processType === 'TT-WF'),
    (i) => i.taskOrderNo
  )

  modelForm.outgoTargetCount = Math.min(
    ...task.value.map((i) => i.orderExtra.taskOrderPlanOutputCount || '')
  )
  materials.value = uniqBy(
    res
      .map((i) =>
        i.arrangeOrderNormalVoList
          .map((normalVo) => normalVo?.arrangeOrderSourceList || [])
          .flat(1)
      )
      .flat(1)
      .filter((i) => i?.sourceType === 'TT-WF'),
    (i) => i.sourceId
  )

  const t = []
  for (const typesetting of typesettings.value) {
    const [Region, Bucket] =
      typesetting.typesettingNewFileList?.[0]?.filePath.split('/') ?? []
    console.log(typesetting.typesettingNewFileList[0].fileSrcPath, 111)
    const filePath = typesetting.typesettingNewFileList.length
      ? await fileStore.readFile({
          Region,
          Bucket,
          Key: typesetting.typesettingNewFileList[0].fileSrcPath
        })
      : null
    t.push({
      ...typesetting,
      filePath,
      fileSrcPath: typesetting.typesettingNewFileList[0].fileSrcPath
    })
  }
  ts.value = t

  nextTick(() => {
    taskTable.value.toggleAllSelection()
    materialTable.value.toggleAllSelection()
    tsTable.value.toggleAllSelection()
  })
}
const { cols: tsCols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '大版版号',
      prop: 'typesetNo',
      width: 140
    },
    {
      label: '长(mm)',
      width: 80,
      prop: 'length'
    },
    {
      label: '宽(mm)',
      width: 80,
      prop: 'width'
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
      label: '文件名',
      prop: 'fileName',
      render(h, { row }) {
        return row.typesettingNewFileList?.length
          ? row.typesettingNewFileList[0].fileName
          : null
      }
    },
    {
      label: '文件路径',
      prop: 'filePath',
      copy: true,
      render(h, { row }) {
        return (
          <a class="text-blue-400" href={row.filePath}>
            {row.filePath}
          </a>
        )
      }
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true
  }
)

const { cols: taskCols } = useCol(
  [
    {
      label: '任务单号',
      prop: 'taskOrderNo'
    },
    {
      label: '工序信息',
      prop: 'processName'
    },
    {
      label: '预估产出',
      prop: 'orderExtra.taskOrderPlanOutputCount'
    },
    {
      label: '预估需求',
      prop: 'orderExtra.taskOrderPlanInputCount'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      render: (h, { row }) =>
        dayjs(new Date(row.createTime)).format('YYYY-MM-DD HH:mm:ss')
    }
  ],
  {
    id: 'ArrangeTaskTable'
  }
)

const { cols: materialCols } = useCol([
  {
    label: '排单号',
    prop: 'normalArrangeNo',
    showOverflowTooltip: true,
    width: 200
  },
  {
    label: '部件Id',
    prop: 'widgetId',
    showOverflowTooltip: true,
    width: 200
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
    prop: 'sourceLength'
  },
  {
    label: '需求数量',
    prop: 'sourceNeedCount'
  }
])

async function getoutgoMerchant() {
  outgoMerchant.value = []
  const [err, res] = await to(
    OutgoAPI.getMerchantMainList({
      merchantType: 0
    })
  )
  if (!err) {
    outgoMerchant.value.push(...res.data)
  }
  const [err2, res2] = await to(
    OutgoAPI.getMerchantMainList({
      merchantType: 2
    })
  )
  if (!err2) {
    outgoMerchant.value.push(...res2.data)
  }
}

function handleAppendSuccess() {
  appendMerchantDialog.value = false
  ElMessage.success('添加成功')
  getoutgoMerchant()
}

function handleSelectFollowUser([val]) {
  modelForm.outgoFollowUser = val
  formRef.value.validateField('outgoFollowUser')
  selectOutgoFollowUser.value = false
}

async function generateOrderNo() {
  const [err, res] = await to(OutgoAPI.getOutgoNo())

  if (!err) {
    modelForm.outgoOrderNo = res.data
  }
}

async function confirm(shouldContinue, flag = false) {
  const task = taskTable.value.getSelectionRows()
  const material = materialTable.value.getSelectionRows()
  const ts = tsTable.value.getSelectionRows()

  if (!task.length) return ElMessage('请选择外发任务单')
  const valid = await formRef.value?.validate()
  if (!valid) return

  const urlsList = ts.map((i) => ({
    outgoUrlFileId: i.fileId
      ? i.fileId
      : i.typesettingNewFileList?.[0]?.fileId ?? null,
    outgoUrlFileName: i.outgoUrlFileName
      ? i.outgoUrlFileName
      : i.typesettingNewFileList?.[0]?.fileName ?? '',
    outgoUrl: i.fileSrcPath,
    delayTime: -1
  }))

  const [err, res] = await to(
    OutgoAPI.saveOutgoOrder({
      ...modelForm,
      typesettingNo: ts.map((i) => i.typesetNo).join(','),
      outgoFollowUser: modelForm.outgoFollowUser.userId,
      outgoEstimateAmount: Math.round(
        modelForm.outgoEstimateAmount.replaceAll(',', '') * 100
      ),
      urlsList,
      taskList: task.map((i) => i.taskOrderNo),
      sourceList: material.map((i) => {
        return {
          sourceId: i.sourceId,
          widgetId: i.widgetId,
          normalArrangeNo: i.normalArrangeNo
        }
      })
    })
  )
  if (!err) {
    console.log(flag, 111)
    if (flag) {
      router.push({
        name: 'RecordMerchant',
        query: {
          merchantOrder: modelForm.outgoOrderNo
        }
      })
    } else {
      if (!shouldContinue) {
        useSubmit({ to: 'OutgoMerchantOrderList' })
      } else {
        refresh()
      }
    }

    ElMessage.success('新建成功')
  }
}

function setSelectWidget() {
  const { destroy } = createInstance(
    <SelectWidget
      onAdd={async (rows) => {
        const [err, res] = await to(
          ArrangeAPI.getNormalByFlowList({
            flowNo: rows.map((i) => i.flowProduceNo)
          })
        )
        if (!err) {
          changeData(res.data.map((i) => i.normalArrangeNo))
          destroy()
          // createArrangeList(res.data, destroy)
        }
      }}
    />
  )
}

const { cols: ArrangeCols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '排单号',
      prop: 'normalArrangeNo',
      fixed: 'left',
      width: 180,
      render(h, { row }) {
        return (
          <div>
            <RouterLink
              to={{
                name: 'ArrangeOrderDetail',
                query: { normalArrangeNo: row.normalArrangeNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.normalArrangeNo}
            </RouterLink>
          </div>
        )
      }
    },
    {
      label: '排单名',
      width: 160,
      fixed: 'left',
      prop: 'normalArrangeName'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: 170
    },
    {
      label: '大版号',
      prop: 'typesettingNo',
      width: 180,
      render(h, { row }) {
        return (
          <div>
            <RouterLink
              to={{
                name: 'ArrangeOrderDetail',
                query: { normalArrangeNo: row.normalArrangeNo }
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.typesettingNo}
            </RouterLink>
          </div>
        )
      }
    },
    {
      label: '加工类型',
      prop: 'normalArrangeTypeName',
      width: 90
    },
    {
      label: '纸张类型',
      prop: 'normalMachineTypeName',
      width: 90
    },
    {
      label: '预估生产数量',
      width: 110,
      prop: 'normalArrangePlanOutputCount'
    },
    {
      label: '实际生产数量',
      width: 110,
      prop: 'normalArrangeRealOutputCount'
    },
    {
      label: '预估需求数量',
      width: 110,
      prop: 'normalArrangePlanInputCount'
    },
    {
      label: '实际物料数量',
      width: 110,
      prop: 'normalArrangeRealInputCount'
    },
    {
      label: '物料填充状态',
      width: 120,
      prop: 'fillStatus',
      render(h, { row }) {
        const fillStatus = {
          0: '无需填充',
          1: '已填充',
          2: '等待填充'
        }
        return <span>{fillStatus[row.fillStatus] ?? ''}</span>
      }
    },
    {
      label: '备注',
      prop: 'normalArrangeRemark'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const { cols: wfCols } = useCol(
  [
    {
      label: '外发单号',
      prop: 'outgoOrderNo',
      width: 170,
      render(h, { row }) {
        return (
          <RouterLink
            class="text-blue-600 underline cursor-pointer"
            to={{
              name: 'OutgoOrderDetail',
              query: { order: row.outgoOrderNo }
            }}
          >
            {row.outgoOrderNo}
          </RouterLink>
        )
      }
    },
    {
      label: '外发工厂',
      prop: 'outgoMerchantName'
    },
    {
      label: '跟单人',
      prop: 'outgoFollowUserName'
    },
    {
      label: '完成数量',
      prop: 'outgoTargetCount'
    },
    {
      label: '最新进度',
      prop: 'outgoNewestTask'
    },
    {
      label: '状态',
      prop: 'outgoStatus',
      formatter(row, c, v) {
        const mappings = {
          0: '未生产',
          1: '生产中',
          2: '已完成'
        }
        return mappings[v]
      }
    },
    {
      label: '预估费用',
      prop: 'outgoEstimateAmount',
      width: 100,
      formatter(row) {
        return row.outgoEstimateAmount / 100 + '元'
      }
    },
    {
      label: '文件列表',
      prop: 'urlsList',
      formatter(row, c, v) {
        return v.map((i) => i.outgoUrlFileName).join(',')
      }
    },
    {
      label: '备注',
      prop: 'outgoRecordRemark'
    },
    {
      label: '操作人',
      prop: 'outgoOperatorName'
    },
    {
      label: '操作时间',
      prop: 'outgoOperateTime',
      formatter(row, c, v) {
        return dayjs(v).format('YYYY-MM-DD HH:mm:ss')
      }
    },
    {
      label: '操作',
      showOverflowTooltip: false,
      width: 170,
      render(h, { row }) {
        return (
          <div class="space-x-1">
            <RouterLink
              to={{
                name: 'OutgoMerchantOrderEdit',
                query: {
                  order: row.outgoOrderNo
                }
              }}
            >
              <span
                class="text-primary text-xs"
                v-hasPermi={[['production:outgoMerchant:orderEdit']]}
              >
                编辑
              </span>
            </RouterLink>
            <RouterLink
              to={{
                name: 'RecordMerchant',
                query: {
                  merchantOrder: row.outgoOrderNo
                }
              }}
            >
              <span
                class="text-primary text-xs"
                v-hasPermi={[['production:outgoMerchant:orderDeal']]}
              >
                处理外发单
              </span>
            </RouterLink>
            <span
              onClick={() => copyUrl(row)}
              class="text-primary text-xs cursor-pointer"
              v-hasPermi={[['production:outgoMerchant:orderCopy']]}
            >
              复制链接
            </span>
          </div>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function setOutgoOrderDetail(order) {
  const [err, res] = await to(
    OutgoAPI.getDetails({
      outgoOrderNo: order
    })
  )
  if (!err) {
    modelForm.outgoOrderNo = res.data.outgoOrderNo
    modelForm.outgoMerchantId = res.data.outgoMerchantId
    modelForm.outgoFollowUser = {
      userName: res.data.outgoFollowUserName,
      userId: res.data.outgoFollowUser
    }
    modelForm.outgoTargetCount = res.data.outgoTargetCount
    modelForm.outgoEstimateAmount = res.data.outgoEstimateAmount / 100
    modelForm.outgoEstimateAmount = `${modelForm.outgoEstimateAmount}`
    modelForm.outgoRecordRemark = res.data.outgoRecordRemark
    formReadonly.value = true
    materials.value = res.data.sourceList
    if (res.data?.taskOrderVoList) {
      res.data.taskOrderVoList.forEach((i) => {
        i.orderExtra = {
          taskOrderPlanOutputCount: i.taskOrderPlanOutputCount,
          taskOrderPlanInputCount: i.taskOrderPlanInputCount
        }
        i.createTime = i.taskOrderPlanStartTime
      })
      task.value = res.data?.taskOrderVoList
    }
    const t = []
    for (const typesetting of res.data.urlsList) {
      const [Region, Bucket] = typesetting?.filePath.split('/') ?? []

      const filePath = await fileStore.readFile({
        Region,
        Bucket,
        Key: typesetting.outgoUrl
      })

      t.push({
        ...typesetting,
        filePath
      })
    }
    res.data.urlsList = t
    res.data.urlsList.forEach((i) => {
      i.fileSrcPath = i.outgoUrl
      i.fileName = i.outgoUrlFileName
    })
    ts.value = res.data.urlsList

    taskTable.value.clearSelection()
    materialTable.value.clearSelection()
    tsTable.value.clearSelection()
    taskTable.value.toggleAllSelection(true)
    materialTable.value.toggleAllSelection(true)
    tsTable.value.toggleAllSelection(true)
  } else {
    throw new Error()
  }
}

function selectOrder() {
  const WaifaRef = ref()
  const l = ref(false)
  const { destroy } = createInstance(
    <QyDialog
      title="选择外发单"
      width="80vw"
      confirmProps={computed(() => ({
        loading: l.value
      }))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        const row = WaifaRef.value.getSelectionRows()
        console.log(row)
        if (!row) return ElMessage('请选择外发单')
        l.value = true
        const [err, res] = await to(setOutgoOrderDetail(row.outgoOrderNo))
        if (!err) {
          destroy()
        }

        l.value = false
      }}
    >
      <WaifaOrderList ref={(el) => (WaifaRef.value = el)} />
    </QyDialog>
  )
}

function createArrangeList(orders, d1) {
  const tableRef = ref()

  const { destroy: d2 } = createInstance(
    <QyDialog
      width="80vw"
      title="选择排单"
      onOpened={() => {
        nextTick(() => {
          tableRef.value.toggleAllSelection()
        })
      }}
      onConfirm={() => {
        const selections = tableRef.value.getSelectionRows()
        if (!selections.length) return ElMessage.error('请选择数据')
        // router.push({
        //   name: 'CreateOutgoOrder',
        //   query: {
        //     orders: selections.map((i) => i.normalArrangeNo).join(','),
        //     order:route.query.order
        //   }
        // })
        setTimeout(() => changeData(selections.map((i) => i.normalArrangeNo)))
        d2()
        d1()
      }}
      onCancel={() => d2()}
    >
      <ElTable
        ref={(el) => (tableRef.value = el)}
        row-key="flowProduceNo"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        data={orders}
        height="100%"
        border
      >
        <ArrangeCols />
      </ElTable>
    </QyDialog>
  )
}

async function submitOrder() {}

function copyAllUrl() {
  copy(
    `外发单号: ${modelForm.outgoOrderNo} \n` +
      tsTable.value
        .getSelectionRows()
        .filter((i) => i.typesettingNewFileList.length)
        .map((i) => `${i.typesettingNewFileList[0].fileName}\n${i.filePath}`)
        .join('\n')
  )
  ElMessage.success('复制成功')
}
const selectable = (row, index) => {
  if (row.orderExtra.taskOutgoNo) {
    return false
  } else {
    return true
  }
}

const selectable2 = (row, index) => {
  if (row.outgoNo) {
    return false
  } else {
    return true
  }
}
const rowStyle = ({ row }) => {
  if (row.orderExtra.taskOutgoNo) {
    return {
      background: '#f3f4f6!important'
    }
  }
}
const rowStyle2 = ({ row }) => {
  if (row.outgoNo) {
    return {
      background: '#f3f4f6!important'
    }
  }
}
init()
getoutgoMerchant()
generateOrderNo()
</script>
<style lang=""></style>

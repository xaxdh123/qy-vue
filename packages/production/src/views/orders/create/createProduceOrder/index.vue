<template>
  <div class="px-16">
    <h2>创建生产排单</h2>
    <div>
      <el-form v-bind="getFormProps()" ref="formRef">
        <div class="grid grid-cols-2 gap-x-20 gap-y-4 items-start">
          <form-item prop="orderNo"></form-item>
          <form-item prop="orderName"></form-item>
          <form-item prop="type"></form-item>
          <form-item prop="normalArrangePlanOutputCount"></form-item>
          <form-item prop="machineType"></form-item>
        </div>
        <div class="mt-6">
          <task-order
            ref="taskOrderRef"
            @set-waste="handleSetWaste"
            :process-type="modelForm.type"
            :source-need-count="modelForm.normalArrangePlanOutputCount"
            :widgets="props.productOrderProps.widgets"
            :task-order="modelForm.orderNo"
            :machine-type="modelForm.machineType"
            :typesettings="props.productOrderProps.typesettings"
          ></task-order>
        </div>
        <div class="mt-4">
          <span class="font-bold text-xl">原材料信息</span>
          <el-table class="mt-2" ref="widgetsTableRef" :data="materials" border>
            <cols />
          </el-table>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-x-20 gap-y-4 items-start">
          <form-item prop="waste"></form-item>
          <form-item prop="normalArrangePlanInputCount"></form-item>
          <form-item prop="remark"></form-item>
        </div>
      </el-form>
      <div class="text-center mt-4">
        <el-button
          @click="submit"
          class="w-4/12"
          type="primary"
          :loading="nextLoading"
          :disabled="nextDisable"
          >下一步</el-button
        >
      </div>
    </div>
  </div>
</template>
<script setup lang="tsx">
import { useCol, useFormItem } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { ArrangeAPI, ProduceAPI, RequestAPI } from '@api/index'
import { ref, toRef, watch } from 'vue'
import { sum } from 'lodash-es'
import type {
  ProduceFlowOrderVo,
  ProduceFlowProductProdVo,
  ProduceArrangeOrderSource,
  ProduceArrangeOrderNormalVo
} from '@api/data-contracts'
import taskOrder from './taskOrder.vue'
import { ElMessage, ElTable } from 'element-plus'
import to from 'await-to-js'

type PropTypes = {
  productOrderProps: {
    orders: ProduceFlowOrderVo[]
    widgets: ProduceFlowProductProdVo[]
    sourceNeedCount: number
    typesettings: Record<string, any> | null
    orderNormalView: ProduceArrangeOrderNormalVo
  }
}

const props = withDefaults(defineProps<PropTypes>(), {
  productOrderProps: () => ({
    orders: [],
    widgets: [],
    sourceNeedCount: 0,
    orderNormalView: null,
    typesettings: null
  })
})
const emit = defineEmits(['set-tasks', 'next'])

const formRef = ref(null)
const taskOrderRef = ref(null)
const processTypeOptions = ref([])
const processTypeDisabled = ref(false)
const loading = ref(false)
const nextDisable = ref(false)
const nextLoading = ref(false)
const value1 = ref(false)
const materials = ref<(ProduceArrangeOrderSource & { repoInfo: Object })[]>([])

const { mapping, configs, getConfig } = useConfig(10)

const { formItems, modelForm, getFormProps, formItem } = useFormItem([
  {
    label: '生产排单号',
    key: 'orderNo',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请填写生产排单号',
        trigger: 'change'
      }
    ]
  },
  {
    label: '生产排单名称',
    key: 'orderName',
    type: 'string'
  },
  {
    label: '加工类型',
    key: 'type',
    type: 'select',
    props: {
      disabled: processTypeDisabled
    },
    options: {
      ref: processTypeOptions,
      label: 'label',
      value: 'value'
    }
  },
  {
    label: '预估产出数量',
    key: 'normalArrangePlanOutputCount',
    type: 'string',
    value: props.productOrderProps.sourceNeedCount
  },
  {
    label: '纸张类型',
    key: 'machineType',
    type: 'select',
    options: {
      ref: configs,
      label: 'globalValue',
      value: 'globalKey'
    }
  },
  {
    label: '预估总损耗',
    key: 'waste',
    type: 'string',
    props: {
      readonly: true
    }
  },
  {
    label: '预估总需求数量',
    key: 'normalArrangePlanInputCount',
    type: 'string',
    props: {
      readonly: true
    }
  },
  {
    label: '备注',
    key: 'remark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 4
    }
  }
])

const { cols } = useCol([
  {
    label: '材质类型',
    prop: 'isHalfProduct',
    formatter(row, col, val) {
      return val ? '半成品' : '原材料'
    }
  },
  {
    label: '大单号',
    prop: 'belongFlowNo',
    width: 160
  },
  {
    label: '材料名称',
    prop: 'sourceName',
    showOverflowTooltip: true
  },
  {
    label: '材料编码',
    prop: 'sourceCode',
    showOverflowTooltip: true
  },
  {
    label: '需求数量',
    prop: 'sourceNeedCount'
  },
  {
    label: '补料数量',
    prop: 'sourceRealCount'
  },
  {
    label: '库存',
    prop: 'repoInfo.huowei',
    type: 'edit-input',
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '地址',
    prop: 'repoInfo.dizhi',
    type: 'edit-input',
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '剩余数量',
    prop: 'sourceCount',
    type: 'edit-input',
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '供应商',
    prop: 'repoInfo.gongyingshang',
    type: 'edit-input',
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '备注',
    prop: 'sourceRemark',
    type: 'edit-input',
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    }
  }
])

async function submit() {
  let valid
  valid = taskOrderRef.value.validate()
  if (!valid) return ElMessage.error('每个任务都必须选择工序和车间')
  valid = await formRef.value?.validate()
  if (!valid) return
  nextLoading.value = true
  const { tasks, typeValue } = taskOrderRef.value.getState()
  const [err, res] = await to(
    ArrangeAPI.checkOrderNormal({
      typesettingNo: props.productOrderProps.typesettings?.typesetNo ?? null,
      normalArrangeNo: modelForm.orderNo,
      normalArrangeName: modelForm.orderName,
      normalArrangePlanInputCount: modelForm.normalArrangePlanInputCount,
      normalArrangePlanOutputCount: modelForm.normalArrangePlanOutputCount,
      normalArrangeRemark: modelForm.remark,
      normalMachineType: modelForm.machineType,
      normalArrangeType: modelForm.type,
      widgetIdList: props.productOrderProps.widgets.map(
        (widget) => widget.flowProductId
      ),
      taskOrderList: tasks.map((task, index) => {
        return {
          taskOrderNo: `${modelForm.orderNo}-${index + 1}`,
          processCode: task.processInfo.craftProcessCode,
          processName: task.processInfo.craftProcessName,
          machineCode: task.machineInfo?.workshopMachineNo,
          machineName: task.machineInfo?.workshopMachineName,
          workshopCode: task.workshopInfo?.factoryWorkshopCode,
          workshopName: task.workshopInfo?.factoryWorkshopName,
          orderExtra: {
            ...task.orderExtra,
            sortNo: index,
            taskOutgoNo: task.merchantOrderInfo?.outgoOrderNo ?? ''
          },

          orderCraftAttrList:
            task.orderCraftAttrList?.map((craft) => ({
              taskOrderNo: modelForm.orderNo,
              taskFlowProductId: craft.taskFlowProductId,
              taskFlowCraftId: craft.taskFlowCraftId
            })) ?? []
        }
      }),
      sourceList: materials.value
    })
  )
  nextLoading.value = false
  if (err) return
  emit('set-tasks', {
    form: modelForm,
    task: tasks,
    typeValue,
    materials: materials.value
  })
  emit('next')
}

function handleSetWaste(crafts) {
  const wastes = crafts.map((i) => +i.orderExtra.taskOrderPlanWaste)
  modelForm.waste = sum(wastes)

  modelForm.normalArrangePlanInputCount =
    crafts?.[0]?.orderExtra?.taskOrderPlanInputCount ?? 0
  materials.value.forEach((material) => {
    material.sourceNeedCount = modelForm.normalArrangePlanInputCount
  })
}

async function init() {
  loading.value = true
  await getConfig()
  modelForm.machineType =
    props.productOrderProps?.typesettings?.machineType ??
    configs.value[0].globalKey
  let err, res
  ;[err, res] = await to(
    ProduceAPI.orderNormalView(
      props.productOrderProps.widgets.map((i) => i.flowProductId)
    )
  )
  if (err) return
  const source = res.data.arrangeOrderSourceList
  if (!source.length) {
    nextDisable.value = true
    ElMessage.error('选中的部件未添加材质')
    return
  }
  processTypeOptions.value = res.data.normalArrangeTypeList.map((i) => ({
    value: i.arrangeTypeCode,
    label: i.arrangeTypeName
  }))
  modelForm.type = res.data.normalArrangeType
    ? res.data.normalArrangeType
    : processTypeOptions.value[0].value
  materials.value = source.map((material) => ({
    normalArrangeNo: '',
    belongFlowNo: material.belongFlowNo,
    sourceName: material.sourceName,
    sourceCode: material.sourceCode,
    isHalfProduct: material.isHalfProduct,
    sourceRepoInfo: '',
    repoInfo: {
      huowei: '',
      dizhi: '',
      gongyingshang: ''
    },
    sourceCount: 0,
    sourceNeedCount: props.productOrderProps.sourceNeedCount,
    curStatus: 0,
    sourceRemark: ''
  }))
  modelForm.orderNo = res.data.normalArrangeNo
  modelForm.orderName = res.data.normalArrangeName
  processTypeDisabled.value = !!res.data.normalArrangeType
  loading.value = false
}

init()
</script>

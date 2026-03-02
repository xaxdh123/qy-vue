<template>
  <div class="px-40">
    <h2>预览</h2>
    <el-form ref="formRef" v-bind="getFormProps()">
      <div class="grid grid-cols-2 gap-10">
        <div>
          <form-item prop="normalArrangeNo"></form-item>
        </div>
        <div>
          <form-item prop="normalArrangeName"></form-item>
        </div>
      </div>
      <div class="my-4">
        <flow
          :tasks="props.previewProps.tasks"
          :materials="props.previewProps.materials"
          :widgets="props.previewProps.widgets"
        />
      </div>

      <div class="grid grid-cols-2 gap-10">
        <div>
          <form-item prop="normalArrangeCount"></form-item>
        </div>
        <div>
          <form-item prop="normalArrangeWaste"></form-item>
        </div>
        <div>
          <form-item prop="typesettingNo"></form-item>
        </div>
        <div>
          <form-item prop="flowFramePath"></form-item>
        </div>
      </div>
      <div>
        <span>任务单</span>
        <el-table
          row-key="index"
          :data="props.previewProps.tasks"
          border
          class="mt-4"
        >
          <cols />
        </el-table>
      </div>
      <div class="mt-5">
        <span>原材料信息</span>
        <el-table
          class="mt-2"
          ref="widgetsTableRef"
          :data="props.previewProps.materials"
          border
        >
          <colsMaterials />
        </el-table>
      </div>
      <div class="mt-5">
        <span>产出</span>
        <widgets
          class="mt-2"
          :widgets="props.previewProps.widgets"
          ref="widgetRef"
        />
      </div>
      <div class="text-center mt-4">
        <el-button @click="emit('prev')" class="w-[120px]" type="primary"
          >上一步</el-button
        >
        <el-button
          @click="continueSubmit"
          class="w-[120px]"
          type="primary"
          :loading="submitLoading"
          >继续排单</el-button
        >
        <el-button
          class="w-[120px]"
          :loading="submitLoading"
          type="primary"
          @click="submitOrder"
          >完成</el-button
        >
      </div>
    </el-form>
  </div>
</template>
<script setup lang="tsx">
import { useChart, useCol, useFormItem } from '@qiyin/hooks'
import { type PropType, ref, onActivated } from 'vue'
import type { Task } from '../types'
import flow from './flow.vue'
import { ElTable, ElMessage, ElImage, ElForm } from 'element-plus'
import type {
  ProduceTaskOrderDto,
  ProduceFlowProductMain,
  ProduceArrangeOrderNormalDto,
  ProduceArrangeOrderSource
} from '@api/data-contracts'
import widgets from '@/components/qiyin/dadan/widgets/widgets.vue'
import { ArrangeAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { useRouter } from 'vue-router'

const props = defineProps({
  previewProps: {
    tasks: Array as PropType<Task[]>,
    materials: Array as PropType<any>,
    widgets: Array as PropType<ProduceFlowProductMain[]>,
    form: Object as PropType<Object>,
    typesettings: Object as PropType<Object>,
    sourceNeedCount: Number as PropType<Number>,
    typeValue: String as PropType<String>
  } as any
})
console.log(props.previewProps.materials, 123)

const submitLoading = ref(false)
const materials = ref<(ProduceArrangeOrderSource & { repoInfo: Object })[]>([])

const { cols: colsMaterials } = useCol([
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
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '地址',
    prop: 'repoInfo.dizhi',
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '剩余数量',
    prop: 'sourceCount',
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '供应商',
    prop: 'repoInfo.gongyingshang',
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '备注',
    prop: 'sourceRemark'
  }
])

const { cols } = useCol([
  {
    label: '任务序号',
    type: 'index',
    width: 90
  },
  {
    label: '工艺',
    prop: 'craftInfo.craftName'
  },
  {
    label: '工序信息',
    prop: 'processInfo.craftProcessName'
  },
  {
    label: '机器信息',
    prop: 'machineInfo.workshopMachineName'
  },
  {
    label: '车间信息',
    prop: 'workshopInfo.factoryWorkshopName'
  },
  {
    label: '总数量',
    prop: 'orderExtra.taskOrderActualAmount',
    width: 110
  },
  {
    label: '计划耗损',
    prop: 'orderExtra.taskOrderPlanWaste',
    width: 90
  },
  {
    label: '真实耗损',
    prop: 'orderExtra.taskOrderActualWaste',
    width: 90
  }
])

const { formItem, modelForm, getFormProps } = useFormItem([
  {
    label: '生产排单号',
    type: 'string',
    key: 'normalArrangeNo',
    value: props.previewProps.form.orderNo,
    props: {
      readonly: true
    }
  },
  {
    label: '生产排单名称',
    type: 'string',
    key: 'normalArrangeName',
    value: props.previewProps.form.orderName,
    props: {
      readonly: true
    }
  },
  {
    label: '生产数量',
    type: 'string',
    key: 'normalArrangeCount',
    value: props.previewProps.sourceNeedCount,
    props: {
      readonly: true
    }
  },
  {
    label: '预估总损耗',
    type: 'string',
    key: 'normalArrangeWaste',
    value: props.previewProps.form.waste,
    props: {
      readonly: true
    }
  },
  {
    label: '大版号',
    type: 'string',
    key: 'typesettingNo',
    value: props.previewProps.typesettings?.typesetNo ?? '无',
    props: {
      readonly: true
    }
  },
  {
    label: '缩略图',
    key: 'flowFramePath',
    render(h, { modelForm }) {
      console.log('34sdk')
      return (
        <div>
          {props.previewProps.typesettings?.designs?.[0] ? (
            <ElImage
              class="h-[128px] w-[128px]"
              src={props.previewProps.typesettings.designs[0].thumbBase64}
            ></ElImage>
          ) : (
            <span>无</span>
          )}
        </div>
      )
    }
  }
])

onActivated(() => {
  modelForm.normalArrangeCount = props.previewProps.sourceNeedCount
  modelForm.normalArrangeWaste = props.previewProps.form.waste
  materials.value = props.previewProps.material
})

const router = useRouter()
const emit = defineEmits(['prev', 'success'])

function getBody() {
  const body: ProduceArrangeOrderNormalDto = {
    typesettingNo: props.previewProps.typesettings?.typesetNo ?? null,
    normalArrangeNo: props.previewProps.form.orderNo,
    normalArrangeName: props.previewProps.form.orderName,
    normalMachineType: props.previewProps.form.machineType,
    normalArrangePlanInputCount:
      props.previewProps.form.normalArrangePlanInputCount,
    normalArrangePlanOutputCount:
      props.previewProps.form.normalArrangePlanOutputCount,
    normalArrangeRemark: props.previewProps.form.remark,
    normalArrangeType: props.previewProps.typeValue,
    widgetIdList: props.previewProps.widgets.map(
      (widget) => widget.flowProductId
    ),
    taskOrderList: props.previewProps.tasks.map((task, index) => {
      return {
        taskOrderNo: `${props.previewProps.form.orderNo}-${index + 1}`,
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
            taskOrderNo: props.previewProps.form.orderNo,
            taskFlowProductId: craft.taskFlowProductId,
            taskFlowCraftId: craft.taskFlowCraftId
          })) ?? []
      }
    }),
    sourceList: props.previewProps.materials
  }
  return body
}

async function continueSubmit() {
  const body: ProduceArrangeOrderNormalDto = getBody()
  submitLoading.value = true
  const [err, res] = await to(ArrangeAPI.saveOrderNormal(body))
  submitLoading.value = false
  if (!err) {
    ElMessage.success('创建成功')
    emit('success')
  }
}

async function submitOrder() {
  const body: ProduceArrangeOrderNormalDto = getBody()
  submitLoading.value = true
  const [err, res] = await to(ArrangeAPI.saveOrderNormal(body))
  submitLoading.value = false
  if (!err) {
    ElMessage.success('创建成功')
    emit('success')
    router.push({
      name: 'OrderList'
    })
  }
}
</script>

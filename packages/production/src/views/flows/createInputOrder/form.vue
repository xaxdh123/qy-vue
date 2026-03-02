<template>
  <div>
    <el-form v-bind="getFormProps()" ref="formRef" :label-width="120">
      <div class="grid grid-cols-4 items-start">
        <form-items />
      </div>
    </el-form>
  </div>
</template>
<script setup>
import { ProduceAPI } from '@/api/__generated__'
import { useConfig, useFormItem } from '@/hooks'

const props = defineProps({
  orderNormalView: {
    type: Object,
    default: null
  },
  widgets: {
    type: Array,
    default: () => []
  },
  types: { type: Array, default: () => [] }
})

defineExpose({
  reset() {
    reset()
  }
})
const configs = inject('configs')
const emit = defineEmits(['setForm', 'type-change'])

const formModel = computed(() => {
  return [
    {
      label: '生产排单号',
      key: 'orderNo',
      type: 'string',
      props: {
        disabled: true
      },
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
      options: computed(() => {
        return (
          props.types?.map((i) => ({
            value: i.arrangeTypeCode,
            label: i.arrangeTypeName
          })) ?? []
        )
      }),
      props: {
        onChange(val) {
          emit('type-change', val)
        }
      },
      rules: [
        {
          required: true,
          message: '请选择加工类型',
          trigger: 'change'
        }
      ]
    },
    {
      label: '预估产出数量',
      key: 'normalArrangePlanOutputCount',
      value: 0,
      type: 'string',
      props: {
        disabled: true
      }
      // value: props.productOrderProps.sourceNeedCount
    },
    {
      label: '纸张类型',
      key: 'machineType',
      type: 'select',
      props: {},
      options: computed(() => {
        return configs.value.map((i) => ({
          label: i.globalValue,
          value: i.globalKey
        }))
      })
    },
    {
      label: '预估总损耗',
      key: 'waste',
      type: 'string',
      props: {
        readonly: true,
        disabled: true
      }
    },
    {
      label: '预估总需求数量',
      key: 'normalArrangePlanInputCount',
      type: 'string',
      value: 0,
      props: {
        readonly: true,
        disabled: true
      }
    },
    {
      label: '备注',
      key: 'remark',
      type: 'string',
      props: {
        type: 'textarea',
        rows: 1
      }
    }
  ]
})

const { formItems, modelForm, getFormProps, formItem, reset } =
  useFormItem(formModel)

async function init() {
  emit('setForm', modelForm)

  modelForm.orderNo = props.orderNormalView?.normalArrangeNo
  modelForm.orderName = props.orderNormalView?.normalArrangeName
  modelForm.type = props.orderNormalView?.normalArrangeType
  modelForm.normalArrangePlanInputCount =props.orderNormalView?.normalArrangePlanInputCount
  modelForm.normalArrangePlanOutputCount =props.orderNormalView?.normalArrangePlanOutputCount
  modelForm.waste = props.orderNormalView?.normalArrangePlanInputCount??0 -props.orderNormalView?.normalArrangePlanInputCount??0
  modelForm.machineType =props.orderNormalView?.normalMachineType ?? 'GC-WM-TY-0'
  modelForm.remark = props.orderNormalView?.normalArrangeRemark
}

init()
</script>

<template>
  <div>
    <el-form v-bind="getFormProps()" ref="formRef" :label-width="120">
      <div class=" ">
        <form-items />
      </div>
    </el-form>
  </div>
</template>
<script setup lang="jsx">
import { ProduceAPI } from '@/api/__generated__'
import { useConfig, useFormItem } from '@/hooks'
import { Star } from '@element-plus/icons-vue'
import { ElButton, ElIcon } from 'element-plus'
import { uniq } from 'lodash-es'

const props = defineProps({
  orderNormalView: {
    type: Object,
    default: null
  },
  widgets: {
    type: Array,
    default: () => []
  },
  type: {
    type: String,
    default: ''
  },
  mitt: {
    type: Object
  },
  selectTypeset: {
    type: Object,
    default: null
  }
})

const configs = inject('configs')

watch(
  () => props.orderNormalView,
  () => {
 
   reset()
    modelForm.orderNo = props.orderNormalView?.normalArrangeNo
    modelForm.orderName = props.orderNormalView?.normalArrangeName
    const max = Math.max(
      ...props.widgets.map((i) => {
        const target = props.selectTypeset?.typesettingWidgetList.find(
          (j) => j.typesettingWidgetId === i.flowProductId
        )

        return target
          ? Math.ceil(i.planCount / target.widgetCountEachTypesetting)
          : i.planCount
      })
    )

    modelForm.normalArrangePlanOutputCount =
      props.orderNormalView?.normalArrangePlanOutputCount ??
      (Math.abs(max) === Infinity ? 0 : max)
    modelForm.machineType =
      props.orderNormalView?.normalMachineType ?? 'GC-WM-TY-0'

  },
  {
    deep: true
  }
)

defineExpose({
  reset() {
    reset()
  }
})

const emit = defineEmits(['setForm'])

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
      value: props.type,
      props: {
        onChange(value) {
          props.mitt.emit('type-change', value)
        }
      },
      options: computed(() => {
        return (
          props.orderNormalView?.normalArrangeTypeList.map((i) => ({
            value: i.arrangeTypeCode,
            label: i.arrangeTypeName
          })) ?? []
        )
      }),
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
      render(h, { Component, modelForm }) {
        const nums = uniq(
          props.widgets
            .map((widget) => {
              const target = props.selectTypeset?.typesettingWidgetList?.find(
                (i) => i.typesettingWidgetId === widget.flowProductId
              )
              return target
                ? Math.ceil(
                    (widget.planCount - widget.arrangedCount) /
                      target.widgetCountEachTypesetting
                  )
                : null
            })
            .filter(Boolean)
        )
        return (
          <div class="flex w-full">
            <Component />

            {nums.length ? (
              <div class="flex items-center ml-2">
                <ElIcon>
                  <Star />
                </ElIcon>
                <div class="ml-1 mr-2 whitespace-nowrap text-xs">推荐:</div>
                {nums.map((num) => (
                  <ElButton
                    size="small"
                    type="primary"
                    plain
                    onClick={() =>
                      (modelForm.normalArrangePlanOutputCount = num)
                    }
                  >
                    {num}
                  </ElButton>
                ))}
              </div>
            ) : null}
          </div>
        )
      }
      // value: props.productOrderProps.sourceNeedCount
    },
    {
      label: '纸张类型',
      key: 'machineType',
      type: 'select',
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
        readonly: true
      }
    },
    {
      label: '预估总需求数量',
      key: 'normalArrangePlanInputCount',
      type: 'string',
      value: 0,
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
  ]
})

const { formItems, modelForm, getFormProps, formItem, reset } =
  useFormItem(formModel)

watch(
  () => props.type,
  () => {
    modelForm.type = props.type
  }
)

async function init() {
  emit('setForm', modelForm)
}

await init()
</script>

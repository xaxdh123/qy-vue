<template>
  <qy-dialog
    title="填写采购信息"
    width="800px"
    :model-value="open"
    @cancel="open = false"
    @confirm="
      async () => {
        const valid = await innerFormRef.validate()
        if (!valid) return
        emit('confirm', modelForm)
        open = false
      }
    "
  >
    <FormContent></FormContent>
  </qy-dialog>
</template>
<script setup lang="jsx">
import { RequestAPI } from '@/api/__generated__'
import { useFormItem } from '@qiyin/hooks'
import to from 'await-to-js'
import {
  ElDescriptions,
  ElDescriptionsItem,
  ElForm,
  ElRadioGroup,
  ElSkeleton
} from 'element-plus'
import { isNil } from 'lodash-es'
import { defineComponent } from 'vue'

const open = defineModel({ default: true })
const emit = defineEmits(['confirm'])
const props = defineProps({
  row: {
    type: Object,
    default: () => ({})
  },
  typeset: {
    type: Object,
    default: null
  }
})

const innerFormRef = ref()
const dateRef = ref()
const { formItems, modelForm, getFormProps } = useFormItem([
  {
    label: '材料名称',
    key: 'sourceName',
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写材料名称'
      }
    ]
  },
  {
    label: '规格',
    key: 'sourceSpec',
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写规格'
      }
    ]
  },
  {
    label: '数量',
    key: 'sourceRealCount',
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写数量'
      }
    ]
  },
  {
    label: '单价(张)',
    key: 'sourceInputEachFee',
    props: {
      onInput(val) {
        modelForm.planAmount = (val * modelForm.sourceRealCount).toFixed(2)
      }
    },
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写单价'
      }
    ]
  },
  {
    label: '预估费用',
    key: 'planAmount',
    props: {
      onInput(val) {
        modelForm.sourceInputEachFee = (
          val / modelForm.sourceRealCount
        ).toFixed(2)
      }
    },
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写单价'
      }
    ]
  },
  {
    label: '预估到货时间',
    key: 'planTime',
    type: 'date',
    render(h, { modelForm, Component }) {
      return (
        <div class="flex relative w-full items-center">
          <Component onClick={() => {}} />
          <ElButton
            type="info"
            size="small"
            onClick={() => {
              dateRef.value.handleOpen()
            }}
            class="ml-1 absolute right-1 "
          >
            选择
          </ElButton>
        </div>
      )
    },
    props: {
      editable: false,
      ref: (el) => (dateRef.value = el),
      shortcuts: [
        {
          text: '今天',
          value: new Date()
        },
        {
          text: '明天',
          value: () => {
            const date = new Date()
            date.setTime(date.getTime() + 3600 * 1000 * 24)
            return date
          }
        },
        {
          text: '后天',
          value: () => {
            const date = new Date()
            date.setTime(date.getTime() + 3600 * 1000 * 24 * 2)
            return date
          }
        },
        {
          text: '三天后',
          value: () => {
            const date = new Date()
            date.setTime(date.getTime() + 3600 * 1000 * 24 * 3)
            return date
          }
        },

        {
          text: '四天后',
          value: () => {
            const date = new Date()
            date.setTime(date.getTime() + 3600 * 1000 * 24 * 4)
            return date
          }
        },
        {
          text: '五天后',
          value: () => {
            const date = new Date()
            date.setTime(date.getTime() + 3600 * 1000 * 24 * 5)
            return date
          }
        },

        {
          text: '六天后',
          value: () => {
            const date = new Date()
            date.setTime(date.getTime() + 3600 * 1000 * 24 * 6)
            return date
          }
        },

        {
          text: '一周后',
          value: () => {
            const date = new Date()
            date.setTime(date.getTime() + 3600 * 1000 * 24 * 7)
            return date
          }
        }
      ]
    },
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写预估到货时间'
      }
    ]
  },
  {
    label: '运费',
    key: 'expressFee'
  },
  {
    label: '税点',
    key: 'ratePoint'
  }
  
])

init()
function init() {
  for (let p in modelForm) {
    modelForm[p] = props.row[p]
  }
}

const FormContent = defineComponent(() => {
  return () => {
    return (
      <div>
        {
          <div>
            <ElForm
              ref={(el) => (innerFormRef.value = el)}
              {...getFormProps()}
              label-width={120}
              class="mt-2 grid grid-cols-2 gap-x-2"
              labelPosition="top"
            >
              <formItems />
            </ElForm>
          </div>
        }
      </div>
    )
  }
})
</script>

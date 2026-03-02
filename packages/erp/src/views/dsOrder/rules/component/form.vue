<template>
  <div>
    <el-form ref="formRef" label-width="120px" v-bind="getFormProps()" class="">
      <div class="grid grid-cols-2 gap-x-20 gap-y-2 items-start">
        <form-items :excludes="modelForm.ruleType === 0 ? typeElse : type0" />
      </div>
    </el-form>
  </div>
</template>

<script setup lang="jsx">
import { useFormItem, useCreateInstance } from '@/hooks'
import { ElInput, ElMessage } from 'element-plus'
import QyDialog from '@qiyin/components/qyDialog'
import StrategyList from '../../strategy'
import { isRef } from 'vue'

const createInstance = useCreateInstance()
const formRef = ref(null)
const prop = defineProps({
  detail: {
    type: Object,
    default: () => ({})
  },
  isDetail: {
    type: Boolean,
    default: false
  }
})

const type0 = 'flagCode,strategy'
const typeElse = 'timeOut'

const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  computed(() => {
    return [
      {
        label: '规则名称',
        key: 'ruleName',
        type: 'string',
        props: {
          disabled: prop.isDetail
        },
        value: prop.detail?.ruleName,
        rules: [
          {
            required: true,
            message: '请输入规则名称',
            trigger: 'change'
          }
        ]
      },
      {
        label: '类型',
        key: 'ruleType',
        type: 'select',
        props: {
          disabled: prop.isDetail
        },
        options: [
          { label: '标志规则', value: 0 },
          { label: '订单超时规则', value: 1 },
          { label: '设计超时规则', value: 2 }
        ],
        value: prop.detail?.ruleType,
        rules: [
          {
            required: true,
            message: '请选择规则',
            trigger: 'change'
          }
        ]
      },
      {
        label: '命中的标志码',
        key: 'flagCode',
        type: 'string',
        props: {
          disabled: prop.isDetail
        },
        value: prop.detail?.flagCode,
        rules: [
          {
            required: true,
            message: '请输入命中的标志码',
            trigger: 'change'
          }
        ]
      },
      {
        label: '策略',
        key: 'strategy',
        value: {},
        render(h, { modelForm }) {
          return (
            <div class="flex w-full">
              <ElInput
                class="w-full"
                model-value={modelForm.strategy.strategyName}
                onClick={() => {
                  handleSelectStrategy()
                }}
              ></ElInput>
              <ElButton
                type="primary"
                onClick={() => {
                  handleSelectStrategy()
                }}
              >
                选择
              </ElButton>
            </div>
          )
        }
      },
      {
        label: '超时时间(分钟)',
        key: 'timeOut',
        type: 'string',
        props: {
          disabled: prop.isDetail
        },
        value: prop.detail?.timeOut,
        rules: [
          {
            required: true,
            message: '请输入超时时间',
            trigger: 'change'
          }
        ]
      },
      {
        label: '是否启用',
        key: 'enabled',
        type: 'radio',
        props: {
          disabled: prop.isDetail
        },
        value: prop.detail?.enabled ?? 1,
        rules: [
          {
            required: true,
            message: '',
            trigger: 'change'
          }
        ],
        options: [
          { label: '启用', value: 1 },
          { label: '禁用', value: 0 }
        ]
      },
      {
        label: '备注',
        key: 'remark',
        type: 'string',
        props: {
          disabled: prop.isDetail,
          type: 'textarea'
        },
        value: prop.detail?.remark
      }
    ]
  }),
  {
    mapping: {
      id: null
    }
  }
)

defineExpose({
  modelForm: async () => {
    await formRef.value?.validate()
    return {
      ...modelForm,
      mapping: {
        id: modelForm.strategy.id
      }
    }
  }
})

function handleSelectStrategy() {
  const strategyRef = ref()
  createInstance((destroy) => {
    return (
      <QyDialog
        title="选择策略"
        width="80vw"
        onConfirm={() => {
          const rows = strategyRef.value.getSelectionRows()
          if (!rows.length || rows.length > 1) {
            return ElMessage.error('请选择一个策略')
          }
          modelForm.strategy = rows[0]
          destroy()
        }}
        onCancel={() => destroy()}
      >
        <StrategyList ref={(el) => (strategyRef.value = el)} />
      </QyDialog>
    )
  })
}
</script>

<style scoped></style>

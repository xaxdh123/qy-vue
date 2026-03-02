<template>
  <div>
    <el-form
      ref="formRef"
      label-width="120px"
      v-bind="getFormProps()"
    >
      <div class="grid grid-cols-1 gap-x-20 gap-y-2 items-start">
        <form-item v-for="(item, key) in modelForm" :key="key" :prop="key" />
      </div>
    </el-form>
  </div>
</template>

<script setup lang="jsx" name="rulesDetail">
  import to from 'await-to-js'
import { useFormItem, useCreateInstance } from '@/hooks'
const formRef = ref(null)
const createInstance = useCreateInstance()
  import { S3API } from '@api/index'
const prop = defineProps({
  detail: {
    type: Object,
    default: () => ({})
  },
  isDetail: {
    type: Object,
    default: false
  }
})
const formList = ref([
  {
    label: '步骤处理器编码',
    key: 'stepCode',
    type: 'string',
    props: {
        disabled: prop.isDetail
    },
    value: prop.detail?.stepCode,
    rules: [
      {
        required: true,
        message: '请输入策略编码',
        trigger: 'change'
      }
    ]
  },

  {
    label: '步骤名称/说明',
    key: 'stepName',
    type: 'string',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.stepName,
    rules: [
      {
        required: true,
        message: '请输入策略说明',
        trigger: 'change'
      }
    ]
  },

{
  label: '执行顺序',
  key: 'stepNo',
  type: 'string',
  props: {
    disabled: prop.isDetail
  },
  value: prop.detail?.stepNo,
  rules: [
    {
      required: true,
      message: '请输入策略说明',
      trigger: 'change'
    }
  ]
},
  {
    label: '是否启用',
    key: 'enabled',
    type: 'radio',
    value: +prop.detail?.enabled?? 0,
    props: {
      disabled: prop.isDetail
    },
    options: [
      { label: '启用', value: 1 },
      { label: '禁用', value: 0 }
    ],
    rules: [
      {
        required: true,
        trigger: 'change'
      }
    ]
  },
  {
    label: '执行方式',
    key: 'executionMethod',
    type: 'radio',
    value: +prop.detail?.executionMethod?? 0,
    props: {
      disabled: prop.isDetail
    },
    options: [
      { label: '自动', value: 1 },
      { label: '手动', value: 0 }
    ],
    rules: [
      {
        required: true,
        trigger: 'change'
      }
    ]
  },
])
const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  formList.value
)
console.log('2222', modelForm)
defineExpose({
  formRef,
  modelForm: async() => {
    let x = await  formRef.value?.validate()
    console.log({ x })
    return modelForm
  }
})
</script>

<style scoped></style>

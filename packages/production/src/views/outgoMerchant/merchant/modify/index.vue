<template>
  <div class="p-4">
    <el-form
      ref="formRef"
      v-bind="getFormProps()"
      label-width="110px"
      class="grid items-start grid-cols-2 gap-x-8"
    >
      <form-item
        v-for="(item, key) in modelForm"
        :key="key"
        :prop="key"
        :class="key === 'remark' ? 'row-span-2' : ''"
      />
    </el-form>
    <div class="flex justify-end mt-4">
      <el-button @click="emit('close')">取消</el-button>
      <el-button @click="submit" type="primary">修改</el-button>
    </div>
  </div>
</template>
<script setup lang="tsx">
import { OutgoAPI } from '@api/index'
import { useFormItem } from '@qiyin/hooks'
import to from 'await-to-js'
import { ref } from 'vue'
import { ElRadio, ElRadioGroup } from 'element-plus'

const emit = defineEmits(['close', 'submit', 'success'])
const formRef = ref()

const props = defineProps({
  merchant: {
    type: Object,
    default: null
  }
})

const { formItems, modelForm, getFormProps, formItem } = useFormItem([
  {
    label: '外发商名称',
    key: 'outgoMerchantName',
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
    label: '编码',
    key: 'outgoMerchantCode',
    type: 'string',
    props: {
      readonly: true,
      placeholder: '输入名称后自动填充',
      showWordLimit: true
    },
    rules: [
      {
        required: true,
        message: '请填写编码',
        trigger: 'change'
      }
    ]
  },
  {
    label: '联系人',
    key: 'merchantContactName',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请填写联系人',
        trigger: 'change'
      }
    ]
  },
  {
    label: '联系方式',
    key: 'merchantContactPhone',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请填写联系方式',
        trigger: 'change'
      }
    ]
  },
  {
    label: '联系地址',
    key: 'merchantContactArea',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请填写联系地址',
        trigger: 'change'
      }
    ]
  },
  {
    label: '邮箱',
    key: 'merchantContactAreaCode',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请填写联系地址编码',
        trigger: 'change'
      }
    ]
  },
  {
    label: '联系详细地址',
    key: 'merchantContactAddress',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请填写联系详细地址',
        trigger: 'change'
      }
    ]
  },
  {
    label: '排序',
    key: 'sortNo',
    type: 'string',
    value: 1,
    rules: [
      {
        required: true,
        message: '请填写排序',
        trigger: 'change'
      }
    ]
  },

  {
    label: '厂家类型',
    key: 'merchantType',
    render(h, { modelForm }) {
      return (
        <ElRadioGroup
          modelValue={modelForm.merchantType}
          onUpdate:modelValue={(val) => {
            modelForm.merchantType = val
          }}
        >
          <ElRadio label={0} size="small">
            制版外发商
          </ElRadio>
          <ElRadio label={1} size="small">
            材料供应商
          </ElRadio>
          <ElRadio label={2} size="small">
            工序外发商
          </ElRadio>
        </ElRadioGroup>
      )
    },
    rules: [
      {
        required: true,
        message: '请填写联系地址',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '备注',
    key: 'remark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 4
    }
  },
  {
    label: '状态',
    key: 'curStatus',
    type: 'radio',
    value: 0,
    options: [
      { label: '启用', value: 0 },
      { label: '禁用', value: -1 }
    ],
    rules: [
      {
        required: true,
        message: '请填写状态',
        trigger: 'change'
      }
    ]
  }
])

function init() {
  for (const prop in modelForm) {
    modelForm[prop] = props.merchant[prop]
  }
  console.log(modelForm, 90)
}

async function submit() {
  const valid = await formRef.value.validate()
  if (!valid) return
  const [err, res] = await to(
    OutgoAPI.updateOutgoMerchantMain({
      ...modelForm,
      outgoMerchantId: props.merchant.outgoMerchantId
    })
  )
  if (!err) {
    emit('success')
  }
}

init()
</script>
<style lang="scss"></style>

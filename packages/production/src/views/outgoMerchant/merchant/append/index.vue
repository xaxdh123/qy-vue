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
      <el-button @click="submit" type="primary">添加</el-button>
    </div>
  </div>
</template>
<script setup lang="tsx">
import { OutgoAPI } from '@api/index'
import { useFormItem, usePinyin } from '@qiyin/hooks'
import to from 'await-to-js'
import { ref, toRef, watch } from 'vue'
import { CODE_ENUM } from '@qiyin/enum'
import {
  provinceAndCityData,
  pcTextArr,
  regionData,
  pcaTextArr,
  CodeToText
} from 'element-china-area-data'
import { ElRadio, ElRadioGroup } from 'element-plus'

const emit = defineEmits(['close', 'submit', 'success'])
const formRef = ref()
const selectedOptions = ref([])

const props = defineProps({
  merchantType: {
    type: Number,
    default: 1
  }
})

const { formItems, modelForm, getFormProps, formItem } = useFormItem([
  {
    label: '外发商名称',
    key: 'outgoMerchantName',
    type: 'string',
    value: '',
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
    value: `${CODE_ENUM.MERCHANT_CODE}-`,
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
    render(h, { modelForm }) {
      return (
        <el-cascader
          class="w-full"
          options={regionData}
          modelValue={modelForm.merchantContactArea}
          onUpdate:modelValue={(val) => (modelForm.merchantContactArea = val)}
        ></el-cascader>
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
    label: '邮箱',
    key: 'merchantContactAreaCode',
    type: 'string',
    rules: [
      {
        type: 'email',
        required: true,
        message: '请输入正确的邮箱地址',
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
    label: '备注',
    key: 'remark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 4
    }
  },

  {
    label: '厂家类型',
    key: 'merchantType',
    value: props.merchantType,
    render(h, { modelForm }) {
      return (
        <ElRadioGroup
          modelValue={modelForm.merchantType}
          onUpdate:modelValue={(val) => {
            modelForm.merchantType = val
          }}
        >
          <ElRadio label="0" size="large">
            制版外发商
          </ElRadio>
          <ElRadio label="1" size="large">
            材料供应商
          </ElRadio>
          <ElRadio label="2" size="large">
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
  }
])

const firstLetter = usePinyin(toRef(modelForm, 'outgoMerchantName'))
watch(firstLetter, () => {
  modelForm.outgoMerchantCode = `${CODE_ENUM.MERCHANT_CODE}-${firstLetter.value}`
})

async function submit() {
  const valid = await formRef.value.validate()
  if (!valid) return
  const areaList = modelForm.merchantContactArea.map((code) => ({
    name: CodeToText[code],
    code
  }))
  const [err, res] = await to(
    OutgoAPI.saveOutgoMerchantMain({
      ...modelForm,
      merchantContactArea: areaList.map((i) => i.name).join(''),
      // merchantContactAreaCode: areaList.at(-1).code,
      merchantContactAreaCode: modelForm.merchantContactAreaCode,
      merchantType: modelForm.merchantType
    })
  )
  if (!err) {
    emit('success', modelForm)
  }
}
</script>
<style lang="scss"></style>

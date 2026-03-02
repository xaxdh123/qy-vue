<template>
  <div>
    <el-form
      ref="formRef"
      v-bind="getFormProps()"
      :rules="rules"
      label-position="top"
    >
      <div v-loading="addressLoading">
      <div class="rounded bg-gray-100 text-gray-400 text-xs px-4 py-3 text-center">
        地址、姓名、电话、邮编用空格分开
      </div>
        <el-input
          class="mt-2"
          type="textarea"
          :rows="4"
          v-model="address"
        ></el-input>
        <div class="flex justify-end mt-2"> <el-button type="primary"  @click="handleConfirm"> 智能识别地址 </el-button></div>
       
      </div>
      <div class="grid grid-cols-2 md:!grid-cols-1 gap-x-4 gap-y-2">
        <formItem v-for="(item, key) in modelForm" :key="key" :prop="key" />
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { useFormItem } from '@/hooks'
import { ref } from 'vue'
import { addressParse } from '@qiyin/utils'
import to from 'await-to-js'
const props = defineProps({
  row: {
    type: Object,
    default: () => ({})
  }
})

const rules = {
  posCode: [{ required: true, message: '请选择店铺编码', trigger: 'blur' }],
  refOid: [{ required: true, message: '请输入S3单号', trigger: 'blur' }],
  receiverName: [{ required: true, message: '请输入收件人', trigger: 'blur' }],
  receiverState: [{ required: true, message: '请输入省份', trigger: 'blur' }],
  receiverCity: [{ required: true, message: '请输入城市', trigger: 'blur' }],
  receiverAddress: [
    { required: true, message: '请输入详细地址', trigger: 'blur' }
  ],

  receiverDistrict: [
    { required: true, message: '请输入区/县', trigger: 'blur' }
  ],

}
const addressLoading=ref(false)
const address = ref('')
const formRef = ref()
const { modelForm, formItem, getFormProps } = useFormItem([
  {
    label: '店铺编码',
    key: 'posCode',
    type: 'string',
    props: { disabled: true },
    value: props.row?.posCode || ''
  },
  {
    label: 'S3单号',
    key: 'refOid',
    type: 'string',
    props: { disabled: true },
    value: props.row?.refOid || ''
  },
  {
    label: '收件人姓名',
    key: 'receiverName',
    type: 'string',
    value: props.row?.receiverName || ''
  },
  {
    label: '省',
    key: 'receiverState',
    type: 'string',
    value: props.row?.receiverState || ''
  },
  {
    label: '市',
    key: 'receiverCity',
    type: 'string',
    value: props.row?.receiverCity || ''
  },
  {
    label: '区/县',
    key: 'receiverDistrict',
    type: 'string',
    value: props.row?.receiverDistrict || ''
  },
  {
    label: '镇/乡',
    key: 'receiverTown',
    type: 'string',
    value: props.row?.receiverTown || ''
  },
  {
    label: '详细地址',
    key: 'receiverAddress',
    type: 'string',
    value: props.row?.receiverAddress || ''
  },
  {
    label: '手机号',
    key: 'receiverMobile',
    type: 'string',
    value: props.row?.receiverMobile || props.row?.mobile || ''
  },
  {
    label: '电话',
    key: 'receiverPhone',
    type: 'string',
    value: props.row?.receiverPhone || props.row?.phone || ''
  },
  {
    label: '邮编',
    key: 'receiverZip',
    type: 'string',
    value: props.row?.receiverZip || ''
  }
])

defineExpose({
  async validate() {
    // @ts-ignore
    return await formRef?.value?.validate()
  },
  getForm() {
    return modelForm
  }
})
async function handleConfirm() {
  addressLoading.value=true
  const [
    err,
    {
      data: { express_extract: val }
    }
  ] = await to(addressParse(address.value))
  if (err) {
    addressLoading.value=false
    return ElMessage.error('地址解析错误')
  }

  modelForm.receiverState = val.prov
  modelForm.receiverCity = val.city
  modelForm.receiverDistrict = val.district
  modelForm.receiverTown = val.town
  modelForm.address = `${val.prov ?? ''}${val.city ?? ''}${
    val.district ?? ''
  }${val.town ?? ''}`
  modelForm.receiverAddress = `${val.addr_info ?? ''}`
  modelForm.receiverName = `${val.per ?? ''}`
  modelForm.receiverMobile = `${val.tel ?? ''}`
   addressLoading.value=false
}
</script>

<style scoped></style>

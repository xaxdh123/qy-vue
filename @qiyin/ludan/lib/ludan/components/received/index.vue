<template>
  <div class=" flex justify-between items-start w-full">
    <span class = 'text-sm text-gray-500 ml-1 break-all mt-[2px]' v-if="showAddressFlag">
      {{ modelForm.flowRecvName }}
      {{ modelForm.flowRecvPhone }}
      {{ modelForm.flowRecvAddress }}
      {{ modelForm.flowRecvArea }}
    </span>
    <span v-else></span>
    <ElButton size="small" type="primary" plain @click="showAddress = true">修改地址</ElButton>
  </div>
  <Address :show="showAddress" @update:show="(val) => (showAddress = val)" @confirm="handleAddressConfirm" :row="detail" />
</template>
<script lang="jsx" setup>
import to from 'await-to-js'
import { OrderAPI } from '@api/index'
import { useFormItem } from '@lib/hooks'
import { defineExpose, watch } from 'vue'
import Address from '@lib/ludan/components/checkAddress'
const showAddress = ref(false)
const isChange = ref(true)
const emit = defineEmits(['addressData'])
const props = defineProps({
  detail: {
    type: Object
  },
  showAddressFlag: {
    type: Boolean,
    default: false
  }
})
const { modelForm, formItems, formItem, getFormProps, reset } = useFormItem([
  {
    label: '姓名',
    key: 'flowRecvName',
    type: 'string',
    props: {
      size: 'small',
      placeholder: '请输入姓名'
    },
    // rules: [
    //   {
    //     required: true,
    //     validator: (rule, value) => {
    //       if (value?.includes('*')) throw new Error('不能含 *')
    //       if (!value) throw new Error('请输入')
    //       return true
    //     }
    //   }
    // ]
  },
  {
    label: '电话',
    key: 'flowRecvPhone',
    type: 'string',
    props: {
      size: 'small',
      placeholder: '请输入电话'
    },
    // rules: [
    //   {
    //     required: true,
    //     validator: (rule, value) => {
    //       if (value?.includes('*')) throw new Error('不能含 *')
    //       if (!value) throw new Error('请输入')
    //       return true
    //     }
    //   }
    // ]
  },
  {
    label: '省市区',
    key: 'flowRecvAddress',
    type: 'string',
    props: {
      size: 'small',
      placeholder: '请输入省市区'
    },
    // rules: [
    //   {
    //     required: true,
    //     validator: (rule, value) => {
    //       if (value?.includes('*')) throw new Error('不能含 *')
    //       if (!value) throw new Error('请输入')
    //       return true
    //     }
    //   }
    // ]
  },
  {
    label: '详细地址',
    key: 'flowRecvArea',
    type: 'string',
    props: {
      size: 'small',
      placeholder: '请输入'
    },
    render(h, { row }) {
      return (
        <el-input size='small' v-model={modelForm.flowRecvArea}>
          {{
            append: () => (
              <el-button type="primary" size='small' onClick={smartParse}>
                智能解析
              </el-button>
            )
          }}
        </el-input>
      )
    },
    // rules: [
    //   {
    //     required: true,
    //     validator: (rule, value) => {
    //       if (value?.includes('*')) throw new Error('不能含 *')
    //       if (!value) throw new Error('请输入')
    //       return true
    //     }
    //   }
    // ]
  }
])
const addressRef = ref(null)
async function getForm() {
  return modelForm
}
watch(
  () => props.detail,
  (val) => {
    if (val.flowRecvAddress) modelForm.flowRecvAddress = val.flowRecvAddress
    if (val.flowRecvArea) modelForm.flowRecvArea = val.flowRecvArea
    if (val.flowRecvName) modelForm.flowRecvName = val.flowRecvName
    if (val.flowRecvPhone) modelForm.flowRecvPhone = val.flowRecvPhone
    emit('addressData', modelForm)
  },
  {
    deep: true
  }
)
function handleAddressConfirm(val) {
  if (val.flowRecvAddress) modelForm.flowRecvAddress = val.flowRecvAddress
  if (val.flowRecvArea) modelForm.flowRecvArea = val.flowRecvArea
  if (val.flowRecvName) modelForm.flowRecvName = val.flowRecvName
  if (val.flowRecvPhone) modelForm.flowRecvPhone = val.flowRecvPhone
  emit('addressData', modelForm)
  showAddress.value = false
}
function smartParse() {
  showAddress.value = true
}
async function validate() {
  return await addressRef.value?.validate()
}
async function changeAddress(params) {
  console.log(213, props.detail)
  if (!props.detail.systemOrderNoInfo) return
  let [err, res] = await to(OrderAPI.updateReceiver({
    receiverName: modelForm.flowRecvName,
    receiverPhone: modelForm.flowRecvPhone,
    receiverAddress: modelForm.flowRecvAddress,
    receiverDistrict: modelForm.flowRecvArea,
    refOid: props.detail.systemOrderNoInfo,
    posCode: props.detail.posCode
  }))
  if (!err) {

  }
}
defineExpose({
  getForm: async () => {
    return modelForm
  },
  validate
})
</script>
<style scoped>
/deep/.el-form .el-form-item__error {
  top: -14px;
  /* right: 40% !important; */
  left: 30px !important;
  transform: translate(0, -50%);
}
</style>

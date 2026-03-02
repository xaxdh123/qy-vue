<template>
  <qyDialog
    :modelValue="props.show"
    title="地址智能识别"
    width="94vw"
    :append-to-body="true"
    :before-close="handleClose"
    destroy-on-close
    @cancel="handleClose"
    @confirm="handleChange"
    @opened="opened"
  >
    <div class="h-[74vh]">
      <div
        class="rounded bg-gray-100 text-gray-400 text-xs px-4 py-2 text-center mb-2"
      >
        地址、姓名、电话用空格分开
      </div>
      <el-input
        v-model="address"
        type="textarea"
        :rows="3"
        placeholder="请输入完整地址信息"
      />
      <div class="flex justify-end mt-1">
        <el-button type="primary" :loading="isLoading" size="small" @click="handleConfirm">
          识别
        </el-button>
        
      </div>
      <el-form
        ref="formRef"
        v-bind="getFormProps()"
        :rules="rules"
        label-position="top"
        class="[&_.el-form-item\_\_label]:mb-0"
      >
        <div class="grid grid-cols-4 md:!grid-cols-2 gap-x-1">
          <formItem v-for="(item, key) in modelForm" :key="key" :prop="key" />
        </div>
      </el-form>
    </div>
  </qyDialog>
</template>
<script lang="jsx" setup>
import to from 'await-to-js'
import { useFormItem } from '@qiyin/hooks'
import { addressParse } from '@qiyin/utils/app'
import { OrderAPI, DeliveryAPI } from '@api/index'

const isLoading = ref(false)
const emit = defineEmits(['update:show', 'confirm'])

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: () => ({})
  }
})
const address = ref('')

function handleClose() {
  emit('update:show', false)
  reset()
}
const rules = {
  posCode: [{ required: false, message: '请选择店铺编码', trigger: 'blur' }],
  refOid: [{ required: false, message: '请输入S3单号', trigger: 'blur' }],
  receiverName: [{ required: true, message: '请输入收件人', trigger: 'blur' }],
  receiverState: [{ required: true, message: '请输入省份', trigger: 'blur' }],
  receiverCity: [{ required: true, message: '请输入城市', trigger: 'blur' }],
  receiverAddress: [
    { required: true, message: '请输入详细地址', trigger: 'blur' }
  ],
  receiverMobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' }
  ],
  receiverDistrict: [
    { required: true, message: '请输入区/县', trigger: 'blur' }
  ],
  receiverTown: [{ required: true, message: '请输入镇/乡', trigger: 'blur' }]
}

const formRef = ref()
const { modelForm, formItem, getFormProps, reset } = useFormItem([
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
watch(
  () => props.row,
  (val) => {
    if (val.posCode) modelForm.posCode = val.posCode
    if (val.systemOrderNoInfo) modelForm.refOid = val.systemOrderNoInfo
  },
  {
    deep: true
  }
)
async function handleConfirm() {
  const [err, res] = await to(addressParse(address.value))
  if (err) {
    return ElMessage.error('地址解析错误')
  }
  if (res?.data?.express_extract) {
    modelForm.receiverState = res.data.express_extract.prov
    modelForm.receiverCity = res.data.express_extract.city
    modelForm.receiverDistrict = res.data.express_extract.district
    modelForm.receiverTown = res.data.express_extract.town
    modelForm.receiverAddress = `${res.data.express_extract.addr_info ?? ''}`
    modelForm.receiverName = `${res.data.express_extract.per ?? ''}`
    modelForm.receiverMobile = `${res.data.express_extract.tel ?? ''}`
    // handleClose()
  }
}
async function handleChange(params) {
  await formRef?.value?.validate()
  //  触发 修改 地址 接口
  if(modelForm.posCode && modelForm.refOid) {
    let [err, res] = await to(
      DeliveryAPI.updateReceiver({
        ...modelForm
      })
    )
    if (!err) {
      emit('confirm', {
        flowRecvAddress: `${modelForm.receiverState ?? ''}${
          modelForm.receiverCity ?? ''
        }${modelForm.receiverDistrict ?? ''}
        ${modelForm.receiverTown ?? ''}`,
        flowRecvArea: `${modelForm.receiverAddress ?? ''}`,
        flowRecvName: `${modelForm.receiverName ?? ''}`,
        flowRecvPhone: `${modelForm.receiverMobile ?? ''}`
      })
    }
  } else {
    emit('confirm', {
      flowRecvAddress: `${modelForm.receiverState ?? ''}${
        modelForm.receiverCity ?? ''
      }${modelForm.receiverDistrict ?? ''}
      ${modelForm.receiverTown ?? ''}`,
      flowRecvArea: `${modelForm.receiverAddress ?? ''}`,
      flowRecvName: `${modelForm.receiverName ?? ''}`,
      flowRecvPhone: `${modelForm.receiverMobile ?? ''}`
    })
  }
}
function opened() {
}
defineExpose({
  async validate() {
    // @ts-ignore
    return await formRef?.value?.validate()
  },
  modelForm
})
</script>
<style scoped></style>

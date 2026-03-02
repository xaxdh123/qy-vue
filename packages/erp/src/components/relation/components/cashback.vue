<template>
  <qy-dialog
    title="返现单"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="900px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div class="w-[600px] mx-auto">
      <el-form :model="form" ref="formRef" label-width="120px" :rules="rules">
        <el-form-item label="收款账户名称" prop="accountName">
          <el-input
            v-model="form.accountName"
            placeholder="请输入收款账户名称"
          />
        </el-form-item>
        <el-form-item label="收款账户账号" prop="accountNo">
          <el-input v-model="form.accountNo" placeholder="请输入收款账户账号" />
        </el-form-item>
        <el-form-item label="收款账户类别" prop="accountType">
          <el-select
            v-model="form.accountType"
            placeholder="请选择收款账户类别"
          >
            <el-option
              v-for="item in accountTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="返现金额" prop="cashbackAmount">
          <el-input
            v-model="form.cashbackAmount"
            placeholder="请输入返现金额"

          />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入备注"
          />
        </el-form-item>
        <el-form-item label="返现凭证" prop="voucherUrl">
         
          <MaterialRemark
            class="ml-2"
            :multiple="true"
            :modelValue="imgList"
            ref="materialRemarkRef"
          />
          
        </el-form-item>
      </el-form>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from '@qiyin/components/qyDialog'
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import FlowAPI from '@/api/__generated__/Flow'
import { getToken } from '@/utils/auth'
import to from 'await-to-js'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
import MaterialRemark from '@qiyin/components/CopyImgUpload/index.vue'
import { iterate } from 'localforage'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },

  data: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close', 'save'])
const form = reactive({
  cashbackAmount: '',
  accountType: '',
  accountName: '',
  accountNo: '',
  remark: '',
  voucherUrl: []
})
const action = ref(import.meta.env.VITE_APP_BASE_API + 'request/upload')
const formRef = ref(null)
const loading = ref(false)
const imgList = ref([])
const   materialRemarkRef = ref(null)
const accountTypeList = ref([
  {
    label: '支付宝',
    value: 'ALIPAY'
  },
  {
    label: '微信',
    value: 'WECHAT'
  },
  {
    label: '线下支付',
    value: 'BANK CARD'
  },
  {
    label: '对公',
    value: 'OTHER'
  }
])
const rules = {
  accountType: [
    { required: true, message: '请选择收款账户类别', trigger: 'change' }
  ],
  cashbackAmount: [
    { required: true, message: '请输入返现金额', trigger: 'blur' }
  ],
  voucherUrl: [{ required: true, message: '请上传返现凭证', trigger: 'change' }]
}
const init = async () => {
  if (props.data) {
    console.log(props.data, 111)
    Object.assign(form, props.data)
    form.cashbackAmount = form.cashbackAmount / 100
    imgList.value = form.voucherUrl.split(',')
    console.log(imgList.value, 'imgList.value')
  }
}

const handleClosed = () => {
  emit('close')
}
const submit = async () => {
  console.log(materialRemarkRef.value.fullPathList, 111)
  form.voucherUrl = materialRemarkRef.value.fullPathList.join(',')
  let validate=await formRef.value.validate()
  if (validate) {
    console.log(validate, 111)
    const body = {
      ...form,
      cashbackAmount: form.cashbackAmount * 100
    }

    emit('save', body)
  }
}

const voucherUrlChange = (val) => {
  console.log(val, 111)
  // function extractImageUrl(str) {
  //   const match = str.match(/\[url:(.*?)\]/)
  //   return match ? match[1] : ''
  // }


  form.voucherUrl.push(val) 
}
const uploadError = () => {
  ElMessage.error('上传失败')
}
</script>
<style>
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 280px;
  height: 280px;
  text-align: center;
}
.avatar-uploader .avatar {
  width: 280px;
  height: 280px;
  display: block;
}
</style>

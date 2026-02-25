<template>
  <qyDialog
    show-fullscreen
    v-model="props.open"
    title="处理外发单"
    @confirm="submit"
    @cancel="emit('close')"
  >
  <div class="font-bold ">附图</div>
  <div class="mx-auto w-[300px]">
        <el-upload
          class="mx-auto [&_.el-upload]:w-full [&_.avatar-uploader-icon]:h-[300px] [&_.avatar-uploader-icon]:w-[300px] [&_.avatar-uploader-icon]:text-[3rem] [&_.el-upload]:justify-start"
          :show-file-list="false"
          :http-request="(opts) => uploadImage(opts)"
          ref="uploadRef"
          accept="image/*"
          list-type="picture"
        >
          <img
            v-if="form.sendRecvPicRecord"
            :src="form.sendRecvPicRecord"
            class="avatar w-[300px] h-[300px]"
          />
          <el-icon
          v-else
            class="avatar-uploader-icon border border-dashed border-gray-300 w-[300px] h-[300px]"
          >
            <Plus />
          </el-icon>
        </el-upload>
        <MaterialRemark
          class="w-[200px] mt-3"
          :rows="1"
          size="small"
          :defaultImage="form.sendRecvPicRecord"
          @change="pasteImage"
        />
      </div>
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      class="mt-6"
      label-width="80"
    >
    
      <el-form-item label="外发厂家" prop="outgoMerchant" class="w-full">
        <el-input class="w-full" :value="form.outgoMerchantName" disabled>
        </el-input>
      </el-form-item>
      <el-form-item label="完成人员" prop="outgoFollowUser">
        <el-input
          class="w-full"
          :value="form.outgoFollowUserName"
         
          disabled
        >
        </el-input>
      </el-form-item>

      <div class="rounded mb-2">
        <el-form-item label="外发事项" prop="completeAction">
          <el-input
            v-model="form.completeAction"
        
            disabled
          >
          </el-input>
        </el-form-item>
      </div>
      <el-form-item class="mt-4" label="产生费用" prop="outgoFeeRecord">
        <el-input v-model="form.outgoFeeRecord" disabled></el-input>
      </el-form-item>
    </el-form>
  </qyDialog>
</template>

<script setup>
import qyDialog from '@qiyin/components/qyDialog'
import { OutgoAPI } from '@api/index'
import { QiyinAPI } from '@/api/system'
import to from 'await-to-js'
import * as imageConversion from 'image-conversion'
import MaterialRemark from '@qiyin/components/remarkImage/index.vue'
import { parseRemarkText } from '@qiyin/components/remarkImage'
import { compressImage, isNumber } from '@qiyin/utils'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  data: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close', 'save'])
const form = reactive({
  outgoOrderNo: '',
  outgoFollowUser: null,
  outgoMerchant: 0,
  outgoMerchantName: '',
  outgoOpeator: 0,
  outgoOpeateTime: '',
  completeAction: '',
  completeProcess: '',
  sendRecvPicRecord: '',
  outgoFeeRecord: 0
})
const init = async () => {
  let err, res
  ;[err, res] = await to(
    OutgoAPI.getDetails({
      outgoOrderNo: props.data.outgoOrderNo
    })
  )
  if (!err) {
    Object.assign(form, res.data)
  }
}
async function uploadImage(opts) {
  const file = await preCompressImage(opts.file)
  const res = await QiyinAPI.upload(file)
  form.sendRecvPicRecord = res.urls

}
async function preCompressImage(file) {
  const [err, blob] = await to(compressImage(file))
  if (err) {
    console.error('图片压缩失败:', error)
    return
  }
  const fileName = blob.name // 可以根据需要修改文件名
  const compressedFile = new File([blob], fileName, { type: blob.type }) // 将Blob转换为File// 将压缩后的图片保存到表单中
  return compressedFile // 将压缩后的图片保存到表单中
}
function pasteImage(text) {
  console.log(text, 66)
  const { imageUrl } = parseRemarkText(text)
  if (imageUrl) {
    form.sendRecvPicRecord = imageUrl
  }else{
    form.sendRecvPicRecord = ''
  }
}
const submit=async()=>{
  emit('save', form)
}
init()
</script>

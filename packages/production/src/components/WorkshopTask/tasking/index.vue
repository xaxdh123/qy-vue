<template>
  <div>
    <el-skeleton :loading="loading" animated :count="1">
      <template #template>
        <div class="flex flex-col gap-4">
          <el-skeleton-item
            variant="image"
            style="width: 300px; height: 300px"
          />
          <el-skeleton-item variant="text" style="width: 100%" />
          <el-skeleton-item variant="text" style="width: 100%" />
          <el-skeleton-item variant="text" style="width: 100%" />
          <el-skeleton-item variant="text" style="width: 100%" />
          <el-skeleton-item variant="button" style="width: 100%" />
        </div>
      </template>
      <template #default>
        <div
          v-if="!loading"
          class="flex justify-center items-center flex-col relative"
        >
          <div class="absolute top-0 left-0 font-bold">附图</div>
          <el-form
            v-if="curIndex === 1"
            ref="formRef"
            :model="form"
            :rules="rules"
            class="flex justify-center mx-auto"
          >
            <el-form-item>
              <el-upload
                class="mx-auto [&_.el-upload]:w-full [&_.avatar-uploader-icon]:h-[300px] [&_.avatar-uploader-icon]:w-[300px] [&_.avatar-uploader-icon]:text-[3rem] [&_.el-upload]:justify-start"
                :show-file-list="false"
                :http-request="(opts) => uploadImage(opts)"
                ref="uploadRef"
                accept="image/*"
                list-type="picture"
              >
                <el-icon
                  class="avatar-uploader-icon border border-dashed border-gray-300"
                >
                  <Plus />
                </el-icon>
              </el-upload>
              <MaterialRemark
                class="w-[200px]"
                :rows="1"
                size="small"
                @change="pasteImage"
              />
            </el-form-item>
          </el-form>
          <cropperView
            ref="cropperRef"
            v-if="curIndex === 2"
            :file="imgFile"
            @select-img=""
            @success="
              ({ taskTargetCount }) => {
                form.taskTargetCount = taskTargetCount
              }
            "
          >
            <el-upload
              :auto-upload="false"
              :show-file-list="false"
              @change="handleFileChange"
              ref="uploadRef"
              accept="image/*"
              list-type="picture"
            >
              <template #trigger>
                <el-button type="primary" class="w-full shadow !mx-0 mb-2"
                  >选择图片
                </el-button>
              </template>
            </el-upload>
          </cropperView>
          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            class="mt-6 w-full"
            label-width="80"
            label-position="top"
          >
            <el-form-item
              label="使用机器"
              prop="taskTargetMachine"
              class="w-full"
            >
              <el-select v-model="form.taskTargetMachine" class="w-full">
                <el-option
                  v-for="machine in processDetail?.machineList"
                  :key="machine.workshopMachineNo"
                  :label="machine.workshopMachineName"
                  :value="machine.workshopMachineId"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="完成人员" prop="taskTargetUser">
              <el-checkbox-group v-model="form.taskTargetUser">
                <el-checkbox
                  class="w-10"
                  v-for="user in workshopDetail?.workshopUser"
                  :label="user.nickName.slice(0, 3)"
                  :value="user.userId"
                >
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <div
              :class="
                processDetail?.craftProcessCode == 'CP-QZGX'
                  ? 'relative flex'
                  : 'relative'
              "
            >
              <el-form-item
                label="刀数"
                prop="numberOfCuts"
                v-if="processDetail?.craftProcessCode == 'CP-QZGX'"
              >
                <el-input
                  v-model="form.numberOfCuts"
                  class="flex-shrink-0 mr-4"
                  placeholder="请输入刀数"
                ></el-input>
              </el-form-item>
              <el-form-item label="完成数量" prop="taskTargetCount">
                <el-input
                  v-model="form.taskTargetCount"
                  :placeholder="`默认：${taskDetail.orderExtra.taskOrderPlanOutputCount}`"
                ></el-input>
                <span
                  class="absolute right-0 bottom-9"
                  text
                  size="small"
                  type="primary"
                  @click="
                    () => {
                      form.taskTargetCount =
                        taskDetail.orderExtra.taskOrderPlanOutputCount
                    }
                  "
                >
                  每人预估报工数:{{
                    form.taskTargetUser.length
                      ? Math.floor(
                          taskDetail.orderExtra.taskOrderPlanOutputCount /
                            form.taskTargetUser.length
                        )
                      : '-'
                  }}
                </span>
              </el-form-item>
            </div>

            <el-form-item label="额外费用" prop="taskActualAmount">
              <el-input v-model="form.taskActualAmount" :formatter="formatter">
              </el-input>
            </el-form-item>
             <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark"  type="textarea" >
              </el-input>
            </el-form-item>
            <el-form-item v-if="showSubmit">
              <el-button
                type="primary"
                class="w-full"
                @click="submit"
                :loading="btnLoading"
                >提交
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </template>
    </el-skeleton>
  </div>
</template>
<script lang="jsx" setup>
import MaterialRemark from '@qiyin/components/remarkImage/index.vue'

import { ref, reactive } from 'vue'
import { RequestAPI, TaskAPI } from '@api/index'
import { QiyinAPI } from '@/api/system'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { compressImage, isNumber } from '@qiyin/utils'
import * as imageConversion from 'image-conversion'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'
import cropperView from './cropper.vue'
import { useRoute, useRouter } from 'vue-router'
import { inputAmountFormatter } from '@qiyin/utils'
import useUserStore from '@/store/modules/user'
import { parseRemarkText } from '@qiyin/components/remarkImage'

const props = defineProps({
  taskOrderNo: String,
  showSubmit: {
    type: Boolean,
    default: true
  }
})

const formatter = inputAmountFormatter()

const userStore = useUserStore()
const curIndex = ref(1)
const route = useRoute()
const router = useRouter()
const cropperRef = ref()
const uploadRef = ref()

const emit = defineEmits(['submit', 'success'])

const taskDetail = ref({
  workshopCode: '',
  taskOrderNo: '',
  processCode: ''
})

defineExpose({
  async getBody() {
    return new Promise((resolve) => {
      const image = cropperRef.value.getImage()
      image.toBlob(async (blob) => {
        const file = new File([blob], 'image.png', { type: 'image/png' })
        const uploadRes = await QiyinAPI.upload(file)

        const taskRecordImage = uploadRes.urls
        resolve({
          ...form,
          taskRecordImage,
          taskOrderNo: taskDetail.value.taskOrderNo,
          taskActualAmount: +`${form.taskActualAmount}`.replace(/,/g, '') * 100
        })
      })
    })
  },
  validate
})

const image = ref()
const isfinish = ref(false)
const formRef = ref(null)
const btnLoading = ref(false)
const loading = ref(true)
const processDetail = ref(null)
const workshopDetail = ref(null)
const imgFile = ref()
const form = reactive({
  taskOrderNo: taskDetail.value.taskOrderNo,
  taskTargetUser: [],
  taskTargetCount: undefined,
  taskRecordImage: '',
  taskTargetMachine: undefined,
  taskActualAmount: undefined,
  numberOfCuts: '',
  remark:''
})

const rules = reactive({
  taskTargetMachine: [
    { required: true, message: '请选择使用机器', trigger: 'change' }
  ],
  taskTargetUser: [
    { required: true, message: '请选择完成人员', trigger: 'change' }
  ],
  taskRecordImage: [{ required: true, message: '请添加附图', trigger: 'blur' }]
})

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

async function handleFileChange(uploadFile) {
  const file = await preCompressImage(uploadFile.raw)
  const res = await QiyinAPI.upload(file)
  imgFile.value = res.urls
  // imgFile.value = uploadFile
  curIndex.value = 2
}

async function init() {
  loading.value = true
  await getForm()
  let err, res
  ;[err, res] = await to(
    RequestAPI.getProcessDetails({
      code: taskDetail.value.processCode
    })
  )
  if (!err) {
    processDetail.value = res.data
    processDetail.value.machineList = processDetail.value.machineList || [
      {
        workshopMachineName: '无',
        workshopMachineId: 0
      }
    ]
    form.taskTargetMachine =
      processDetail.value.machineList[0].workshopMachineId
  }
  ;[err, res] = await to(
    RequestAPI.getWorkshopDetails({
      code: taskDetail.value.workshopCode
    })
  )
  if (!err) {
    workshopDetail.value = res.data
    if (res.data.workshopUser.map((i) => i.userId).includes(userStore.userId)) {
      form.taskTargetUser = [userStore.userId]
    }
  }

  loading.value = false
}

async function getForm() {
  let err, res
  ;[err, res] = await to(TaskAPI.getDetails({ taskOrderNo: props.taskOrderNo }))
  if (!err) {
    taskDetail.value = res.data.produceTaskOrderVoList[0]
  }
}

async function uploadImage(opts) {
  const file = await preCompressImage(opts.file)
  const res = await QiyinAPI.upload(file)
  imgFile.value = res.urls
  curIndex.value = 2
}

async function validate() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) throw new Error('请确认表单完整')
  const image = cropperRef.value.getImage()
  if (!image) throw new Error('请上传附图')
}

async function submit() {
  let err, res
  ;[err, res] = await to(validate())
  if (err) {
    ElMessage.error(err.message)
  }
  btnLoading.value = true
  try {
    // const image = cropperRef.value.getImage()
    // image.toBlob(async (blob) => {
    //   const file = new File([blob], 'image.png', { type: 'image/png' })
    //   const uploadRes = await QiyinAPI.upload(file)

    
    // })
      form.taskRecordImage ='https://private.qiyinbz.com:31415/permission-api/profile/upload/2026/01/26/_20260126135349A689.png'
      ;[err, res] = await to(
        TaskAPI.saveTaskOrderRecordV2({
          ...form,
          taskOrderNo: taskDetail.value.taskOrderNo,
          taskTargetUser: form.taskTargetUser.join(','),
          taskTargetCount: form.taskTargetCount
            ? form.taskTargetCount
            : taskDetail.value.orderExtra.taskOrderPlanOutputCount,
          taskActualAmount: +`${form.taskActualAmount}`.replace(/,/g, '') * 100
        })
      )
      btnLoading.value = false

      if (!err) {
        ElMessage.success(res.msg)
        emit('success')
      }
  } catch (e) {
    alert('图片处理出错')
    btnLoading.value = false
  }
}

function pasteImage(text) {
  const { imageUrl } = parseRemarkText(text)
  if (imageUrl) {
    imgFile.value = imageUrl
    curIndex.value = 2
  }
}

init()
</script>
<style lang="scss">
#crop-img-wrapper {
  .cropper-crop-box {
    &::after {
      content: ' ';
      position: absolute;
      border: 3px dashed red;
      width: 40%;
      height: 20%;
      left: 30%;
      top: 40%;
    }
  }
}
</style>

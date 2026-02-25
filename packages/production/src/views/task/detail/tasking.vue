<template>
  <div>
    <div v-if="!loading" class="flex justify-center items-center flex-col">
      <div class="font-bold mt-2">
        生产任务单号: {{ taskDetail.taskOrderNo }}
      </div>
      <el-form
        v-if="curIndex === 1"
        ref="formRef"
        :model="form"
        :rules="rules"
        class="mt-6"
      >
        <el-form-item>
          <el-upload
            class="[&_.el-upload]:w-full [&_.el-upload]:justify-start rounded-full"
            :auto-upload="false"
            :show-file-list="false"
            @change="handleFileChange"
            accept="image/*"
            list-type="picture"
          >
            <el-icon
              class="avatar-uploader-icon border border-dashed border-gray-300"
              style="border-radius: 50%"
            >
              <Plus />
            </el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      <cropperView
        v-if="curIndex === 2"
        :file="imgFile"
        @success="
          ({ taskRecordImage, taskTargetCount }) => {
            form.taskTargetCount = taskTargetCount
            form.taskRecordImage = taskRecordImage
            curIndex = 3
          }
        "
      />
      <div v-if="curIndex === 4">
        <p class="text-red-600 text-center text-lg">
          任务单是否已完成或物料已用完？
        </p>
        <div class="my-2 flex items-center text-sm justify-center">
          <el-button
            type="success"
            @click="finishSubmit"
            style="
              width: 30vw;
              height: 30vw;
              border-radius: 50%;
              border: 3vw solid #abffac;
            "
            >确定
          </el-button>
          <el-button
            style="
              width: 30vw;
              height: 30vw;
              border-radius: 50%;
              border: 3vw solid #88c2ff;
            "
            type="primary"
            @click="
              () => {
                router.push({ name: 'TaskOrderList' })
              }
            "
            >取消
          </el-button>
        </div>
      </div>
      <el-form
        v-if="curIndex === 3"
        ref="formRef"
        :model="form"
        :rules="rules"
        class="mt-6"
        label-width="80"
      >
        <el-form-item label="使用机器" prop="taskTargetMachine" class="w-full">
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
          <el-radio-group v-model="form.taskTargetUser">
            <el-radio
              class="w-10"
              v-for="user in workshopDetail?.workshopUser"
              :key="user.wxworkId"
              :label="user.userId"
            >
              {{ user.nickName.slice(0, 3) }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="完成数量" prop="taskTargetCount">
          <el-input v-model="form.taskTargetCount"></el-input>
        </el-form-item>
        <el-form-item label="额外费用" prop="taskActualAmount">
          <el-input v-model="form.taskActualAmount" :formatter="formatter">
          </el-input>
        </el-form-item>
        <el-form-item label="附图" prop="taskRecordImage">
          <el-upload
            class="avatar-uploader"
            :show-file-list="false"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept="image/*"
            list-type="picture"
            disabled
          >
            <img
              v-if="form.taskRecordImage"
              :src="form.taskRecordImage"
              class="avatar"
            />
            <el-icon v-else class="avatar-uploader-icon">
              <Plus />
            </el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item>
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
  </div>
</template>
<script lang="tsx" setup>
import {
  computed,
  ref,
  reactive,
  onMounted,
  watch,
  watchPostEffect,
  watchEffect,
  h,
  nextTick
} from 'vue'
import { RequestAPI, TaskAPI } from '@api/index'
import { QiyinAPI } from '@/api/system'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { isNumber } from '@qiyin/utils'
import * as imageConversion from 'image-conversion'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'
import format from 'number-format.js'
import mitt from './content'
import cropperView from './cropper.vue'
import { useRoute, useRouter } from 'vue-router'
import { inputAmountFormatter } from '@qiyin/utils'

const formatter = inputAmountFormatter()
const props = defineProps({
  details: {
    type: Object,
    default: null
  },
  file: {
    type: Object,
    default: null
  }
})

const curIndex = ref(1)
const route = useRoute()
const router = useRouter()

const emit = defineEmits(['submit'])

const taskDetail = ref({
  workshopCode: '',
  taskOrderNo: '',
  processCode: ''
})

const isfinish = ref(false)
const formRef = ref(null)
const btnLoading = ref(false)
const loading = ref(true)
const processDetail = ref(null)
const workshopDetail = ref(null)
const imgFile = ref()
const form = reactive({
  taskOrderNo: taskDetail.value.taskOrderNo,
  taskTargetUser: undefined,
  taskTargetCount: undefined,
  taskRecordImage: '',
  taskTargetMachine: undefined,
  taskActualAmount: undefined
})

const rules = reactive({
  taskTargetMachine: [
    { required: true, message: '请选择使用机器', trigger: 'change' }
  ],
  taskTargetUser: [
    { required: true, message: '请选择完成人员', trigger: 'change' }
  ],
  taskTargetCount: [
    { required: true, message: '请填写完成数量', trigger: 'blur' }
  ],
  taskRecordImage: [{ required: true, message: '请添加附图', trigger: 'blur' }]
})

function handleFileChange(uploadFile) {
  imgFile.value = uploadFile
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
  }

  loading.value = false
}

async function getForm() {
  let err, res
  ;[err, res] = await to(
    TaskAPI.getDetails({ taskOrderNo: route.query.taskOrderNo as string })
  )
  if (!err) {
    taskDetail.value = res.data.produceTaskOrderVoList[0]
  }
}

async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  btnLoading.value = true
  const [err, res] = await to(
    TaskAPI.saveTaskOrderRecordV2({
      ...form,
      taskOrderNo: taskDetail.value.taskOrderNo,
      taskActualAmount: +`${form.taskActualAmount}`.replace(/,/g, '') * 100
    })
  )
  if (!err) {
    if (res.data.needNext) {
      curIndex.value = 4
    } else {
      ElMessage.success(res.msg)
      router.push({
        name: 'TaskOrderList'
      })
    }
  }
  btnLoading.value = false
}

async function finishSubmit() {
  const res = await TaskAPI.completeTask(taskDetail.value)
  if (res.code === 200) {
    ElMessage.success('提交成功')
    router.push({
      name: 'TaskOrderList'
    })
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

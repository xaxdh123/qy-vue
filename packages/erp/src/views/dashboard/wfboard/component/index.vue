<template>
  <div>
    <div class="app-container">
      <div :class="!props.showSubmit ? 'w-9/12 mx-auto' : 'w-full'">
        <div class="flex items-center">
          <router-link
            v-if="!props.showSubmit"
            :to="{ name: 'WfRecord' }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h1>{{ title[route.name] }}</h1>
          </router-link>
        </div>
        <el-form
          ref="formRef"
          :label-width="100"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <el-col>
            <el-form-item label="上传文件" prop="uploadFileUrl">
              <el-upload
                class="w-full"
                :show-file-list="false"
                :http-request="(opts) => uploadImage(opts)"
              >
                <div
                  v-if="form.uploadFileUrl"
                  class="w-full border border-gray-300 border-solid flex justify-between p-4"
                >
                  <div class="w-[85%]">
                    <div>
                      文件：<span class="text-green-600">{{
                        form.uploadFileName
                      }}</span>
                    </div>
                    <div>
                      文件大小：<span class="text-green-600">{{
                        formatFileSize(form.uploadFileSize)
                      }}</span>
                    </div>
                  </div>
                  <div class="text-gray-400">
                    <el-icon><Warning /></el-icon> 点击修改
                  </div>
                </div>
                <el-button
                  v-else
                  type="primary"
                  class="w-[150px]"
                  :loading="imgUploading"
                  >点击上传文件</el-button
                >
              </el-upload>
            </el-form-item>
            <el-form-item label="外发商" prop="outgoMerchant">
              <!-- <el-input
                v-model="form.outgoMerchant"
                placeholder="请输入外发商"
                :disabled="isReadonly"
              /> -->
              <el-autocomplete
                v-model="form.outgoMerchant"
                :fetch-suggestions="querySearch"
                clearable
                class="inline-input w-50"
                placeholder="文件名称"
                @select="handleSelect"
              />
            </el-form-item>
            <el-form-item label="金额" prop="uploadOrderAmount">
              <el-input
                v-model="form.uploadOrderAmount"
                placeholder="请输入金额"
              />
            </el-form-item>
            
            <el-form-item v-if="props.showSubmit" label="状态" prop="curStatus">
              <el-select v-model="form.curStatus">
                <el-option
                  v-for="opt in opts"
                  :key="opt.value"
                  :value="opt.value"
                  :label="opt.label"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              v-if="props.showSubmit"
              label="本地报价"
              prop="diansanOrderAmount"
            >
              <el-input
                v-model="form.diansanOrderAmount"
                placeholder="请输入金额"
              />
            </el-form-item>
            <div class="w-full text-center">
              <el-button
                v-show="message && !props.showSubmit"
                @click="forceAdd"
                type="danger"
                class="w-[150px]"
                :loading="imgUploading"
                >强制上传</el-button
              >
            </div>
          </el-col>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import to from 'await-to-js'
import { OutgoRecordAPI } from '@api/index'
import { ElMessage, dayjs } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useBottomBar, useReload } from '@qiyin/hooks'
import { afterSubmit } from '@/hooks'
import { useCol, useHeight, useCreateInstance } from '@qiyin/hooks'
import clsx from 'clsx'
import { getCurrentInstance } from 'vue'

import { request } from '@qiyin/utils'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  showSubmit: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: () => ({})
  },
  title: {
    type: String,
    default: '添加选值'
  },
  startTime: {
    type: String,
    default: null
  }
})
const createInstance = useCreateInstance()
const imgUploading = ref(false)

const useSubmit = afterSubmit()

const submitLoading = ref(false)
const route = useRoute()
const title = reactive({
  WfboardAppend: '新增外发',
  WfboardEdit: '编辑外发',
  WfboardDetail: '外发详情'
})
const opts = [
  { label: '待下载', value: 0 },
  { label: '已下载', value: 1 },
  { label: '已确认', value: 2 }
]
const form = reactive(
  props.showSubmit
    ? props.data
    : {
        outgoMerchant: '',
        uploadFileName: '',
        uploadFileSize: 0,
        uploadFileUrl: '',
        uploadOrderAmount: 0,
        curStatus: 0,
        diansanOrderAmount: 0
        // diansanOrderAmount: 0,
        // curStatus: 0
      }
)
const formRef = ref(null)
const rules = reactive({
  outgoMerchant: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  uploadOrderAmount: [
    {
      required: true,
      message: '缺少金额',
      trigger: 'blur'
    }
  ],
  uploadFileUrl: [
    {
      required: true,
      message: '缺少文件',
      trigger: 'blur'
    }
  ]
})

const userAll = ref([])
const message = ref('')

const emit = defineEmits(['add', 'close'])
defineExpose({
  submit: () => submitForm()
})

async function forceAdd() {
  let body = {
    ...form,
    uploadOrderAmount: form.uploadOrderAmount * 100,
    diansanOrderAmount: form.diansanOrderAmount * 100,
    downloadFilename: form.uploadFileName,
    uploadFileName: message.value.message + ':' + form.uploadFileName
  }
  const [err, res] = await to(OutgoRecordAPI.force(body))
  if (props.showSubmit && !err) {
    return false
  }
  if (!err) {
    useSubmit({ to: 'WfRecord' })
  }
}
if (!props.showSubmit) {
  useBottomBar((h) => {
    return (
      <div>
        <ElButton
          loading={submitLoading.value}
          type="primary"
          onClick={() => submitForm(false)}
        >
          提交
        </ElButton>
      </div>
    )
  }),
    { id: 'WfOrderBottomBar' }
}

function querySearch(data, cb) {
  const results = data
    ? userAll.value.filter(createFilter(data))
    : userAll.value
  cb(results)
}

const createFilter = (queryString) => {
  return (userAll) => {
    return userAll.value.indexOf(queryString) === 0
  }
}

const handleSelect = (item) => {
  form.outgoMerchant = item.value
}

function formatFileSize(v) {
  if (!v) return ''

  const cur = v / 1024 / 1024
  if (cur > 1) return cur.toFixed(2) + 'MB'

  return (v / 1024).toFixed(2) + 'KB'
}

async function uploadImage(opts) {
  imgUploading.value = true
  const formData = new FormData()
  formData.append('files', opts.file)
  const [err, res] = await to(
    request({
      url: '/permission-api/common/uploads',
      method: 'POST',
      data: formData
    })
  )
  if (!err) {
    ElMessage.success('上传成功')
    form.uploadFileUrl = res.urls
    form.uploadFileName = res.originalFilenames
    form.uploadFileSize = opts.file.size
  } else {
    form.uploadFileUrl = ''
    form.uploadFileName = ''
    form.uploadFileSize = ''
    ElMessage.error('上传失败')
  }
  imgUploading.value = false
}

async function submitForm() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  submitLoading.value = true
  const run = props.showSubmit
    ? OutgoRecordAPI.updateOutgoRecord
    : OutgoRecordAPI.add
  let body = {
    ...form,

    uploadOrderAmount: form.uploadOrderAmount * 100,
    diansanOrderAmount: form.diansanOrderAmount * 100
  }
  const [err, res] = await to(run(body))
  if (!err) {
    props.showSubmit
      ? ElMessage.success('编辑成功')
      : ElMessage.success('新增成功')
    if (props.showSubmit) {
      return true
    }
    useSubmit({ to: 'WfRecord' })
  } else {
    message.value = err
  }
  if (props.showSubmit) {
    return false
  }
  submitLoading.value = false
}

async function init() {
  const [err, res] = await to(OutgoRecordAPI.getOutgoMerchant())
  userAll.value = res.data.map((val) => ({
    value: val,
    label: val
  }))
}

init()

// useReload('boardId', () => {
//   init()
// })
</script>
<style scoped>
:deep(.el-tooltip__trigger) {
  width: 100% !important;
}
:deep(.el-upload) {
  width: 100% !important;
  display: flex;
  justify-content: start;
}
</style>

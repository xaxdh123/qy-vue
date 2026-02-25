<template>
  <div class="px-6 py-2">
    <el-form
      v-bind="getFormProps()"
      label-width="120"
      ref="formRef"
      class="grid grid-cols-2 gap-x-20 items-start gap-y-2"
    >
      <form-items />
    </el-form>
    <div class="mt-6">
      <div class="flex justify-between items-center">
        <div class="flex items-center">
          <h3 class="font-bold">生成外发链接</h3>
          <div class="ml-8 flex items-center">
            <span class="mr-2">有效期</span>
            <el-select v-model="selectOvertime" size="small">
              <el-option
                v-for="opt in overtime"
                :key="opt.value"
                :value="opt.value"
                :label="opt.label"
              ></el-option>
            </el-select>
          </div>
        </div>
        <div class="flex items-center" v-if="props.typesettings">
          <span class="text-lg font-bold mr-4"
            >大版号 {{ props.typesettings.typesetNo }}</span
          >
          <el-button type="primary" @click="selectFileOpen = true"
            >选择文件</el-button
          >
          <el-button type="success" @click="copyAllUrl">复制全部链接</el-button>
        </div>
      </div>
      <div>
        <el-table :data="urlsList">
          <cols />
        </el-table>
      </div>
    </div>
    <div class="mt-8 flex justify-end">
      <el-button @click="emit('cancel')">取消</el-button>
      <el-button @click="confirm" type="primary">提交</el-button>
    </div>
    <el-dialog
      destroy-on-close
      title="添加外发商"
      v-model="appendMerchantDialog"
      @closed="appendMerchantDialog = false"
    >
      <append
        @close="appendMerchantDialog = false"
        @success="handleAppendSuccess"
      />
    </el-dialog>
    <select-staff
      v-if="selectOutgoFollowUser"
      :open="selectOutgoFollowUser"
      single
      :default-codes="
        modelForm.outgoFollowUser ? [modelForm.outgoFollowUser] : []
      "
      @close="selectOutgoFollowUser = false"
      @add="handleSelectFollowUser"
    />
    <select-file
      :typesettings="props.typesettings"
      :open="selectFileOpen"
      @close="selectFileOpen = false"
      @confirm="handleSelectFile"
    />
  </div>
</template>
<script setup lang="tsx">
import { useFormItem, useCol } from '@qiyin/hooks'
import {
  ElButton,
  ElInput,
  ElMain,
  ElMessage,
  ElOption,
  ElSelect,
  ElTooltip
} from 'element-plus'
import { onUnmounted, ref } from 'vue'
import { OutgoAPI, RequestAPI } from '@api/index'
import to from 'await-to-js'
import append from '@/views/outgoMerchant/merchant/append/index.vue'
import selectStaff from '@/components/SelectStaff/index.vue'
import selectFile from '../append/selectFile.vue'
import { useClipboard } from '@vueuse/core'
import { inputAmountFormatter } from '@qiyin/utils'

type PropsType = {
  typesettings: Record<string, any> | null
  task: Record<string, any> | null
  merchantOrder: string
}
const props = withDefaults(defineProps<PropsType>(), {
  typesettings: null,
  task: null,
  merchantOrder: ''
})

enum fileStatus {
  UPLOADING = 'uploading',
  COMPELETE = 'complete'
}

const formatter = inputAmountFormatter()

const outgoMerchant = ref([])
const appendMerchantDialog = ref(false)
const selectOutgoFollowUser = ref(false)
const urlsList = ref([])
const formRef = ref(null)
const selectFileOpen = ref(false)
const pollingTimer = ref({})
const overtime = ref([
  {
    label: '1天',
    value: 1
  },
  {
    label: '3天',
    value: 3
  },
  {
    label: '7天',
    value: 7
  },
  {
    label: '15天',
    value: 15
  },
  {
    label: '30天',
    value: 30
  }
])
const selectOvertime = ref(7)

const emit = defineEmits(['confirm', 'cancel'])

onUnmounted(() => {
  Object.keys(pollingTimer.value).forEach((key) => {
    clearInterval(pollingTimer.value[key])
  })
})

const { formItems, modelForm, getFormProps, formItem } = useFormItem([
  {
    label: '外发单号',
    key: 'outgoOrderNo',
    rules: [
      {
        required: true,
        message: '请填写外发单号',
        trigger: 'change'
      }
    ],
    render(h, { modelForm }) {
      return (
        <div class="flex w-full">
          <ElInput
            class="w-full"
            readonly
            modelValue={modelForm.outgoOrderNo}
            onUpdate:modelValue={(value) => {
              console.log(value)
              modelForm.outgoOrderNo = value
            }}
          ></ElInput>
        </div>
      )
    }
  },
  {
    label: '外发工厂',
    key: 'outgoMerchantId',
    render(h, { modelForm }) {
      return (
        <div class="flex w-full">
          <ElSelect
            class="w-full"
            modelValue={modelForm.outgoMerchantId}
            onUpdate:modelValue={(value) => {
              console.log(value)
              modelForm.outgoMerchantId = value
            }}
          >
            {outgoMerchant.value.map((i) => {
              return (
                <ElOption
                  label={i.outgoMerchantName}
                  value={i.outgoMerchantId}
                  key={i.outgoMerchantId}
                ></ElOption>
              )
            })}
          </ElSelect>
          <ElButton
            type="primary"
            text
            onClick={() => (appendMerchantDialog.value = true)}
          >
            添加外发商
          </ElButton>
        </div>
      )
    },
    rules: [
      {
        required: true,
        message: '请选择外发工厂',
        trigger: 'change'
      }
    ]
  },
  {
    label: '跟单人',
    key: 'outgoFollowUser',
    render(h, { modelForm }) {
      return (
        <el-input
          value={modelForm.outgoFollowUser.userName}
          readonly
          maxlength="28"
          show-word-limit
          placeholder="请选择跟单人"
          onClick={() => (selectOutgoFollowUser.value = true)}
        />
      )
    },
    rules: [
      {
        required: true,
        message: '请选择报单人',
        trigger: 'change'
      }
    ]
  },
  {
    label: '完成数量',
    key: 'outgoTargetCount',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请填写完成数量',
        trigger: 'change'
      },
      {
        validator(rule, value, cb) {
          if (value < props.task.orderExtra.taskOrderPlanInputCount) {
            cb(
              new Error(
                `完成数量必须大于${props.task.orderExtra.taskOrderPlanInputCount}`
              )
            )
          } else cb()
        },
        trigger: 'change'
      }
    ]
  },
  {
    label: '预估费用',
    key: 'outgoEstimateAmount',
    render(h, { modelForm }) {
      return (
        <ElInput
          class="w-full"
          modelValue={modelForm.outgoEstimateAmount}
          formatter={formatter}
          onUpdate:modelValue={(value) => {
            console.log(value)
            modelForm.outgoEstimateAmount = value
          }}
        ></ElInput>
      )
    },
    rules: [
      {
        required: true,
        message: '请填写预估费用',
        trigger: 'change'
      }
    ]
  },
  {
    label: '备注',
    key: 'outgoRecordRemark',
    type: 'string',
    props: {
      type: 'textarea',
      rows: 4
    }
  }
])

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '文件ID',
      prop: 'fileId'
    },
    {
      label: '文件名称',
      prop: 'fileName'
    },
    {
      label: '任务ID',
      prop: 'uuid'
    },
    {
      label: '文件路径',
      prop: 'filePath'
    },
    {
      label: '文件上传状态',
      prop: 'status',
      showOverflowTooltip: false,
      render(h, { row }) {
        return (
          <span
            class={
              row.status === fileStatus.UPLOADING
                ? 'text-red-500'
                : 'text-green-500'
            }
          >
            {row.status === fileStatus.UPLOADING ? (
              '上传中...'
            ) : (
              <el-tooltip
                class="box-item"
                effect="dark"
                content="点击复制"
                placement="top-start"
              >
                <span
                  class="cursor-pointer"
                  onClick={() => copyUrl(row.uploadUrl)}
                >
                  {row.uploadUrl}
                </span>
              </el-tooltip>
            )}
          </span>
        )
      }
    },
    {
      label: '文件图片',
      prop: 'thumbBase64',
      type: 'image'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function getoutgoMerchant() {
  const [err, res] = await to(
    OutgoAPI.getDetails({
      outgoOrderNo: props.merchantOrder
    })
  )
  if (!err) {
    Object.assign(modelForm, res.data)
    modelForm.outgoEstimateAmount = res.data.outgoEstimateAmount / 100
    modelForm.outgoFollowUser = {
      ...res.data.outgoFollowUserNode
    }
    urlsList.value = res.data.urlsList.map((file) => ({
      ...file.typesettingNewFile,
      uploadUrl: file.outgoUrl,
      uuid: '-',
      status: fileStatus.COMPELETE
    }))
  }
}

function handleAppendSuccess() {
  appendMerchantDialog.value = false
  ElMessage.success('添加成功')
  getoutgoMerchant()
}

function handleSelectFollowUser([val]) {
  modelForm.outgoFollowUser = val
  formRef.value.validateField('outgoFollowUser')
  selectOutgoFollowUser.value = false
}

async function handleSelectFile(files) {
  selectFileOpen.value = false
  const [err, res] = await to(
    OutgoAPI.getFileToOutgo({
      delayTime: selectOvertime.value,
      fileId: files.map((file) => file.fileId)
    })
  )
  if (!err) {
    urlsList.value = files.map((file) => ({
      ...file,
      status: fileStatus.UPLOADING,
      uuid: res.data[file.fileId]
    }))
    polling()
  }
}

async function polling() {
  for (const file of urlsList.value) {
    pollingTimer.value[file.fileId] = setInterval(async () => {
      const [err, res] = await to(
        RequestAPI.getFileUrlByUuid({
          uuid: file.uuid
        })
      )
      if (!err) {
        if (res.data.code === 200) {
          clearInterval(pollingTimer.value[file.fileId])
          file.status = fileStatus.COMPELETE
          file.uploadUrl = res.data.data
        }
      }
    }, 2000)
  }
}

async function generateOrderNo() {
  const [err, res] = await to(OutgoAPI.getOutgoNo())

  if (!err) {
    modelForm.outgoOrderNo = res.data
  }
}

async function confirm() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  if (urlsList.value.some((file) => file.status === fileStatus.UPLOADING)) {
    ElMessage.warning('请先等待所有文件上传完成')
    return
  }
  const [err, res] = await to(
    OutgoAPI.updateOutgoOrder({
      ...modelForm,
      typesettingNo: props?.typesettings?.typesetNo ?? null,
      outgoFollowUser: modelForm.outgoFollowUser.userId,
      outgoEstimateAmount: Math.round(
        modelForm.outgoEstimateAmount.replaceAll(',', '') * 100
      ),
      urlsList: urlsList.value.map((i) => ({
        outgoUrlFileId: i.fileId,
        outgoUrlFileName: i.fileName,
        outgoUrl: i.uploadUrl,
        delayTime: selectOvertime.value
      }))
    })
  )
  if (!err) {
    ElMessage.success('修改成功')
    emit('confirm', modelForm)
  }
}

const { text, copy, copied, isSupported } = useClipboard()

function copyUrl(url) {
  copy(url)
  ElMessage.success('复制成功')
}

function copyAllUrl() {
  copy(urlsList.value.map((i) => i.uploadUrl).join('\n'))
  ElMessage.success('复制成功')
}

getoutgoMerchant()
</script>
<style lang=""></style>

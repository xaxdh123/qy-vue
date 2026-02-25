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
    <div class="flex mt-6 space-x-1">
      <div class="w-6/12">
        <h3 class="font-bold">外发任务单</h3>
        <el-table border :data="props.task">
          <taskCols />
        </el-table>
      </div>
      <div class="w-6/12">
        <h3 class="font-bold">外发原材料</h3>
        <el-table border :data="props.materials">
          <materialCols />
        </el-table>
      </div>
    </div>
    <div class="mt-2">
      <div v-if="props.typesettings">
        <div class="flex justify-between items-center">
          <div class="flex items-center">
            <h3 class="font-bold">生成外发链接</h3>
          </div>
          <div class="flex items-center" v-if="props.typesettings">
            <el-button @click="copyAllUrl">复制全部链接</el-button>
          </div>
        </div>
      </div>
      <div>
        <el-table border :data="ts">
          <tsCols />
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
  ElTag,
  ElTooltip
} from 'element-plus'
import { onUnmounted, ref } from 'vue'
import { OutgoAPI, RequestAPI } from '@api/index'
import to from 'await-to-js'
import append from '@/views/outgoMerchant/merchant/append/index.vue'
import selectStaff from '@/components/SelectStaff/index.vue'
import selectFile from './selectFile.vue'
import { useClipboard } from '@vueuse/core'
import { inputAmountFormatter } from '@qiyin/utils'
import InputStaff from '@/components/SelectStaff/input'
import useFileStore from '@/store/modules/file'

type PropsType = {
  typesettings: any
  task: Record<string, any> | null
  materials: any
}
const props = withDefaults(defineProps<PropsType>(), {
  typesettings: [],
  task: null,
  materials: []
})

enum fileStatus {
  UPLOADING = 'uploading',
  COMPELETE = 'compelete'
}

const formatter = inputAmountFormatter()

const outgoMerchant = ref([])
const appendMerchantDialog = ref(false)
const selectOutgoFollowUser = ref(false)
const ts = ref([])
const formRef = ref(null)
const pollingTimer = ref({})
const selectOvertime = ref(7)

const emit = defineEmits(['confirm', 'cancel'])

onUnmounted(() => {
  Object.keys(pollingTimer.value).forEach((key) => {
    clearInterval(pollingTimer.value[key])
  })
})

const fileStore = useFileStore()

const { formItems, modelForm, getFormProps, formItem } = useFormItem(
  [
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
              modelValue={modelForm.outgoOrderNo}
              onUpdate:modelValue={(value) => {
                modelForm.outgoOrderNo = value
              }}
            ></ElInput>
            <ElButton type="primary" text onClick={() => generateOrderNo()}>
              自动生成
            </ElButton>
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
      value: {},
      render(h, { modelForm }) {
        return <InputStaff onAdd={(val) => (modelForm.outgoFollowUser = val)} />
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
      type: 'string'
      // rules: [
      //   {
      //     required: true,
      //     message: '请填写完成数量',
      //     trigger: 'change'
      //   },
      //   {
      //     validator(rule, value, cb) {
      //       if(value < props.task.orderExtra.taskOrderPlanInputCount) {
      //         cb(new Error(`完成数量必须大于${props.task.orderExtra.taskOrderPlanInputCount}`))
      //       } else cb()
      //     },
      //     trigger: 'change'
      //   }
      // ],
      // props: {
      //   placeholder: `完成数量必须大于${props.task.orderExtra.taskOrderPlanInputCount}`
      // }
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
  ],
  {
    form: {}
  }
)
init()
async function init() {
  console.log(props.typesettings)
  const t = []
  for (const typesetting of props.typesettings) {
    const [Region, Bucket] =
      typesetting.typesettingNewFileList?.[0]?.filePath.split('/') ?? []
    const filePath = typesetting.typesettingNewFileList.length
      ? await fileStore.readFile({
          Region,
          Bucket,
          Key: typesetting.typesettingNewFileList[0].fileSrcPath
        })
      : null
    t.push({
      ...typesetting,
      filePath
    })
  }
  ts.value = t
}

const { cols: tsCols } = useCol(
  [
    {
      label: '大版版号',
      prop: 'typesetNo',
      width: 140
    },
    {
      label: '长(mm)',
      width: 80,
      prop: 'length'
    },
    {
      label: '宽(mm)',
      width: 80,
      prop: 'width'
    },
    {
      label: '材质',
      prop: 'materialId',
      width: 150
    },
    {
      label: '工艺',
      prop: 'craft',
      width: 150
    },
    {
      label: '文件名',
      prop: 'fileName',
      render(h, { row }) {
        return row.typesettingNewFileList?.length
          ? row.typesettingNewFileList[0].fileName
          : null
      }
    },
    {
      label: '文件路径',
      prop: 'filePath',
      copy: true,
      render(h, { row }) {
        return (
          <a class="text-blue-400" href={row.filePath}>
            {row.filePath}
          </a>
        )
      }
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true
  }
)

const { cols: taskCols } = useCol(
  // @ts-ignore
  computed(() => [
    {
      label: '工艺',
      prop: 'craftInfo.craftName'
    },
    {
      label: '工序信息',
      prop: 'processInfo.craftProcessName'
    },
    {
      label: '任务单号',
      
    },
    {
      label: '预估产出',
      prop: 'orderExtra.taskOrderPlanOutputCount'
    },
    {
      label: '预估需求',
      prop: 'orderExtra.taskOrderPlanInputCount'
    },
    {
      label: '预估耗损',
      prop: 'orderExtra.taskOrderPlanWaste'
    }
  ]),
  {
    id: 'ArrangeTaskTable'
  }
)

const { cols: materialCols } = useCol([
  {
    label: '材料名称',
    prop: 'sourceName',
    showOverflowTooltip: true,
    width: 200
  },
  {
    label: '长(mm)',
    prop: 'sourceLength'
  },
  {
    label: '宽(mm)',
    prop: 'sourceLength'
  },
  {
    label: '需求数量',
    prop: 'sourceNeedCount'
  }
])

async function getoutgoMerchant() {
  const [err, res] = await to(OutgoAPI.getMerchantMainList({merchantType:1}))
  if (!err) {
    outgoMerchant.value = res.data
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

async function generateOrderNo() {
  const [err, res] = await to(OutgoAPI.getOutgoNo())

  if (!err) {
    modelForm.outgoOrderNo = res.data
  }
}

async function confirm() {
  const valid = await formRef.value?.validate()
  if (!valid) return

  const urlsList = ts.value
    .filter((i) => i.typesettingNewFileList.length)
    .map((i) => ({
      outgoUrlFileId: i.typesettingNewFileList[0].fileId,
      outgoUrlFileName: i.typesettingNewFileList[0].fileName,
      outgoUrl: i.filePath,
      delayTime: -1
    }))
  const [err, res] = await to(
    OutgoAPI.saveOutgoOrder({
      ...modelForm,
      typesettingNo: props?.typesettings?.typesetNo ?? null,
      outgoFollowUser: modelForm.outgoFollowUser.userId,
      outgoEstimateAmount: Math.round(
        modelForm.outgoEstimateAmount.replaceAll(',', '') * 100
      ),
      urlsList,
      taskList: props.task.map((i, index) => `${i.arrangeNo}-${index + 1}`),
      sourceList: []
    })
  )
  if (!err) {
    ElMessage.success('新建成功')
    emit('confirm', modelForm)
  }
}

const { text, copy, copied, isSupported } = useClipboard()

function copyAllUrl() {
  copy(
    ts.value
      .filter((i) => i.typesettingNewFileList.length)
      .map((i) => `${i.typesettingNewFileList[0].fileName}: ${i.filePath}`)
      .join('\n')
  )
  ElMessage.success('复制成功')
}

getoutgoMerchant()
generateOrderNo()
</script>
<style lang=""></style>

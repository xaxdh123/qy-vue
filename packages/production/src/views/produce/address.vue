<template>
  <div
    v-if="!initLoading"
    class="flex justify-center flex-col w-8/12 mx-auto sm:w-full"
  >
    <div class="text-gray-500 ml-2 text-sm">
      {{ row.flowProduceNo + ': ' + row.systemOrderNo }}
    </div>
    <div class="text-gray-400 ml-4 text-xs">
      {{ row.productMain.flowProductName }}
    </div>
    <div class="text-gray-400 ml-4 text-xs">
      {{ '尺寸:' + row.productMain.productSimpleInfo }}
    </div>
    <div class="text-gray-400 ml-4 text-xs">
      {{ '材质:' + row.productMain.productSimpleMaterial }}
    </div>
    <div class="text-gray-400 ml-4 text-xs">
      {{ '工艺:' + row.productMain.productSimpleCraft }}
    </div>

    <div class="text-gray-600 mt-2 text-sm">
      {{ row.flowRecvName + ' ' + row.flowRecvPhone }}
    </div>
    <div class="text-gray-600 text-sm">
      {{ row.flowRecvAddress + ' ' + row.flowRecvArea }}
    </div>
    <div class="my-2 text-right">
      <el-input
        type="textarea"
        v-model="AIAddress"
        :rows="5"
        placeholder="输入智能识别地址..."
      ></el-input>
      <ElButton
        class="col-span-3 w-3/12 ml-auto my-2 px-2"
        type="warning"
        :loading="btnLoading"
        @click="
          () => {
            smartParse()
          }
        "
      >
        智能识别地址
      </ElButton>
    </div>
    <ElForm
      labelWidth="100"
      :rules="rules"
      ref="formRef"
      :model="form"
      class="w-full text-center"
    >
      <ElFormItem label="收件人" prop="flowRecvName">
        <ElInput v-model="form.flowRecvName"></ElInput>
      </ElFormItem>
      <ElFormItem label="收件人电话" prop="flowRecvPhone">
        <ElInput v-model="form.flowRecvPhone"></ElInput>
      </ElFormItem>
      <ElFormItem label="地址" prop="flowRecvAddress">
        <ElInput v-model="form.flowRecvAddress"></ElInput>
      </ElFormItem>
      <ElFormItem label="详细地址" prop="flowRecvArea">
        <ElInput
          v-model="form.flowRecvArea"
          type="textarea"
          :rows="3"
        ></ElInput>
      </ElFormItem>
    </ElForm>
  </div>
  <div v-else>
    <el-skeleton :rows="14" animated />
  </div>
</template>
<script setup lang="jsx" name="OrderAddress">
import { ProduceAPI } from '@/api/__generated__'
import { reactive } from 'vue'
import { useRoute } from 'vue-router'
import to from 'await-to-js'
import { useCol, useCreateInstance } from '@qiyin/hooks'

import { getSystem, timeFormat, addressParse } from '@qiyin/utils'

import { useConfig, useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import afterSubmit from '@/hooks/afterSubmit'

const AIAddress = ref('')
const createInstance = useCreateInstance()
const route = useRoute()
const form = reactive({
  flowRecvAddress: '',
  flowRecvArea: '',
  flowRecvPhone: '',
  flowRecvName: '',
  orderPlanCompleteTime: ''
})
const row = reactive({})
const initLoading = ref(true)
const btnLoading = ref(false)

const rules = reactive({
  flowRecvName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  flowRecvPhone: [
    {
      required: true,
      message: '缺少手机号或手机格式错误',
      trigger: 'blur',
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/
    }
  ],
  flowRecvAddress: [
    {
      required: true,
      message: '缺少所在地区',
      trigger: 'blur'
    }
  ],
  flowRecvArea: [
    {
      required: true,
      message: '缺少详细地址',
      trigger: 'blur'
    }
  ]
})
const formRef = ref()
const updateLoading = ref(false)

async function smartParse() {
  btnLoading.value = true
  const [
    err,
    {
      data: { express_extract: val }
    }
  ] = await to(addressParse(AIAddress.value))
  if (err) {
    return ElMessage.error('地址解析错误')
  }
  form.flowRecvAddress = `${val.prov ?? ''}${val.city ?? ''}${
    val.district ?? ''
  }${val.town ?? ''}`
  form.flowRecvArea = `${val.addr_info ?? ''}`
  form.flowRecvName = `${val.per ?? ''}`
  form.flowRecvPhone = `${val.tel ?? ''}`
  btnLoading.value = false
}

const useSubmit = afterSubmit()

useBottomBar(
  () => {
    return (
      <div>
        <ElButton
          type="primary"
          loading={updateLoading.value}
          onClick={() => handleUpdate()}
        >
          确认编辑
        </ElButton>
      </div>
    )
  },
  { id: 'OrderAddress' }
)

async function handleUpdate() {
  const valid = await formRef.value.validate()

  if (!valid) return false
  const [err, res] = await to(
    ProduceAPI.updateFlowOrder({
      flowProduceNo: row.flowProduceNo,
      flowRecvArea: form.flowRecvArea,
      flowRecvAddress: form.flowRecvAddress,
      flowRecvPhone: form.flowRecvPhone,
      flowRecvName: form.flowRecvName,
      updateOrderRecord: {
        flowRecvName: {
          name: '收件人',
          oldValue: row.flowRecvName,
          newValue: form.flowRecvName
        },
        flowRecvPhone: {
          name: '收件人电话',
          oldValue: row.flowRecvPhone,
          newValue: form.flowRecvPhone
        },
        flowRecvAddress: {
          name: '省市区',
          oldValue: row.flowRecvAddress,
          newValue: form.flowRecvAddress
        },
        flowRecvArea: {
          name: '详细地址',
          oldValue: row.flowRecvArea,
          newValue: form.flowRecvArea
        }
      }
    })
  )
  if (!err) {
    ElMessage.success('更新成功')

    useSubmit({ to: 'OrderList' })
  }
}

async function init() {
  if (!route.query.flowProduceNo) {
    return ElMessage.warning('找不到大单号')
  }
  initLoading.value = true
  const [err, res] = await to(
    ProduceAPI.getProduceFlowDetails({
      flowOrderNo: route.query.flowProduceNo
    })
  )
  if (!err) {
    Object.assign(row, res.data[0])
  }
  if (route.query?.text) {
    AIAddress.value = route.query?.text
    smartParse()
  }
  initLoading.value = false
}
init()
</script>

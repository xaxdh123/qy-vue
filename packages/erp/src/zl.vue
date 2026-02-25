<template>
  <div class="wrapper" v-if="!isResult">
    <div>
      <img
        class="w-full"
        src="http://121.40.61.16:9082/template/4ce79ebc36b147ab847e683da471c777.png"
        alt=""
      />
    </div>
    <div class="px-4">
      <div class="flex mb-4 space-x-2">
        <div
          @click="currentSelect = 'company'"
          :class="[
            currentSelect === 'company' ? 'bg-blue-400 text-white' : '',
            'py-4 transition-all border w-6/12 flex items-center justify-center rounded'
          ]"
        >
          企业
        </div>
        <div
          @click="currentSelect = 'person'"
          :class="[
            currentSelect === 'person' ? 'bg-blue-400 text-white' : '',
            'py-4 transition-all border w-6/12 flex items-center justify-center rounded'
          ]"
        >
          个人
        </div>
      </div>
      <el-form ref="formRef" size="large" v-bind="getFormProps()">
        <div>
          <form-item prop="sysExpoCompanyName"></form-item>
        </div>
        <div class="grid grid-cols-8 gap-x-2">
          <form-item class="col-span-5" prop="sysExpoPhone"></form-item>
          <el-button
            class="col-span-3"
            :loading="loading"
            round
            @click="handleOpen"
            >获取验证码</el-button
          >
        </div>
        <div>
          <form-item prop="code"></form-item>
        </div>
        <div>
          <el-button type="primary" class="w-full" round @click="submit"
            >提交信息，获取通行证</el-button
          >
        </div>
      </el-form>
    </div>
    <el-dialog v-model="codeDialog" title="验证码" width="90%">
      <div>您的验证码为</div>
      <div class="mt-4 text-center text-5xl font-bold tacking-widest">
        {{ randomNumber }}
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="codeDialog = false">
            确认
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
  <div v-else class="h-[500px] flex items-center justify-center">
    <el-result icon="success" title="提交成功"> </el-result>
  </div>
</template>
<script setup>
import { useFormItem } from '@qiyin/hooks'
import { ExpoAPI } from '@api/index'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'
const codeDialog = ref(false)
const loading = ref(false)
const isResult = ref(false)
const formRef = ref(null)
const currentSelect = ref('company')
const randomNumber = Math.floor(Math.random() * 9000) + 1000
function handleOpen() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    codeDialog.value = true
  }, 1500)
}
const sysExpoIndustry = ref('')

const mappings = {
  参展商: [
    '印前设备',
    '印刷设备',
    '印后设备',
    '装订设备（书刊、画册、笔记本等）',
    '礼盒设备',
    '环保设备',
    '材料、纸张及油墨等',
    '其他'
  ],
  个体加工: [
    '印前设备',
    '印刷设备',
    '印后设备',
    '装订设备（书刊、画册、笔记本等）',
    '礼盒设备',
    '环保设备',
    '材料、纸张及油墨等',
    '其他'
  ],
  印刷厂: [
    '纸包装',
    '软包装',
    '食品包装',
    '标签、贴纸',
    '礼盒',
    '书刊',
    '无纺布袋',
    '其他'
  ],
  贸易公司: ['成品', '设备']
}

const { formItem, modelForm, getFormProps } = useFormItem([
  {
    type: 'string',
    key: 'sysExpoName',
    rules: [
      {
        required: true,
        message: '请输入名称',
        trigger: 'change'
      }
    ],
    props: {
      placeholder: '请输入您的姓名'
    }
  },
  {
    type: 'string',
    key: 'sysExpoCompanyName',
    props: {
      placeholder: computed(() =>
        currentSelect.value === 'company'
          ? '请输入您的公司名称'
          : '请输入您的姓名'
      )
    },
    rules: [
      {
        required: true,
        message: '请输入公司名称',
        trigger: 'change'
      }
    ]
  },
  {
    type: 'string',
    key: 'sysExpoPhone',
    props: {
      placeholder: '请输入手机号码'
    },
    rules: [
      {
        required: true,
        message: '请输入手机号',
        trigger: 'change',
        validator: (rule, value, callback) => {
          const matchRes = value.match(/^1[3-9]\d{9}$/)
          return matchRes ? callback()
            : callback(new Error('请输入正确的手机号码'))
        }
      }
    ]
  },
  {
    type: 'string',
    key: 'code',
    props: {
      placeholder: '请输入手机验证码'
    },
    rules: [
      {
        required: true,

        message: '请输入验证码',
        trigger: 'change'
      }
    ]
  }
])

const options = computed(() =>
  mappings[modelForm.sysExpoRole] ? mappings[modelForm.sysExpoRole] : []
)

async function submit() {
  const valid = await formRef.value.validate()
  if (!valid) return

  const [err, res] = await to(
    ExpoAPI.saveErpExpoUser({
      ...modelForm,
      sysExpoIndustry: sysExpoIndustry.value
    })
  )
  if (!err) isResult.value = true
}
</script>
<style lang=""></style>
<style scoped></style>

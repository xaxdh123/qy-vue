<template>
  <el-dialog
    v-model="props.open"
    :title="props.title"
    width="400px"
    @close="emit('close')"
    align-center
    close-on-press-escape
  >
    <div class="flex justify-center">
      <el-form
        v-if="!rulesFlag"
        @submit.prevent=""
        class="mt-6"
        label-width="80px"
      >
        <el-form-item label="支付密码" class="mb-6" v-if="props.remember">
          <el-input
            v-model="form.oldPassword"
            style="width: 260px"
            :maxlength="6"
            :type="eyeFlag3 ? 'text' : 'password'"
            ><template #suffix>
              <span
                class="icon-[mdi--eye] cursor-pointer"
                @click="eyeFlag3 = true"
                v-if="!eyeFlag3"
              ></span>
              <span
                class="icon-[mdi--eye-off] cursor-pointer"
                v-else
                @click="eyeFlag3 = false"
              ></span> </template
          ></el-input>
        </el-form-item>
        <el-form-item label="手机号" class="mb-6" v-if="!props.remember">
          <el-input v-model="phone" disabled style="width: 260px" />
        </el-form-item>
        <el-form-item label="验证码" class="mb-6" v-if="!props.remember">
          <el-input
            v-model="form.smsCode"
            type="text"
            placeholder="请输入验证码"
            style="width: 260px"
          >
            <template #append>
              <el-button
                type="primary"
                @click="send"
                :disabled="!timeFlag"
                v-loading="loading"
              >
                {{ timeFlag ? '获取验证码' : `${num}秒后重试` }}
              </el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
    </div>
    <div class="flex justify-center mt-5" v-if="!rulesFlag">
      <el-button type="primary" @click="sendCode" style="width: 180px"
        >确定</el-button
      >
    </div>

    <div class="flex justify-center">
      <!-- 重置支付密码表单 -->
      <el-form
        :model="form"
        v-if="rulesFlag"
        @submit.prevent=""
        class="mt-6"
        label-width="80px"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item
          label="新 &nbsp密 &nbsp码"
          class="mb-6"
          prop="newPassword"
        >
          <el-input
            v-model="form.newPassword"
            :type="eyeFlag ? 'text' : 'password'"
            :maxlength="6"
            placeholder="请输入新密码"
            style="width: 180px"
            @input="handleInputNumber"
            ><template #suffix>
              <span
                class="icon-[mdi--eye] cursor-pointer"
                @click="eyeFlag = true"
                v-if="!eyeFlag"
              ></span>
              <span
                class="icon-[mdi--eye-off] cursor-pointer"
                v-else
                @click="eyeFlag = false"
              ></span> </template
          ></el-input>
        </el-form-item>
        <el-form-item label="确认密码" class="mb-6" prop="confirmPassword">
          <el-input
            v-model="form.confirmPassword"
            :type="eyeFlag2 ? 'text' : 'password'"
            :maxlength="6"
            placeholder="请再次输入密码"
            style="width: 180px"
            @input="handleInputNumber2"
            ><template #suffix>
              <span
                class="icon-[mdi--eye] cursor-pointer"
                @click="eyeFlag2 = true"
                v-if="!eyeFlag2"
              ></span>
              <span
                class="icon-[mdi--eye-off] cursor-pointer"
                v-else
                @click="eyeFlag2 = false"
              ></span> </template
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    <el-row justify="center" class="mt-6" v-if="rulesFlag">
      <el-button type="primary" @click="handleConfirm" style="width: 180px"
        >确定</el-button
      >
    </el-row>
  </el-dialog>
</template>
<script setup>
import { ref, defineEmits, defineProps, nextTick } from 'vue'
import AppAPI from '@/api/__generated__/App'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '支付密码'
  },
  remember: {
    type: Boolean,
    default: false
  }
})

watch(
  () => props.open,
  (newVal) => {
    if (newVal) {
      // 每次打开弹窗，清空表单和标记
      Object.keys(form).forEach((key) => {
        form[key] = ''
      })
      rulesFlag.value = false
      eyeFlag.value = false
      eyeFlag2.value = false
      eyeFlag3.value = false
      num.value = 59
      timeFlag.value = true
      getUser() // 重新拉取手机号
    }
  }
)

const emit = defineEmits(['close', 'save'])
const loading = ref(false)
const timeFlag = ref(true)
const num = ref(59)
const formRef = ref()
const rulesFlag = ref(false)
const userInfo = ref({ userPhone: '' })
const eyeFlag = ref(false)
const eyeFlag2 = ref(false)
const eyeFlag3 = ref(false)
const phone = ref('')
const form = reactive({
  newPassword: '',
  confirmPassword: '',
  smsCode: '',
  oldPassword: ''
})
const rules = reactive({
  newPassword: [
    {
      required: true,
      message: '缺少新密码',
      trigger: 'blur'
    }
  ],

  confirmPassword: [
    {
      required: true,
      message: '缺少确认密码',
      trigger: 'blur'
    }
  ]
})
const getUser = async () => {
  const [err, res] = await to(AppAPI.getMarketUser())
  if (!err) {
    userInfo.value = res.data
    const hiddenPhone = (phone) =>
      phone.replace(/(\d{3})\d{6}(\d{2})/, '$1******$2')
    phone.value = hiddenPhone(res.data.userPhone)
  }
}
// 限制输入框只能输入数字
const handleInputNumber = (event) => {
  form.newPassword = event.replace(/[^\d]/g, '')
  if (formRef.value) {
    formRef.value.validateField('newPassword')
  }
}
// 限制输入框只能输入数字
const handleInputNumber2 = (event) => {
  form.confirmPassword = event.replace(/[^\d]/g, '')
  if (formRef.value) {
    formRef.value.validateField('confirmPassword')
  }
}
const send = async () => {
  loading.value = true
  if (timeFlag.value) {
    // 使用正则表达式进行匹配
    try {
      const res = await AppAPI.sendPasswordSms({
        userPhone: userInfo.value.userPhone
      })
      timeFlag.value = false
      if (res.code == 200) {
        ElMessage({
          message: '验证码发送成功',
          type: 'success'
        })
      }
      const time = setInterval(() => {
        num.value -= 1
        if (num.value == 0) {
          clearInterval(time)
          timeFlag.value = true
          num.value = 59
        }
      }, 1000)
      loading.value = false
    } catch (err) {
      loading.value = false
      timeFlag.value = true
    }
  }
  loading.value = false
}
const close = () => {
  passwordFlag.value = false
  rulesFlag.value = false
  Object.keys(form).forEach((key) => {
    form[key] = ''
  })
}
const sendCode = async () => {
  if (props.remember) {
    if (form.oldPassword === '')
      return ElMessage({
        message: '请输入支付密码',
        type: 'error'
      })
    console.log(form.oldPassword)
    if (form.oldPassword.length !== 6)
      return ElMessage({
        message: '请输入6位支付密码',
        type: 'error'
      })
    try {
      const res = await AppAPI.checkAccountPay({ password: form.oldPassword })
      if (res.code === 200) {
        rulesFlag.value = true
      }
    } catch (e) {
      form.oldPassword = ''
    }
  } else {
    if (form.smsCode === '')
      return ElMessage({
        message: '请输入验证码',
        type: 'error'
      })
    const res = await AppAPI.validateSmsCode({ code: form.smsCode })
    if (res.code === 200) {
      rulesFlag.value = true
    }
  }
}
const handleConfirm = async () => {
  if (!form.newPassword) return ElMessage.error('支付密码不能为空')
  if (form.newPassword.length !== 6)
    return ElMessage.error('支付密码必须是6位数字')
  if (form.newPassword !== form.confirmPassword)
    return ElMessage.error('两次密码请输入一致')

  const [err, res] = await to(
    AppAPI.setPayPassword({ newPayPassword: form.confirmPassword })
  )
  if (!err) {
    ElMessage({
      message: '设置支付密码成功',
      type: 'success'
    })

    emit('save')
  }

  // userInfo.value.userAvatar = upImgUrl.value;
}
getUser()
</script>

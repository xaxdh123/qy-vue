<template>
  <!-- 反馈 -->
  <el-dialog
    :model-value="loginDialogFlag"
    @close="onDialogClose"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    width="900"
    style="
      padding: 20px;
      border-radius: 16px;
      background: transparent;
      box-shadow: none;
    "
    :show-close="false"
    align-center
    :transition="'dialog-scale'"
  >
    <div class="flex h-[600px] rounded-2xl select-none">
      <svg
        @click="onDialogClose"
        xmlns="http://www.w3.org/2000/svg"
        class="w-[24px] h-[24px] cursor-pointer stroke-white hover:stroke-red-500 right-0 absolute top-0"
        viewBox="0 0 48 48"
      >
        <g fill="none" stroke-linejoin="round" stroke-width="4">
          <path
            d="M24 44c11.046 0 20-8.954 20-20S35.046 4 24 4S4 12.954 4 24s8.954 20 20 20Z"
          />
          <path
            stroke-linecap="round"
            d="M29.657 18.343L18.343 29.657m0-11.314l11.314 11.314"
          />
        </g>
      </svg>
      <div class="h-16 flex justify-between items-center px-6 absolute">
        <div class="flex items-center">
          <img
            v-if="logo"
            class="w-[36px] h-[36px] mr-3"
            :src="logo"
            draggable="false"
            alt="logo"
          />
          <div
            v-else
            class="w-[36px] h-[36px] mr-3 flex items-center justify-center bg-gray-200 rounded"
          >
            <span class="text-lg font-bold text-gray-500">{{ logoName }}</span>
          </div>
          <span class="text-lg font-bold text-[#333]">
            {{ logoName }}
          </span>
        </div>
      </div>

      <div
        class="w-[53%] flex justify-center items-center flex-col bg-[var(--el-color-primary-light-5)] rounded-l-2xl"
      >
        <img
          v-if="loginImage"
          class="w-[80%] h-auto object-contain"
          draggable="false"
          :src="loginImage"
          alt="登录图"
        />
        <div class="text-white text-base tracking-wider">登录享受更多服务</div>
      </div>
      <div
        class="w-[47%] bg-white rounded-r-2xl flex flex-col justify-center items-center"
      >
        <div class="grid gap-3 w-[80%]">
          <div class="text-[24px] font-bold text-[#333] text-center mb-5">
            快捷登录
          </div>
          <el-form
            ref="loginRef"
            :model="loginForm"
            :rules="loginRules"
            class="grid w-full"
          >
            <el-form-item prop="userPhone">
              <el-input
                v-model="loginForm.userPhone"
                placeholder="请输入手机号"
                size="large"
              >
                <template #prefix> 手机号： </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="smsCode">
              <div class="flex">
                <el-input
                  v-model="loginForm.smsCode"
                  placeholder="请输入验证码"
                  size="large"
                >
                  <template #prefix> 验证码： </template>
                </el-input>
                <el-button
                  size="large"
                  class="ml-3 !h-[42px] min-w-[110px]"
                  @click="send"
                  v-loading="loading"
                  :disabled="loading || !timeFlag"
                >
                  {{ timeFlag ? '获取验证码' : `${num}S` }}
                </el-button>
              </div>
            </el-form-item>

            <!-- <el-form-item prop="inviteCode">
              <el-input
                v-model="loginForm.inviteCode"
                placeholder="请输入邀请码"
                size="large"
              >
                <template #prefix> 邀请码： </template>
              </el-input>
            </el-form-item> -->

            <el-form-item v-if="flag" prop="charCode">
              <!-- 图形验证码 -->
              <div class="flex">
                <el-input
                  v-model="loginForm.charCode"
                  placeholder="请输入图形码"
                  size="large"
                >
                  <template #prefix> 图形码： </template>
                </el-input>
                <img
                  :src="codeUrl"
                  class="h-[42px] ml-3 w-[110px] object-cover cursor-pointer"
                  @click="getCode"
                />
              </div>
            </el-form-item>
          </el-form>
          <el-button
            class="mt-4"
            type="primary"
            size="large"
            @click.prevent="handleLogin"
          >
            登录</el-button
          >

          <div class="flex items-center w-[80%] mx-auto mt-2">
            <!-- 左边横线 -->
            <div class="flex-grow" style="border-top: 1px solid #e4e7ed"></div>

            <!-- 中间文字 -->
            <span class="mx-3 text-gray-500 text-sm">&</span>

            <!-- 右边横线 -->
            <div class="flex-grow" style="border-top: 1px solid #e4e7ed"></div>
          </div>
        </div>

        <div class="mt-4 text-xs text-[#999]">未注册的手机号将会自动注册</div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import SellingWareAPI from '@/api/__generated__/App'
import Cookies from 'js-cookie'
import { ref, watch, reactive, toRaw, getCurrentInstance } from 'vue'
import {
  ElInput,
  ElForm,
  ElFormItem,
  ElButton,
  ElDialog,
  ElMessage,
  vLoading
} from 'element-plus'
import AppAPI from '@/api/__generated__/App'
import user from '@/store/modules/userInfo'
import to from 'await-to-js'

const loginImage = ref('')
const loginBackGround = ref('')
const logo = ref('')
const logoName = ref('')
// const loginDialogFlag = ref(true)
const timeFlag = ref(true)
const num = ref(59)
const flag = ref(false)
const codeUrl = ref('')
const loading = ref(false)
const disabled = ref(false)
const loginRef = ref(null)

// 验证码开关
const captchaEnabled = ref(true)
const form = reactive({
  category: ['GC-PIC-DLTP', 'GC-PIC-ZCBJS', 'GC-PIC-LOGO']
})
const distributorList = ref([])
const loginForm = reactive({
  userPhone: '',
  smsCode: '',
  charCode: '',
  inviteCode: '',
  uuid: '',
  distributorCode: ''
})

const props = defineProps({
  modelValue: Boolean
})
const emits = defineEmits(['update:modelValue', 'loginSuccess'])
const loginDialogFlag = ref(props.modelValue)
// 监听外部 v-model 改变
watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
  }
)

const loginRules = {
  userPhone: [
    {
      required: true,
      trigger: 'blur',
      message: '请输入您的手机号'
    }
  ],
  smsCode: [
    {
      required: true,
      trigger: 'blur',
      message: '请输入您的验证码'
    }
  ],
  charCode: [
    {
      required: true,
      trigger: 'blur',
      message: '请输入您的验证码'
    }
  ]
}

function isValidColor(str) {
  if (!str) return false
  const s = new Option().style
  s.color = str
  return s.color !== ''
}

const getUserInfo = async () => {
  const [err, res] = await to(AppAPI.getMarketUser())
  if (!err) {
    user().getUserInfo(res.data)
  }
}

const init = async () => {
  const res = await SellingWareAPI.getPicList(form)
  const data = res.data

  // 底部介绍栏背景色
  const color = data['GC-PIC-ZCBJS']?.[0]?.picText
  loginBackGround.value = isValidColor(color) ? color : '#449384'

  // 登录图片
  loginImage.value = data['GC-PIC-DLTP']?.[0]?.picUrl || null

  // logo
  logo.value = data['GC-PIC-LOGO']?.[0]?.picUrl || null

  // 简称
  logoName.value =
    data['GC-PIC-LOGO']?.[0]?.picText?.trim() ||
    data['GC-PIC-GSQC']?.[0]?.picText?.trim() ||
    'qiyin'

  // await getDistributor()
  // const regex = /[?&]([^&]+)/g
  // let inputString = window.location.href
  // const matches = []
  // let match

  // // 使用正则表达式的 exec 方法来找到匹配项
  // while ((match = regex.exec(inputString)) !== null) {
  //   matches.push(match[1])
  // }
  // if (matches.length) {
  //   const parameters = {}
  //   matches.forEach((match) => {
  //     const [paramName, paramValue] = match.split('=')
  //     parameters[paramName] = paramValue
  //   })
  //   if (parameters.code) {
  //     loginForm.inviteCode = parameters.code
  //     disabled.value = true
  //   }
  // }
  // if (route.query.inviteCode) {
  //   loginForm.inviteCode = route.query.inviteCode
  //   disabled.value = true
  // }
}

const getDistributor = async () => {
  // 分销商列表
  const res = await AppAPI.getDistributorList()
  let arr = Object.keys(res.data)
  let array = []
  arr.map((item) => {
    array.push({
      code: item,
      value: res.data[item]
    })
  })
  distributorList.value = array
}

const handleLogin = async () => {
  const valid = await loginRef.value.validate()
  if (!valid) return false
  AppAPI.login(loginForm)
    .then(async (res) => {
      await Cookies.set('app-auth', res.data)
      await getUserInfo()
      loginDialogFlag.value = false
      ElMessage.success('登录成功')
      emits('loginSuccess') // 触发外部回调
      // if (route.query.redirect) {
      //   if (extractLastSegment(route.query.redirect) == 'login') {
      //     router.push({ path: '/index' })
      //   } else {
      //     window.location.href = route.query.redirect
      //   }
      // } else {
      //   router.push({ path: '/index' })
      // }
    })
    .catch((error) => {
      flag.value = true
      getCode()
    })
}
function getCode() {
  AppAPI.getCode().then((res) => {
    captchaEnabled.value =
      res.captchaEnabled === undefined ? true : res.captchaEnabled
    if (captchaEnabled.value) {
      codeUrl.value = 'data:image/gif;base64,' + res.data.img
      loginForm.uuid = res.data.uuid
    }
  })
}

const send = async () => {
  if (!timeFlag.value) return

  const phoneNumberPattern = /^1[3456789]\d{9}$/
  if (!phoneNumberPattern.test(loginForm.userPhone)) {
    ElMessage.error('请输入正确的手机号')
    return
  }

  loading.value = true
  try {
    const res = await AppAPI.sendSms(loginForm)
    if (res.code === 200) {
      ElMessage.success('验证码发送成功')
      timeFlag.value = false
      num.value = 59

      const timer = setInterval(() => {
        if (num.value > 0) {
          num.value--
        } else {
          clearInterval(timer)
          timeFlag.value = true
          num.value = 59
        }
      }, 1000)
    } else {
      timeFlag.value = true
    }
  } catch (err) {
    timeFlag.value = true
  } finally {
    loading.value = false
  }
}

init()

const onDialogClose = () => {
  loginDialogFlag.value = false
  emits('update:modelValue', false)
}
</script>

<style lang="scss" scoped>
.dialog-scale-enter-active,
.dialog-scale-leave-active {
  transition: all 0.25s cubic-bezier(0.645, 0.045, 0.355, 1);
}

.dialog-scale-enter-from,
.dialog-scale-leave-to {
  opacity: 0;
  transform: scale(0.8);
}
</style>

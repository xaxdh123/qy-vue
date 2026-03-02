<template>
  <div
    class="flex flex-col justify-center bg-white px-10 py-8 rounded-xl w-full max-w-[420px]"
  >
    <!-- 标题 -->
    <div class="text-2xl font-semibold text-gray-800 mb-6 text-center">
      快捷登录
    </div>

    <!-- 表单 -->
    <el-form
      ref="loginRef"
      :model="loginForm"
      :rules="loginRules"
      label-position="top"
      class="[&_.el-form-item]:mb-5 [&_.el-form-item__label]:text-[15px] [&_.el-form-item__label]:font-medium"
    >
      <!-- 手机号 -->
      <el-form-item label="手机号" prop="userPhone">
        <el-input
          v-model="loginForm.userPhone"
          type="text"
          auto-complete="off"
          placeholder="请输入手机号"
          size="large"
          @keyup.enter="handleLogin"
        >
          <template #prefix>
            <svg-icon icon-class="user" />
          </template>
        </el-input>
      </el-form-item>

      <!-- 验证码 -->
      <el-form-item label="验证码" prop="smsCode">
        <el-input
          v-model="loginForm.smsCode"
          type="text"
          auto-complete="off"
          placeholder="请输入验证码"
          size="large"
          @keyup.enter="handleLogin"
        >
          <template #prefix>
            <svg-icon icon-class="password" />
          </template>
          <template #append>
            <div
              class="text-green-600 px-4 cursor-pointer text-sm select-none"
              @click="send"
              v-loading="loading"
            >
              <span v-show="timeFlag">获取</span>
              <span v-show="!timeFlag">{{ num }}S</span>
            </div>
          </template>
        </el-input>
      </el-form-item>

      <!-- 邀请码 -->
      <el-form-item label="邀请码" prop="inviteCode">
        <el-input
          v-model="loginForm.inviteCode"
          type="text"
          auto-complete="off"
          placeholder="请输入邀请码"
          size="large"
          :disabled="disabled"
        >
          <template #prefix>
            <img class="w-5 h-5" src="@/assets/images/invite.svg" alt="" />
          </template>
        </el-input>
      </el-form-item>

      <!-- 图片验证码 -->
      <el-form-item v-if="flag" label="图片验证" prop="charCode">
        <el-input
          v-model="loginForm.charCode"
          auto-complete="off"
          placeholder="请输入验证码"
          @keyup.enter="handleLogin"
          size="large"
        >
          <template #prefix>
            <svg-icon icon-class="validCode" />
          </template>
          <template #append>
            <img
              :src="codeUrl"
              class="h-[38px] w-[100px] object-cover cursor-pointer"
              @click="getCode"
            />
          </template>
        </el-input>
      </el-form-item>

      <!-- 提示 -->
      <div class="text-xs text-rose-600 text-right -mt-3 mb-3">
        *未注册手机号登录后自动注册
      </div>

      <!-- 登录按钮 -->
      <div class="flex justify-center w-full">
        <el-button
          :loading="loading"
          type="success"
          class="w-full !h-[40px] text-base font-medium rounded-lg"
          style="background: #449384; border-color: #449384"
          @click.prevent="handleLogin"
        >
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
      </div>

      <!-- 注册入口 -->
      <div v-if="register" class="text-right text-sm mt-3">
        <router-link class="text-blue-500 hover:underline" :to="'/register'"
          >立即注册</router-link
        >
      </div>
    </el-form>

    <!-- 协议 -->
    <div class="text-xs text-gray-500 text-center mt-5 leading-relaxed">
      登录即表示同意
      <span class="text-blue-500 cursor-pointer">《用户协议》</span> 和
      <span class="text-blue-500 cursor-pointer">《隐私政策》</span>
    </div>
  </div>
</template>

<script setup>
import { getCodeImg } from '@/api/login'
import Cookies from 'js-cookie'
import { decrypt, encrypt } from '@/utils/jsencrypt'
import useUserStore from '@/store/modules/user'
import AppAPI from '@/api/__generated__/App'
import { ElMessage, formContextKey } from 'element-plus'
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import user from '@/store/modules/userInfo'
import to from 'await-to-js'
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()
const flag = ref(false)
const { proxy } = getCurrentInstance()
const loginRef = ref(null)
const timeFlag = ref(true)
const num = ref(59)
const distributorList = ref([])
const loginForm = reactive({
  userPhone: '',
  smsCode: '',
  charCode: '',
  inviteCode: '',
  uuid: '',
  distributorCode: ''
})

const loginRules = {
  userPhone: [
    {
      required: true,
      trigger: 'blur',
      message: '请输入您的账号'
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
const getUserInfo = async () => {
  const [err, res] = await to(AppAPI.getMarketUser())
  if (!err) {
    user().getUserInfo(res.data)
  }
}
const codeUrl = ref('')
const loading = ref(false)
// 验证码开关
const captchaEnabled = ref(true)
// 注册开关
const register = ref(false)
const redirect = ref(undefined)
const disabled = ref(false)
const handleLogin = async () => {
  const valid = await loginRef.value.validate()
  if (!valid) return false
  AppAPI.login(loginForm)
    .then(async (res) => {
      await Cookies.set('app-auth', res.data)
      await getUserInfo()

      if (route.query.redirect) {
        if (extractLastSegment(route.query.redirect) == 'login') {
          router.push({ path: '/index' })
        } else {
          window.location.href = route.query.redirect
        }
      } else {
        router.push({ path: '/index' })
      }
    })
    .catch(() => {
      flag.value = true
      getCode()
    })
}

function extractLastSegment(url) {
  // 使用正则表达式匹配最后一个 / 后的内容
  const match = url.match(/\/([^\/]+)\/?$/)

  // 如果匹配成功，返回匹配的结果，否则返回空字符串
  return match ? match[1] : ''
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

const init = async () => {
  await getDistributor()
  const regex = /[?&]([^&]+)/g
  let inputString = window.location.href
  const matches = []
  let match

  // 使用正则表达式的 exec 方法来找到匹配项
  while ((match = regex.exec(inputString)) !== null) {
    matches.push(match[1])
  }
  if (matches.length) {
    const parameters = {}
    matches.forEach((match) => {
      const [paramName, paramValue] = match.split('=')
      parameters[paramName] = paramValue
    })
    if (parameters.code) {
      loginForm.inviteCode = parameters.code
      disabled.value = true
    }
  }
  if (route.query.inviteCode) {
    loginForm.inviteCode = route.query.inviteCode
    disabled.value = true
  }
}
const send = async () => {
  loading.value = true
  if (timeFlag.value) {
    const phoneNumberPattern = /^1[3456789]\d{9}$/

    // 使用正则表达式进行匹配
    if (phoneNumberPattern.test(loginForm.userPhone)) {
      try {
        const res = await AppAPI.sendSms(loginForm)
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
    } else {
      ElMessage.error('请输入正确的手机号')
    }
  }
  loading.value = false
}

function extractQueryString(queryString) {
  const match = /([^?=&]+)(=([^&]*))/g
  const params = {}

  while (true) {
    const part = match.exec(queryString)
    if (!part) {
      break
    }

    const key = decodeURIComponent(part[1])
    const value = part[3] ? decodeURIComponent(part[3]) : undefined // 使用 undefined 代替 null

    if (value !== undefined) {
      params[key] = value // 仅在有参数值时添加到对象
    }
  }

  return params
}
const getDistributor = async () => {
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
init()
// getCode();
// getCookie()
</script>

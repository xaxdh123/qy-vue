<template>
  <div class="flex items-center">
    <el-form ref="loginRef" :model="loginForm" :rules="loginRules" label-position="top" class="login-form">
      <el-form-item label="手机号或邮箱登录" prop="username">
        <el-input v-model="loginForm.username" type="text" size="large" auto-complete="off" placeholder="请输入账号">
          <template #prefix>
            <el-icon><UserFilled /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="账号密码：" prop="username">
        <el-input v-model="loginForm.password" type="password" size="large" auto-complete="off" placeholder="请输入密码"
          @keyup.enter="handleLogin">
          <template #prefix>
            <el-icon><Lock /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item v-if="captchaEnabled" label="图片验证:" prop="code">
        <div class="flex w-full">
          <el-input v-model="loginForm.code" size="large" auto-complete="off" placeholder="请输入验证码"
            @keyup.enter="handleLogin">
            <template #prefix>
              <el-icon><PictureFilled /></el-icon>
            </template>
          </el-input>
          <img :src="codeUrl" class="login-code-img" @click="getCode" />
  

        </div>

         
      </el-form-item>
      <el-checkbox v-model="loginForm.rememberMe" style="margin: 0px 0px 25px 0px">
        记住密码
      </el-checkbox>
      <el-form-item style="width: 100%">
        <el-button :loading="loading" size="large" type="primary" style="width: 100%" @click.prevent="handleLogin">
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
        <!-- <div v-if="register" style="float: right">
          <router-link class="link-type" :to="'/register'">
            立即注册
          </router-link>
        </div> -->
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { QyPermissionApiAPI } from '@lib/api'
import Cookies from 'js-cookie'
import { decrypt, encrypt } from '@lib/utils/jsencrypt'
const emit = defineEmits(['submit'])
import { UserFilled, Lock, PictureFilled } from '@element-plus/icons-vue'


// import useUserStore from '@/store/modules/user'

// const userStore = useUserStore()
// const router = useRouter()
// const route = useRoute()
const { proxy } = getCurrentInstance()

const loginForm = ref({
  username: '',
  password: '',
  rememberMe: false,
  code: '',
  uuid: ''
})

const loginRules = {
  username: [
    {
      required: true,
      trigger: 'blur',
      message: '请输入您的账号'
    }
  ],
  password: [
    {
      required: true,
      trigger: 'blur',
      message: '请输入您的密码'
    }
  ],
  code: [
    {
      required: true,
      trigger: 'change',
      message: '请输入验证码'
    }
  ]
}

const codeUrl = ref('')
const loading = ref(false)
// 验证码开关
const captchaEnabled = ref(true)
// 注册开关
const register = ref(false)
const searchParams = new URLSearchParams(location.search)

function handleLogin() {
  proxy.$refs.loginRef.validate((valid) => {
    if (valid) {
      loading.value = true
      // 勾选了需要记住密码设置在 cookie 中设置记住用户名和密码
      if (loginForm.value.rememberMe) {
        Cookies.set('username', loginForm.value.username, { expires: 30 })
        Cookies.set('password', encrypt(loginForm.value.password), {
          expires: 30
        })
        Cookies.set('rememberMe', loginForm.value.rememberMe, { expires: 30 })
      } else {
        // 否则移除
        Cookies.remove('username')
        Cookies.remove('password')
        Cookies.remove('rememberMe')
      }

      // 调用action的登录方法
      QyPermissionApiAPI.login(loginForm.value)
        .then((res) => {
          Cookies.set('Admin-Token', res.token, { expires: 30 })
          loading.value = false
          emit('submit', res) // 登录成功后触发submit事件
        })
        .catch(() => {
          loading.value = false
          // 重新获取验证码
          if (captchaEnabled.value) {
            getCode()
          }
        })


      //  这里 进行 登录 操作
    }
  })
}

function getCode() {
  QyPermissionApiAPI.getCodeImg().then((res) => {
    captchaEnabled.value =
      res.captchaEnabled === undefined ? true : res.captchaEnabled
    if (captchaEnabled.value) {
      codeUrl.value = 'data:image/gif;base64,' + res.img
      loginForm.value.uuid = res.uuid
    }
  })
}

function getCookie() {
  const username = Cookies.get('username')
  const password = Cookies.get('password')
  const rememberMe = Cookies.get('rememberMe')
  loginForm.value = {
    username: username === undefined ? loginForm.value.username : username,
    password:
      password === undefined ? loginForm.value.password : decrypt(password),
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
  }
}

getCode()
getCookie()
</script>

<style lang="scss" scoped>
.login-form {
  border-radius: 6px;
  background: #ffffff;
  width: 100%;
  // padding: 25px 25px 5px 25px;

  .el-input {
    height: 40px;

    input {
      height: 40px;
    }
  }

  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 0px;
  }
}

.login-code {
  // width: 35%;
  height: 40px;
  float: right;

  img {
    cursor: pointer;
    vertical-align: middle;
  }
}

.login-code-img {
  height: 40px;
  float: right;
}
</style>

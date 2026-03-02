<template>
  <div label-position="top" class="login-form">
    <div>
      <el-input v-show="false" />
      <div v-if="!isWx" id="login-qrcode"></div>
      <img v-else src="/image/R-C.jpg" id="1login-qrcode" />
    </div>
    <div v-if="isWx">
      <el-button
        :loading="loading"
        size="large"
        type="primary"
        style="width: 100%"
        @click="handleAuthLogin"
      >
        <span v-if="!loading">授权登录</span>
        <span v-else>登 录 中...</span>
      </el-button>
      <!-- <el-button size="small" text @click="handleAuthLogin2"> . </el-button> -->
      <div v-if="register" style="float: right">
        <router-link class="link-type" :to="'/register'">
          立即注册
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { qwLogin, qwLogin3 } from '@/api/login'
import { isWechatEnv } from '@qiyin/utils'
import * as ww from '@wecom/jssdk'
import { onMounted } from 'vue'

const loading = ref(false)
const isWx = ref(isWechatEnv())
const searchParams = new URLSearchParams(location.search)
onMounted(() => {
  if (!isWx.value) {
    let rediUrl = 'https://admin.qiyinbz.com/register' + location.search

    ww.createWWLoginPanel({
      el: '#login-qrcode',
      params: {
        login_type: 'CorpApp',
        agentid: '1000018',
        appid: 'wwf2391cd11a3c80f9',
        redirect_uri: rediUrl,
        panel_size: 'small'
      },
      onLoginSuccess() {}
    })
  }
})

function handleAuthLogin() {
  qwLogin3({
    id: '',
    content: location.search.replaceAll('?', '&')
  })
    .then((res) => {
      window.location.href = res.data.url
    })
    .catch(() => {
      loading.value = false
    })
}

function handleAuthLogin2() {
  qwLogin3({
    id: '',
    content: location.search.replaceAll('?', '&')
  })
    .then((res) => {
      window.location.href = res.data.url
    })
    .catch(() => {
      loading.value = false
    })
}
</script>

<style lang="scss" scoped>
.login-form {
  border-radius: 6px;
  background: #ffffff;
  width: 100%;
  padding: 25px 25px 5px 25px;

  .el-input {
    height: 40px;
  }
}
</style>

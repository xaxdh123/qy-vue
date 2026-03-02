<template>
  <div class="min-h-screen w-full flex">
    <!-- 左侧图片 -->
    <div
      class="w-[20%] flex justify-center items-center overflow-hidden sm:hidden"
      :style="{ backgroundColor: loginBackGround }"
    >
      <img
        v-if="loginImage"
        class="w-full h-auto max-h-[80%] object-contain"
        :src="loginImage"
        alt="登录图"
      />
    </div>

    <!-- 右侧内容 -->
    <div class="flex-1 flex flex-col">
      <!-- 顶部 header -->
      <div
        class="h-16 flex justify-between items-center px-6 border-b border-gray-200"
      >
        <div class="flex items-center cursor-pointer" @click="goHome">
          <img
            v-if="logo"
            class="w-[36px] h-[36px] mr-3"
            :src="logo"
            alt="logo"
          />
          <div
            v-else
            class="w-[36px] h-[36px] mr-3 flex items-center justify-center bg-gray-200 rounded"
          >
            <span class="text-lg font-bold text-gray-500">{{ logoName }}</span>
          </div>
          <span class="text-xl font-bold text-gray-700">
            {{ logoName }}
          </span>
        </div>
        <div
          class="hidden sm:flex text-base text-gray-600 space-x-6 cursor-pointer"
        >
          <span class="hover:text-primary">服务支持</span>
          <span class="hover:text-primary">公司简介</span>
        </div>
      </div>

      <!-- 登录表单区，绝对居中 -->
      <div class="flex-1 flex items-center justify-center p-6 mb-20">
        <div
          class="bg-white rounded-xl w-full max-w-[460px] p-8"
          style="box-shadow: 0 20px 50px 0 hsla(0, 0%, 64%, 0.15)"
        >
          <AuthPanel />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import SellingWareAPI from '@/api/__generated__/App'
import AuthPanel from './auth-panel'
import { ref } from 'vue'
import to from 'await-to-js'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeName = ref('account')
const data = ref({})
const getName = (row) => {
  activeName.value = row.paneName
}

const form = reactive({
  category: ['GC-PIC-DLTP', 'GC-PIC-ZCBJS', 'GC-PIC-LOGO']
})

const loginImage = ref('')
const loginBackGround = ref('')
const logo = ref('')
const logoName = ref('')

function isValidColor(str) {
  if (!str) return false
  const s = new Option().style
  s.color = str
  return s.color !== ''
}

const init = async () => {
  const res = await SellingWareAPI.getPicList(form)
  data.value = res.data

  // 底部介绍栏背景色
  const color = data.value['GC-PIC-ZCBJS']?.[0]?.picText
  loginBackGround.value = isValidColor(color) ? color : '#449384'

  // 登录图片
  loginImage.value = data.value['GC-PIC-DLTP']?.[0]?.picUrl || null

  // logo
  logo.value = data.value['GC-PIC-LOGO']?.[0]?.picUrl || null

  // 简称
  logoName.value =
    data.value['GC-PIC-LOGO']?.[0]?.picText?.trim() ||
    data.value['GC-PIC-GSQC']?.[0]?.picText?.trim() ||
    'qiyin'
}
function goHome() {
  router.push('/')
}
init()
</script>

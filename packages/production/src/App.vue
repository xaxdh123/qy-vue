<template>
  <el-config-provider :locale="locale">
    <router-view />
    <file-upload />
    <FloatingTask />
  </el-config-provider>
</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import { removeLoader } from '@qiyin/utils'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import FileUpload from '@/components/FileUpload'
import * as ww from '@wecom/jssdk'
import to from 'await-to-js'
import { RequestAPI } from './api/__generated__'

const FloatingTask = defineAsyncComponent(
  () => import('@/components/FloatingTask')
)

const locale = ref(zhCn)
const isQt = ref(false)
onMounted(() => {
  nextTick(() => {
    // 初始化主题样式
    handleThemeStyle(useSettingsStore().theme)
    removeLoader()
  })
  registerWW()
  if (window.QObject) {
    isQt.value = true
  } else {
    isQt.value = false
  }
})

async function registerWW() {
  const [err, res] = await to(RequestAPI.getTicket())
  if (!err) {
    ww.register({
      corpId: 'wwf2391cd11a3c80f9',
      jsApiList: ['scanQRCode'],
      getConfigSignature() {
        return ww.getSignature(res.data)
      }
    })
  }
}
</script>

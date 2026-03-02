<template>
  <el-config-provider :locale="locale">
    <router-view />
    <component :is="view" />
  </el-config-provider>
</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import { removeLoader } from '@qiyin/utils'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { useInstanceView } from '@qiyin/hooks'

const { view } = useInstanceView()
const locale = ref(zhCn)
onMounted(() => {
  nextTick(() => {
    // 初始化主题样式
    handleThemeStyle(useSettingsStore().theme)
    removeLoader()
  })
})
</script>

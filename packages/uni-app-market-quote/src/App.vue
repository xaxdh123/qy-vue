<template>
  <el-config-provider :locale="locale">
    <router-view />
  </el-config-provider>
</template>

<script setup>
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { AppAPI } from '@api/index'
import { useRoute } from 'vue-router'
import useUserStore from '@/store/modules/user'
const route = useRoute()
const locale = ref(zhCn)
onMounted(() => {
  nextTick(async () => {
    // 初始化主题样式
   
  })
})


</script>

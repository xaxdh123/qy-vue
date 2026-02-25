<template>
  <div class="min-h-screen flex flex-col">
    <Nav v-if="route.name !== 'Login'" />
    <div class="flex-1 flex flex-col w-full">
      <router-view class="flex-1" />
    </div>
    <bottom
      class="h-[235px] w-full"
      v-if="
        route.name !== 'GoodsInfo' &&
        route.name !== 'ConfirmOrderInformation' &&
        route.name !== 'Login'
      "
    />
    <Sidebar v-if="route.name !== 'Login'"></Sidebar>
  </div>
</template>

<script setup>
import Sidebar from '@/components/sdSidebar/index.vue'
import Nav from '@/components/sdNav'
import bottom from '@/components/sdBottom/index.vue'
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import { useRoute } from 'vue-router'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import useAppStore from '@/store/modules/app'
import { nextTick } from 'vue'
const appStore = useAppStore()
const locale = ref(zhCn)

onMounted(async () => {})
const route = useRoute()
function isValidColor(str) {
  // 校验 #RRGGBB
  if (/^#([0-9a-fA-F]{6})$/.test(str)) return true
  // 校验 rgb(…)
  if (/^rgb\((\s*\d+\s*,){2}\s*\d+\s*\)$/.test(str)) return true
  // 校验 rgba(…)
  if (/^rgba\((\s*\d+\s*,){3}\s*(0|1|0?\.\d+)\s*\)$/.test(str)) return true
  return false
}

watch(
  () => [route.path, route.query],
  async () => {
    await nextTick()
    await appStore.getLogo()
    if (isValidColor(appStore?.wyzs)) {
      handleThemeStyle(appStore.wyzs)
    } else {
      handleThemeStyle('#ff6700')
    }
    if (appStore?.wzxx) {
      const link =
        document.querySelector("link[rel*='icon']") ||
        document.createElement('link')
      link.type = 'image/x-icon'
      link.rel = 'shortcut icon'
      link.href = appStore.wzxx.picUrl
      document.getElementsByTagName('head')[0].appendChild(link)
      document.title = appStore.wzxx.picText
    } else {
      // 只设置默认标题，不设置图标
      document.title = '起印包装'
    }
    await nextTick()
    if (route.path != '/login' && route.path != '/') {
      let url = route.path
      let str = ''
      let arr = Object.keys(route.query)
      if (arr.length) {
        arr.map((item, index) => {
          if (index != arr.length - 1) {
            str = str + item + '=' + route.query[item] + '&'
          } else {
            str = str + item + '=' + route.query[item]
          }
        })
      }

      if (str != '') {
        url = url + '?' + str
      }

      localStorage.setItem('link', url)
    }
  },
  { immediate: true }
)
</script>
<style lang="scss">
$base-font-size: 16px; // 设置基准字体大小，通常为16px

@function px-to-rem($px) {
  @return #{$px / $base-font-size}rem;
}
html {
  font-size: $base-font-size;
}
::-webkit-scrollbar {
  display: none;
}
</style>

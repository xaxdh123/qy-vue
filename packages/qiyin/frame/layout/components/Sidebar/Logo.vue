<template>
  <div
    class="sidebar-logo-container"
    :style="{ backgroundColor: sideTheme === 'theme-dark' ? variables.menuBackground : variables.menuLightBackground }"
  >
    <transition name="sidebarLogoFade">
      <router-link
        v-if="collapse"
        key="collapse"
        class="sidebar-logo-link"
        to="/"
      >
        <img
          v-if="logoUrl"
          :src="logoUrl"
          class="sidebar-logo"
        >
        <h1
          v-else
          class="sidebar-title"
          :style="{ color: sideTheme === 'theme-dark' ? variables.logoTitleColor : variables.logoLightTitleColor }"
        >
          {{ title }}
        </h1>
      </router-link>
      <router-link
        v-else
        key="expand"
        class="sidebar-logo-link"
        to="/"
      >
        <img
          v-if="logoUrl"
          :src="logoUrl"
          class="sidebar-logo"
        >
        <img v-else src="@qiyin/frame/assets/images/none.png" class="sidebar-logo" />
        <h1
          class="sidebar-title"
          :style="{ color: sideTheme === 'theme-dark' ? variables.logoTitleColor : variables.logoLightTitleColor }"
        >
          {{ title }}
        </h1>
      </router-link>
    </transition>
  </div>
</template>

<script setup>
import variables from '@qiyin/frame/assets/styles/variables.module.scss'
import logo from '@qiyin/frame/assets/images/起印.ico'
import { InjectionStoreKey } from '@qiyin/frame/utils/constant'
import {getConfig} from '@qiyin/frame/utils/api'
import { functions } from 'lodash-es'
const logoUrl = ref('')
const { useSettingsStore } = inject(InjectionStoreKey)
defineProps({
  collapse: {
    type: Boolean,
    required: true
  }
})
const settingsStore = useSettingsStore()
const title = ref(import.meta.env.VITE_APP_TITLE)

const sideTheme = computed(() => settingsStore.sideTheme)
async function init() {
  // 从本地缓存获取logo
  const cachedLogoUrl = localStorage.getItem('cachedLogoUrl')
  if (cachedLogoUrl) {
    logoUrl.value = cachedLogoUrl
    const favicon = document.querySelector('link[rel="icon"]')
    if (favicon) {
      favicon.href = cachedLogoUrl
    }
    return
  }

  // 没有缓存则请求接口
  let res = await getConfig({num:38})
  if(res?.data?.length) {
    let url = res.data.find(item => item.globalKey === 'GC-SY-ICON')?.globalValue
    logoUrl.value = url || logo
    const favicon = document.querySelector('link[rel="icon"]')
    if (favicon && url) {
      favicon.href = url
      // 将获取到的url缓存到本地
      localStorage.setItem('cachedLogoUrl', url)
    }
  }
}
init()
</script>

<style lang="scss" scoped>
.sidebarLogoFade-enter-active {
  transition: opacity 1.5s;
}

.sidebarLogoFade-enter,
.sidebarLogoFade-leave-to {
  opacity: 0;
}

.sidebar-logo-container {
  position: relative;
  width: 100%;
  height: 50px;
  line-height: 50px;
  background: #2b2f3a;
  /* text-align: center; */
  overflow: hidden;
  padding-left: 12px;

  & .sidebar-logo-link {
    height: 100%;
    width: 100%;

    & .sidebar-logo {
      width: 32px;
      height: 32px;
      vertical-align: middle;
      margin-right: 12px;
    }

    & .sidebar-title {
      display: inline-block;
      margin: 0;
      color: #fff;
      font-weight: 800;
      line-height: 50px;
      font-size: 18px;
      font-family: Avenir, Helvetica Neue, Arial, Helvetica, sans-serif;
      vertical-align: middle;
    }
  }

  &.collapse {
    .sidebar-logo {
      margin-right: 0px;
    }
  }
}
</style>

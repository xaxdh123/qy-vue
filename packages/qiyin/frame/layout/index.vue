<template>
  <div v-if="params.no_layout">
    <app-main ref="appMainRef" />
  </div>
  <div
    v-else
    :class="classObj"
    class="app-wrapper"
    :style="{ '--current-color': theme }"
  >
    <div
      v-if="device === 'mobile' && sidebar.opened"
      class="drawer-bg"
      @click="handleClickOutside"
    />
    <sidebar v-if="!sidebar.hide" class="sidebar-container" />
    <div
      :class="{ hasTagsView: needTagsView, sidebarHide: sidebar.hide }"
      class="main-container"
    >
      <div :class="{ 'fixed-header': fixedHeader }">
        <navbar @set-layout="setLayout" />
      </div>
      <div class="merge">
        <tags-view v-if="needTagsView">
          <template #tag-right>
            <slot name="tag-right"></slot>
          </template>
        </tags-view>
        <app-main ref="appMainRef" />
      </div>
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script setup>
import { useUrlSearchParams, useWindowSize } from '@vueuse/core'
import Sidebar from './components/Sidebar/index.vue'
import { AppMain, Navbar, Settings, TagsView } from './components'
import { InjectionStoreKey } from '@qiyin/frame/utils/constant'
import { defineProps } from 'vue'
import { pakoParse } from '@qiyin/utils'

const { useAppStore, useSettingsStore } = inject(InjectionStoreKey)
const settingsStore = useSettingsStore()
const theme = computed(() => settingsStore.theme)
const sideTheme = computed(() => settingsStore.sideTheme)
const sidebar = computed(() => useAppStore().sidebar)
const device = computed(() => useAppStore().device)
const needTagsView = computed(() => settingsStore.tagsView)
const fixedHeader = computed(() => settingsStore.fixedHeader)
const params = useUrlSearchParams('history')

provide('no_layout', params.no_layout)

const classObj = computed(() => ({
  hideSidebar: !sidebar.value.opened,
  openSidebar: sidebar.value.opened,
  withoutAnimation: sidebar.value.withoutAnimation,
  mobile: device.value === 'mobile'
}))

const { width, height } = useWindowSize()
const WIDTH = 992 // refer to Bootstrap's responsive design
const props = defineProps({
  phoneFlag: {
    type: Boolean,
    default: false
  }
})
watchEffect(() => {
  if (props.phoneFlag) {
    device.value = 'mobile'
    useAppStore().device = 'mobile'
  } else {
    if (width.value - 1 < WIDTH) {
      useAppStore().toggleDevice('mobile')
      useAppStore().closeSideBar({ withoutAnimation: true })
    } else {
      useAppStore().toggleDevice('desktop')
    }
  }
})

function handleClickOutside() {
  useAppStore().closeSideBar({ withoutAnimation: false })
}

const appMainRef = ref(null)
const settingRef = ref(null)

window.pakoParse = pakoParse

function setLayout() {
  settingRef.value.openSetting()
}
</script>

<style lang="scss" scoped>
@import '@qiyin/frame/assets/styles/mixin.scss';
@import '@qiyin/frame/assets/styles/variables.module.scss';

.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  width: 100%;

  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}

.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  width: calc(100% - #{$base-sidebar-width});
  transition: width 0.28s;
}

.hideSidebar .fixed-header {
  width: calc(100% - 54px);
}

.sidebarHide .fixed-header {
  width: 100%;
}

.mobile .fixed-header {
  width: 100%;
}
.merge {
  background-color: $base-app-main-color;
  padding: var(--main-container-padding);
}
.bottom-bar {
  position: absolute;
  z-index: 99;
  bottom: 1px;
}
</style>
<style lang="scss">
:root {
  --nav-height: 50px;
  --main-container-padding: 5px;
  --tags-view-height: 40px;
}
</style>

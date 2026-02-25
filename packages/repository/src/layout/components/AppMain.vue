<template>
  <section :class="['app-main', render && 'reduce-height']">
    <div class="main-wrapper">
      <router-view v-slot="{ Component, route }">
        <transition
          name="fade-transform"
        >
          <keep-alive :include="tagsViewStore.cachedViews">
            <component
              :is="Component"
              v-if="!route.meta.link"
              :key="route.path"
            />
          </keep-alive>
        </transition>
      </router-view>
    </div>
    <iframe-toggle />
  </section>
    <bottom-bar
      v-if="render"
      :render="render"
    />
</template>

<script setup>
import iframeToggle from './IframeToggle/index'
import useTagsViewStore from '@/store/modules/tagsView'
import useAppStore from '@/store/modules/app'
import { BottomBar } from './index'

const tagsViewStore = useTagsViewStore()
const appStore = useAppStore()

const render = computed(() => appStore.bottomBarRender)

</script>

<style lang="scss" scoped>
@import "@/assets/styles/variables.module.scss";
.app-main {
  /* 50= navbar  50  */
  min-height: calc(100vh - 50px);
  width: 100%;
  position: relative;
  overflow: auto;
  height: 0px;
  /* padding: 8px; */

}

.fixed-header + .app-main {
  padding-top: 50px;
}

.hasTagsView {
  .app-main {
    background-color: white;
    /* 84 = navbar + tags-view = 50 + 34 */
    min-height: calc(100vh - 104px);
  }

  .reduce-height {
    min-height: calc(100vh - 154px);
  }

  .fixed-header + .app-main {
    padding-top: 84px;
  }
}
</style>

<style lang="scss">
// fix css style bug in open el-dialog
.el-popup-parent--hidden {
  .fixed-header {
    padding-right: 17px;
  }
}
.main-wrapper {
  padding: 16px;
}
</style>

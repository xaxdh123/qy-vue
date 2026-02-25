<template>
  <section class="app-main" :style="mainStyle">
    <div class="scrollable">
      <div class="main-wrapper h-full">
        <KeepAlive>
          <CurrentRouteView />
        </KeepAlive>
      </div>
    </div>
    <iframe-toggle />
  </section>
  <div class="bg-white fixed bottom-0 w-full z-50 border-t border-black"></div>
</template>

<script setup lang="jsx">
import {
  defineComponent,
  h,
  KeepAlive,
  computed,
  isVNode,
  onActivated,
  watch
} from 'vue'
import iframeToggle from './IframeToggle/index'
import { BottomBar } from './index'
import { InjectionStoreKey } from '@qiyin/frame/utils/constant'
import { RouterView } from 'vue-router'
import { useBottomBarState } from '@qiyin/hooks/useBottomBar'
import { isNil } from 'lodash-es'

const { useTagsViewStore } = inject(InjectionStoreKey)
const cachedViews = new Map()
const tagsViewStore = useTagsViewStore()
const route = useRoute()
const currentRenderingBarId = ref(null)
const renderingMap = new Map()

const { allState: bottomBarState } = useBottomBarState()

const currentBottomBar = computed(() =>
  bottomBarState.value.get(currentRenderingBarId.value)
)

const currentRendering = computed(() => {
  if (!currentBottomBar.value || currentBottomBar.value?.visible === false)
    return []
  const renderList = Array.isArray(currentBottomBar.value.content)
    ? currentBottomBar.value.content
    : [currentBottomBar.value.content]
    
  return renderList.filter((item) => !isNil(item))
})
// 计算主区域样式
const mainStyle = computed(() => {
  const restHeight = `var(--nav-height) - var(--tags-view-height) - var(--main-container-padding) * 2`
  return {
    height: `calc(100vh - ${
      currentRendering.value.length ? currentBottomBar.value?.height : 0
    }px - ${route.query.no_layout ? '0px' : restHeight})`
  }
})

const findComponentInSubtree = (component) => {
  if (!component) return null

  // 检查当前组件是否在bottomBarState中
  const componentName = component.type?.__barId ?? component.type?.name
  if (componentName && bottomBarState.value.has(componentName)) {
    return componentName
  }

  // 检查子组件
  if (component.children) {
    for (const child of Object.values(component.children)) {
      if (!isVNode(child)) continue
      const foundName = findComponentInSubtree(child)
      if (foundName) return foundName
    }
  }

  // 检查组件的子树
  if (component.subTree) {
    return findComponentInSubtree(component.subTree)
  }

  if (component.component) {
    return findComponentInSubtree(component.component)
  }

  return null
}
watch(
  () => route.path,
  () => {
    currentRenderingBarId.value = null
  },
  { flush: 'post' }
)

function CurrentRouteView() {
  return (
    <RouterView>
      {{
        default: ({ Component, route }) => {
          let CurrentComponent
          if (cachedViews.has(route.path)) {
            CurrentComponent = cachedViews.get(route.path)
          } else {
            CurrentComponent = defineComponent(
              () => {
                const bar = ref()
                const foundComponentName = ref()

                const getComponentName = () => {
                  const barId = Component.type?.__barId
                  // 先检查当前组件
                  return (
                    barId ?? findComponentInSubtree(Component.ctx) ?? void 0
                  )
                }
                onMounted(() => {
                  if (!bar.value) {
                    const componentName = getComponentName()
                    if (!componentName) return
                    foundComponentName.value = componentName
                    currentRenderingBarId.value = componentName
                    bar.value = componentName
                      ? bottomBarState.value.get(componentName)
                      : null
                    renderingMap.set(componentName, bar)
                  }
                })
                onActivated(() => {
                  const componentName = getComponentName()
                  currentRenderingBarId.value = componentName
                })
                return () => (
                  <>
                    <Component />
                    {currentRendering.value.length &&
                    foundComponentName.value &&
                    currentBottomBar.value?.visible ? (
                      <BottomBar
                        componentName={foundComponentName.value}
                        render={() => currentRendering.value}
                      />
                    ) : null}
                  </>
                )
              },
              {
                name: Component.type?.name + 'Wrapper'
              }
            )
            cachedViews.set(route.path, CurrentComponent)
          }
          return (
            <KeepAlive
              include={tagsViewStore.cachedViews.map(
                (view) => view + 'Wrapper'
              )}
            >
              {!route.meta.link && (
                <CurrentComponent key={route.path}></CurrentComponent>
              )}
            </KeepAlive>
          )
        }
      }}
    </RouterView>
  )
}
</script>

<style lang="scss" scoped>
@import '@qiyin/frame/assets/styles/variables.module.scss';

.app-main {
  width: 100%;
  position: relative;
  overflow: auto;
}

.fixed-header + .app-main {
  padding-top: 50px;
}

.hasTagsView {
  .app-main {
    background-color: white;
  }

  .fixed-header + .app-main {
    padding-top: 84px;
  }
}

.scrollable {
  height: 100%;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
  transition: scrollbar-color 0.3s ease;
}

.scrollable:hover {
  scrollbar-color: var(--el-scrollbar-bg-color) var(--el-fill-color-light);
}

.scrollable::-webkit-scrollbar {
  width: 8px;
  opacity: 0;
  transition:
    opacity 0.3s ease,
    visibility 0.3s ease;
  visibility: hidden;
}

.scrollable:hover::-webkit-scrollbar {
  opacity: 1;
  visibility: visible;
}

.scrollable::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.scrollable::-webkit-scrollbar-thumb {
  background-color: #ececec;
  border-radius: 10px;
}

.scrollable::-webkit-scrollbar-thumb:hover {
  background: #a3a3a3;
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
  padding: 8px;
}
</style>

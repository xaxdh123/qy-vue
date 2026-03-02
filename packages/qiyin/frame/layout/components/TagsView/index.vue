<template>
  <div id="tags-view-container" class="tags-view-container">
    <scroll-pane
      ref="scrollPaneRef"
      class="tags-view-wrapper"
      @refreshView="refreshView"
      @scroll="handleScroll"
    >
      <router-link
        v-for="tag in visitedViews"
        :key="tag.path"
        :data-path="tag.path"
        :class="isActive(tag) ? 'active' : ''"
        :to="{ path: tag.path, query: tag.query, fullPath: tag.fullPath }"
        class="tags-view-item"
        :style="activeStyle(tag)"
        @click.middle="!isAffix(tag) ? closeSelectedTag(tag) : ''"
        @contextmenu.prevent="openMenu(tag, $event)"
      >
        {{ tag.title }}
        <span v-if="!isAffix(tag)" @click.prevent.stop="closeSelectedTag(tag)">
          <close
            class="el-icon-close"
            style="width: 1em; height: 1em; vertical-align: middle"
          />
        </span>
      </router-link>
    </scroll-pane>
    <slot name="tag-right"></slot>
    <div class="flex items-center gap-x-2">
      <el-dropdown
        size="small"
        class="w-[115px] shrink-0"
        split-button
        @click="saveLink"
      >
        添加为链接
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="link in linkList"
              :key="link.shortCutId"
              @click="navigate(link)"
              >{{ link.shortCutName }}</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <span class="refresh-btn text-gray-700/95" @click="refreshView">
        <span> 刷新 </span>
        <el-icon>
          <Refresh />
        </el-icon>
      </span>
      <span
        class="w-[30px] relative flex h-[23px] items-center justify-center parend mr-2"
        style="border: 1px solid rgb(202, 202, 202)"
      >
        <span class="icon-[mdi--update] text-gray-700/95"></span>
        <span class="absolute top-[25px] left-[-470px] z-[9999] steps hidden">
          <Steps></Steps>
        </span>
      </span>
    </div>

    <ul
      v-show="visible"
      :style="{ left: left + 'px', top: top + 'px' }"
      class="contextmenu"
    >
      <li @click="refreshSelectedTag(selectedTag)">
        <refresh-right style="width: 1em; height: 1em" /> 刷新页面
      </li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">
        <close style="width: 1em; height: 1em" /> 关闭当前
      </li>
      <li @click="closeOthersTags">
        <circle-close style="width: 1em; height: 1em" /> 关闭其他
      </li>
      <li v-if="!isFirstView()" @click="closeLeftTags">
        <back style="width: 1em; height: 1em" /> 关闭左侧
      </li>
      <li v-if="!isLastView()" @click="closeRightTags">
        <right style="width: 1em; height: 1em" /> 关闭右侧
      </li>
      <li @click="closeAllTags(selectedTag)">
        <circle-close style="width: 1em; height: 1em" /> 全部关闭
      </li>
    </ul>
  </div>
</template>

<script setup lang="jsx">
import ScrollPane from './ScrollPane'
import { getNormalPath } from '@qiyin/frame/utils/ruoyi'
import { InjectionStoreKey } from '@qiyin/frame/utils/constant'
import {
  ElForm,
  ElFormItem,
  ElIcon,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElPopover
} from 'element-plus'
import to from 'await-to-js'
import { parseUrlSystem, request } from '@qiyin/utils'
import { useCreateInstance, useFormItem } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import IconSelect from '@qiyin/frame/components/IconSelect'
import { Search } from '@element-plus/icons-vue'
import Steps from '@qiyin/components/steps'
import useStateStore from '@/store/modules/state'
import { storeToRefs } from 'pinia'
const { useTagsViewStore, useSettingsStore, usePermissionStore } =
  inject(InjectionStoreKey)

const visible = ref(false)
const top = ref(0)
const left = ref(0)
const selectedTag = ref({})
const affixTags = ref([])
const scrollPaneRef = ref(null)

const { proxy } = getCurrentInstance()
const route = useRoute()
const router = useRouter()
const stepsFlag = ref(false)
const createInstance = useCreateInstance()
const stateStore = useStateStore()
const visitedViews = computed(() => useTagsViewStore().visitedViews)
const routes = computed(() => usePermissionStore().routes)
const theme = computed(() => useSettingsStore().theme)
const { linkList } = storeToRefs(stateStore)
watch(route, () => {
  addTags()
  moveToCurrentTag()
})
watch(visible, (value) => {
  if (value) {
    document.body.addEventListener('click', closeMenu)
  } else {
    document.body.removeEventListener('click', closeMenu)
  }
})
onMounted(() => {
  initTags()
  addTags()
  stateStore.getLinkList()
})

function isActive(r) {
  return r.path === route.path
}
function activeStyle(tag) {
  if (!isActive(tag)) return {}
  return {
    // 'background-color': theme.value,
    // 'border-color': theme.value
  }
}
function isAffix(tag) {
  return tag.meta && tag.meta.affix
}
function isFirstView() {
  try {
    return (
      selectedTag.value.fullPath === visitedViews.value[1].fullPath ||
      selectedTag.value.fullPath === '/index'
    )
  } catch (err) {
    return false
  }
}
function isLastView() {
  try {
    return (
      selectedTag.value.fullPath ===
      visitedViews.value[visitedViews.value.length - 1].fullPath
    )
  } catch (err) {
    return false
  }
}
function filterAffixTags(routes, basePath = '') {
  let tags = []
  routes.forEach((route) => {
    if (route.meta && route.meta.affix) {
      const tagPath = getNormalPath(basePath + '/' + route.path)
      tags.push({
        fullPath: tagPath,
        path: tagPath,
        name: route.name,
        meta: { ...route.meta }
      })
    }
    if (route.children) {
      const tempTags = filterAffixTags(route.children, route.path)
      if (tempTags.length >= 1) {
        tags = [...tags, ...tempTags]
      }
    }
  })
  return tags
}
function initTags() {
  const res = filterAffixTags(routes.value)
  affixTags.value = res
  for (const tag of res) {
    // Must have tag name
    if (tag.name) {
      useTagsViewStore().addVisitedView(tag)
    }
  }
}
function addTags() {
  const { name } = route
  if (name) {
    useTagsViewStore().addView(route)
    if (route.meta.link) {
      useTagsViewStore().addIframeView(route)
    }
  }
  return false
}

function moveToCurrentTag() {
  nextTick(() => {
    for (const r of visitedViews.value) {
      if (r.path === route.path) {
        scrollPaneRef.value.moveToTarget(r)
        // when query is different then update
        if (r.fullPath !== route.fullPath) {
          useTagsViewStore().updateVisitedView(route)
        }
      }
    }
  })
}
function refreshSelectedTag(view) {
  proxy.$tab.refreshPage(view)
  if (route.meta.link) {
    useTagsViewStore().delIframeView(route)
  }
}

function refreshView() {
  const targetTag = visitedViews.value.find((r) => r.path === route.path)
  if (!targetTag) return
  refreshSelectedTag(targetTag)
}

function saveLink() {
  const loading = ref(false)
  const icon = ref('dashboard')

  const { formItems, modelForm } = useFormItem([
    {
      label: '链接名称',
      key: 'shortCutName',
      value: import.meta.env.VITE_APP_TITLE + ' - ' + route.meta?.title
    },
    {
      label: '链接地址',
      key: 'shortCutUrl',
      value: location.href
    },
    {
      label: '排序',
      key: 'sortNo',
      value: 1
    }
  ])
  const { destroy } = createInstance(
    <qyDialog
      width="400px"
      title="保存链接"
      onCancel={() => destroy()}
      confirmProps={computed(() => {
        return {
          loading: loading.value
        }
      })}
      onConfirm={async () => {
        await save()
      }}
    >
      <ElForm labelPosition="top">
        <ElFormItem label="图标">
          <ElPopover placement="bottom-start" width={540} trigger="click">
            {{
              reference() {
                return (
                  <ElInput
                    placeholder="点击选择图标"
                    readonly
                    modelValue={icon.value}
                  >
                    {{
                      prefix() {
                        return icon.value ? (
                          <svg-icon
                            v-if="form.icon"
                            icon-class={icon.value}
                            class="el-input__icon"
                            style="height: 32px; width: 16px"
                          />
                        ) : (
                          <ElIcon style="height: 32px; width: 16px">
                            <Search />
                          </ElIcon>
                        )
                      }
                    }}
                  </ElInput>
                )
              },
              default() {
                return (
                  <IconSelect
                    ref="iconSelectRef"
                    onSelected={(name) => (icon.value = name)}
                  />
                )
              }
            }}
          </ElPopover>
        </ElFormItem>

        <formItems />
      </ElForm>
    </qyDialog>
  )

  async function save() {
    const [err, res] = await to(
      request({
        url: '/permission-api/system/user/addShortCut',
        method: 'POST',
        data: {
          shortCutIcon: icon.value ?? 'dashboard',
          ...modelForm
        }
      })
    )
    if (!err) {
      ElMessage.success('保存成功')
      destroy()
    }
    loading.value = false
  }
}

function navigate(link) {
  const system = parseUrlSystem(link.shortCutUrl)
  const currentSystem = parseUrlSystem(location.href)
  if (system === currentSystem) {
    router.replace(link.shortCutUrl)
  } else {
    window.open(link.shortCutUrl)
  }
}

function closeSelectedTag(view) {
  proxy.$tab.closePage(view).then(({ visitedViews }) => {
    if (isActive(view)) {
      toLastView(visitedViews, view)
    }
  })
}
function closeRightTags() {
  proxy.$tab.closeRightPage(selectedTag.value).then((visitedViews) => {
    if (!visitedViews.find((i) => i.fullPath === route.fullPath)) {
      toLastView(visitedViews)
    }
  })
}
function closeLeftTags() {
  proxy.$tab.closeLeftPage(selectedTag.value).then((visitedViews) => {
    if (!visitedViews.find((i) => i.fullPath === route.fullPath)) {
      toLastView(visitedViews)
    }
  })
}
function closeOthersTags() {
  router.push(selectedTag.value).catch(() => {})
  proxy.$tab.closeOtherPage(selectedTag.value).then(() => {
    moveToCurrentTag()
  })
}
function closeAllTags(view) {
  proxy.$tab.closeAllPage().then(({ visitedViews }) => {
    if (affixTags.value.some((tag) => tag.path === route.path)) {
      return
    }
    toLastView(visitedViews, view)
  })
}
function toLastView(visitedViews, view) {
  const latestView = visitedViews.slice(-1)[0]
  if (latestView) {
    router.push(latestView.fullPath)
  } else {
    // now the default is to redirect to the home page if there is no tags-view,
    // you can adjust it according to your needs.
    if (view.name === 'Dashboard') {
      // to reload home page
      router.replace({ path: '/redirect' + view.fullPath })
    } else {
      router.push('/')
    }
  }
}
function openMenu(tag, e) {
  const menuMinWidth = 105
  const offsetLeft = proxy.$el.getBoundingClientRect().left // container margin left
  const offsetWidth = proxy.$el.offsetWidth // container width
  const maxLeft = offsetWidth - menuMinWidth // left boundary
  const l = e.clientX - offsetLeft + 15 // 15: margin right

  if (l > maxLeft) {
    left.value = maxLeft
  } else {
    left.value = l
  }

  top.value = e.clientY
  visible.value = true
  selectedTag.value = tag
}
function closeMenu() {
  visible.value = false
}
function handleScroll() {
  closeMenu()
}
</script>

<style lang="scss" scoped>
.tags-view-container {
  height: var(--tags-view-height);
  width: 100%;
  background: #fff;
  display: flex;
  justify-content: space-between;

  .refresh-btn {
    border: 1px solid rgb(202, 202, 202);
    display: inline-flex;
    align-items: center;
    height: 23px;
    padding: 0 8px;
    font-size: 12px;
    float: right;
    cursor: pointer;
    transition: all 0.1s ease;
    &:hover {
      background-color: var(--el-color-primary);
      border-color: var(--el-color-primary);
      color: white;
    }

    span {
      margin-right: 3px;
      width: 30px;
    }
  }

  // border-bottom: 1px solid #d8dce5;
  .tags-view-wrapper {
    .tags-view-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      position: relative;
      cursor: pointer;
      height: 32px;
      line-height: 1;
      border: 1px solid #e5e7eb;
      color: #374151;
      background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
      padding: 0 14px;
      font-size: 13px;
      margin: 2px 4px 0;
      border-radius: 9999px;
      box-shadow: 0 1px 2px rgba(17, 24, 39, 0.08);
      transition: all 0.18s ease;

      &:first-of-type {
        margin-left: 18px;
      }

      &:last-of-type {
        margin-right: 18px;
      }

      &:hover {
        color: #111827;
        box-shadow: 0 4px 10px rgba(59, 130, 246, 0.16);
        transform: translateY(-1px);
      }

      &.active {
        background: var(--el-color-primary-light-2);
        color: #fff;

        &::before {
          content: '';
          background: rgba(255, 255, 255, 0.85);
          display: inline-flex;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 4px;
        }
      }
    }
  }

  .contextmenu {
    margin: 0;
    background: #fff;
    z-index: 3000;
    position: absolute;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: #333;
    box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, 0.3);

    li {
      margin: 0;
      padding: 7px 16px;
      cursor: pointer;

      &:hover {
        background: #eee;
      }
    }
  }
}
</style>

<style lang="scss">
//reset element css of el-icon-close
.tags-view-wrapper {
  .tags-view-item {
    .el-icon-close {
      width: 16px;
      height: 16px;
      vertical-align: 2px;
      border-radius: 50%;
      text-align: center;
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      transform-origin: 100% 50%;

      &:before {
        transform: scale(0.6);
        display: inline-block;
        vertical-align: -3px;
      }

      &:hover {
        background-color: #b4bccc;
        color: #fff;
        width: 12px !important;
        height: 12px !important;
      }
    }
  }
}

.parend {
  &:hover {
    .steps {
      display: block;
    }
  }
}
</style>

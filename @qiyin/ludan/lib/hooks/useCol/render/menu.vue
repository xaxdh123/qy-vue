<template>
  <div class="qy-menu__wrapper">
    <el-popover
      v-if="props.col.type === 'menu'"
      popper-class="!p-0 !py-1"
      placement="left"
      trigger="hover"
      :width="150"
      :hide-after="isLoading ? 999999 : 100"
      :show-arrow="false"
    >
      <template #reference>
        <div
          class="flex items-center text-gray-800 hover:text-sky-600 cursor-pointer transition-all"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1.3em"
            height="1.3em"
            viewBox="0 0 24 24"
          >
            <path
              fill="currentColor"
              d="M8 17q.425 0 .713-.288T9 16q0-.425-.288-.712T8 15q-.425 0-.712.288T7 16q0 .425.288.713T8 17m0-4q.425 0 .713-.288T9 12q0-.425-.288-.712T8 11q-.425 0-.712.288T7 12q0 .425.288.713T8 13m0-4q.425 0 .713-.288T9 8q0-.425-.288-.712T8 7q-.425 0-.712.288T7 8q0 .425.288.713T8 9m3 8h6v-2h-6zm0-4h6v-2h-6zm0-4h6V7h-6zM5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h14q.825 0 1.413.588T21 5v14q0 .825-.587 1.413T19 21zm0-2h14V5H5zM5 5v14z"
            />
          </svg>
        </div>
      </template>
      <template #default>
        <div v-if="menus.length">
          <span v-for="item in menus">
            <div
              v-show="item.hide && !item.hide(props.props.row) || !item.hide"
              :key="item.label"
              class="select-none hover:bg-gray-50 transition-all py-2 px-4 flex items-center"
              :class="[
                item.loading[props.props.$index]
                  ? 'cursor-default bg-gray-50'
                  : 'cursor-pointer'
              ]"
              :style="{
                color: `var(--qy-menu-color-${item.type ?? 'default'})`
              }"
              @click="(ev) => itemClickCb(item, ev)"
            >
              <span
                v-if="item.loading[props.props.$index]"
                class="icon-[eos-icons--loading] mr-0.5"
                role="img"
                aria-hidden="true"
              ></span>
              <div>
                {{ item.label }}
              </div>
            </div>
          </span>
        </div>
        <div v-else class="py-2 px-4 text-center text-gray-400 text-xs">
          无数据
        </div>
      </template>
    </el-popover>
    <div v-else>
      <div class="flex items-center">
        <span
          v-for="item in menus"
          :key="item.label"
          class="text-[0.78rem] mr-2 inline-flex items-center"
          :class="[
            item.loading[props.props.$index]
              ? 'cursor-default'
              : 'cursor-pointer'
          ]"
          :style="{
            color: `var(--qy-menu-color-${item.type ?? 'primary'})`
          }"
          @click="(ev) => itemClickCb(item, ev)"
        >
          <span
            v-if="item.loading[props.props.$index]"
            class="icon-[eos-icons--loading] mr-0.5"
            role="img"
            aria-hidden="true"
          ></span>
          <span>
            {{ item.label }}
          </span>
        </span>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { isFunction } from '@lib/utils'
// import { usePermission } from '@qiyin/hooks'
import type { ColumnProps, ElementPropsType as RawProps } from '../index'
import usePopperMessage from '@lib/hooks/usePopperMessage'

type PropTypes = {
  col: ColumnProps
  props: RawProps
}
const props = defineProps<PropTypes>()

// const { getPermission } = usePermission()
const popMsg = usePopperMessage()

const menus = computed(() => {
  const wrapMenus = (menus) => {
    menus.forEach((menu) => {
      menu.loading ??= {}
      menu.loading[props.props.$index] = false
    })
    return menus
  }

  const menus = isFunction(props.col.menus)
    ? wrapMenus(props.col.menus(props.props))
    : wrapMenus(props.col.menus)

  return menus.filter((menuItem) => {
    if (!menuItem.permission) return true

    // return getPermission(menuItem.permission)
  })
})

const isLoading = computed(() => {
  return menus.value.some((menu) => menu.loading[props.props.$index])
})

const setLoading = (item) => {
  return (loading: boolean) => {
    item.loading[props.props.$index] = loading
  }
}

const itemClickCb = (item, ev) => {
  if (item.loading[props.props.$index]) return
  item.function(
    { row: props.props.row, col: props.col },
    {
      setLoading: setLoading(item),
      msg: (msg, opts) => {
        nextTick(() => {
          popMsg(ev.target, msg, opts)
        })
      }
    }
  )
}
</script>
<style lang="scss">
:root {
  --qy-menu-color-default: var(--el-text-color-primary);
  --qy-menu-color-primary: var(--el-color-primary);
  --qy-menu-color-warning: var(--el-color-warning);
  --qy-menu-color-danger: var(--el-color-danger);
  --qy-menu-color-success: var(--el-color-success);
}
</style>

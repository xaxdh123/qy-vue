<template>
  <div class="flex items-center justify-between">
    <div>
      <el-date-picker
        v-if="editing"
        class="!w-full [&_.el-picker-panel\_\_shortcut]:text-[16px] [&_.el-picker-panel\_\_shortcut]:p-[6px_16px]"
        type="date"
        ref="datePickerRef"
        placeholder="选择日期"
        size="small"
        @change="handleChange"
        v-model="value"
        v-bind="inputProps"
        :shortcuts="shortcuts"
      />
      <span v-else>{{
        props.col.formatter
          ? props.col.formatter(
              props.props.row,
              props.col as any,
              value,
              props.props.$index
            )
          : (value ?? ' ')
      }}</span>
    </div>
    <span
      v-if="!editing"
      class="icon-[lets-icons--date-range] text-blue-400 cursor-pointer"
      role="img"
      aria-hidden="true"
      @click="handleClick"
    ></span>
    <span
      v-if="editing"
      class="icon-[material-symbols--close] cursor-pointer ml-1"
      role="img"
      aria-hidden="true"
      @click="editing = false"
    ></span>
  </div>
</template>
<script setup lang="ts">
import {
  h,
  ref,
  watch,
  computed,
  watchPostEffect,
  getCurrentInstance,
  unref,
  nextTick
} from 'vue'
import { getValueByPath, isFunction } from '@qiyin/utils'
import type { ColumnProps, ElementPropsType as RawProps } from '../index'

type PropTypes = {
  col: ColumnProps
  props: RawProps
}
const props = defineProps<PropTypes>()
const value = ref('')
const editing = ref(false)
const shortcuts = ref(props.col.date?.shortcuts ? props.col.date.shortcuts : [])

const datePickerRef = ref(null)

const inputProps = computed(() => {
  if (isFunction(props.col.controlProps)) {
    return props.col.controlProps(props.props)
  } else return props.col.controlProps
})

watch(
  () => props.props.row,
  () => {
    value.value = getValueByPath(props.props.row, props.col.prop) ?? ''
  },
  { deep: true, immediate: true }
)

function handleClick() {
  editing.value = true
  nextTick(() => {
    datePickerRef.value?.focus()
  })
}

function handleChange() {
  const path = props.col.prop.split('.')
  const obj = path.slice(0, -1)
  if (obj.length) {
    getValueByPath(props.props.row, obj.join('.'))[path.at(-1)] = value.value
  } else {
    props.props.row[props.col.prop] = value.value
  }
  props.col.onDateChange?.(props.props, value.value)
  editing.value = false
}
</script>
<style scoped lang="scss">
.editor-content {
  display: flex;
  align-items: center;

  .editor-icon {
    cursor: pointer;
    transition: all 0.1s linear;
    position: absolute;
    right: 0;
    background-color: white;
    width: 22px;
    height: 22px;
    &:hover {
      color: var(--el-color-primary);
    }
  }
}
</style>

<template>
  <div class="flex items-center w-full">
    <div class="w-full">
      <el-select
        v-model="value"
        @change="handleChange"
        :placeholder="props.props.placeholder"
        :key="key"
        v-bind="{ ...inputProps }"
        size="small"
      >
        <el-option
          v-for="option in options"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        >
        </el-option>
      </el-select>
    </div>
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
  unref
} from 'vue'
import { getValueByPath, isFunction } from '@qiyin/utils'
import type { ColumnProps, ElementPropsType as RawProps } from '../index'

type PropTypes = {
  col: ColumnProps
  props: RawProps
}
const props = defineProps<PropTypes>()
const value = ref()
const options = ref([])
const key = ref(0)

const inputProps = computed(() => {
  if (isFunction(props.col.controlProps)) {
    return props.col.controlProps(props.props)
  } else return props.col.controlProps
})

watch(
  () => props.props.row,
  () => {
    value.value = getValueByPath(props.props.row, props.col.prop)
  },
  { deep: true, immediate: true }
)

watch(
  () => props.col,
  async () => {
    if (optionsIsFunction(props.col.options)) {
      options.value = await props.col.options(props.props)
    } else {
      options.value = unref(props.col.options)
    }
  },
  {
    immediate: true,
    deep: true
  }
)

function optionsIsFunction(options): options is Function {
  return typeof options === 'function'
}

function handleChange() {
  const path = props.col.prop.split('.')
  const obj = path.slice(0, -1)
  if (obj.length) {
    getValueByPath(props.props.row, obj.join('.'))[path.at(-1)] = value.value
  } else {
    props.props.row[props.col.prop] = value.value
  }
  props.col.onSelect?.(props.props, value.value)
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
